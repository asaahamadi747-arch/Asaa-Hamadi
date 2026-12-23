import crypto from 'node:crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import http from 'node:http';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import {
  AiRateLimiter,
  buildSystemInstruction,
  detectUnsafePrompt,
  hashClientKey,
  isAllowedAiOrigin,
  sanitizeAiOutput,
  validateAiRequestPayload,
} from './server/aiGuard';
import { getServerGeminiClient } from './server/geminiClient';
import {
  isSafeDataAudio,
  isSafeDataImage,
  isSafeMediaUrl,
  sanitizeText,
  signSessionToken,
  verifySessionToken,
} from './server/security';
import { PlatformStore } from './server/store';
import { LibraryCategory, VideoCategory } from './server/types';

dotenv.config();

const PORT = 3000;
const SESSION_COOKIE = 'asaa_session';
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const store = new PlatformStore();

interface AuthedRequest extends Request {
  session?: {
    uid: string;
    role: string;
  };
}

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function extractSession(req: Request): { uid: string; role: string } | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const payload = verifySessionToken(token, SESSION_SECRET);
    if (payload) return { uid: payload.uid, role: payload.role };
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE];
  if (cookieToken) {
    const payload = verifySessionToken(cookieToken, SESSION_SECRET);
    if (payload) return { uid: payload.uid, role: payload.role };
  }
  return null;
}

function verifyMutationCsrf(req: Request): boolean {
  // Requests carrying an explicit Bearer token or X-Requested-With header are protected from simple CSRF
  if (req.headers.authorization?.startsWith('Bearer ')) return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return false;
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    req.hostname === 'localhost';
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    path: '/',
  });
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const session = extractSession(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.method !== 'GET' && !verifyMutationCsrf(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  req.session = session;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const session = extractSession(req);
  if (!session || session.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }
  if (req.method !== 'GET' && !verifyMutationCsrf(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  req.session = session;
  next();
}

async function startServer() {
  const app = express();
  const aiRateLimiter = new AiRateLimiter(15, 60_000);

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Baseline HTTP security headers (iframe-friendly: omit X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');
    next();
  });

  const defaultJsonParser = express.json({ limit: '4mb' });
  app.use((req, res, next) => {
    if (req.path === '/api/ai/assist') {
      next();
      return;
    }
    defaultJsonParser(req, res, next);
  });

  // --- Protected AI Learning Assistant Route (Server-Side Gemini Interactions API) ---

  app.post('/api/ai/assist', express.json({ limit: '32kb' }), async (req, res) => {
    const allowedOrigin = isAllowedAiOrigin({
      origin: typeof req.headers.origin === 'string' ? req.headers.origin : undefined,
      host: typeof req.headers.host === 'string' ? req.headers.host : undefined,
      forwardedHost:
        typeof req.headers['x-forwarded-host'] === 'string'
          ? req.headers['x-forwarded-host']
          : undefined,
      requestedWith:
        typeof req.headers['x-requested-with'] === 'string'
          ? req.headers['x-requested-with']
          : undefined,
    });
    if (!allowedOrigin) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }

    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : undefined) ||
      req.ip ||
      'unknown';
    const rate = aiRateLimiter.check(hashClientKey(clientIp));
    res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Too many questions sent. Please wait ${rate.retryAfterSec} seconds and try again.`,
        code: 'rate_limited',
      });
      return;
    }

    const validated = validateAiRequestPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error, code: 'invalid_input' });
      return;
    }

    const { mode, language, prompt, history } = validated.value;

    const safety = detectUnsafePrompt(prompt);
    if (safety.unsafe) {
      res.json({
        reply:
          language === 'sw'
            ? 'Samahani, kwa sababu za ulinzi wa mfumo siwezi kujibu ombi hilo. Tafadhali uliza swali la kujifunza Kiswahili, Kiingereza, utamaduni wa Zanzibar, au kozi za Asaa.'
            : 'Sorry, for system safety I cannot process that request. Please ask a question about learning Swahili, English, Zanzibar culture, or Asaa classes.',
        mode,
        guarded: true,
      });
      return;
    }

    const ai = getServerGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'The AI Tutor is temporarily unavailable because the server API key is not configured yet. Please check Settings > Secrets or message Teacher Asaa in Ask Asaa chat.',
        code: 'service_unconfigured',
      });
      return;
    }

    const systemInstruction = buildSystemInstruction(mode, language);

    const replayInput = [
      ...history.map((turn) =>
        turn.role === 'user'
          ? {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: turn.text }],
            }
          : {
              type: 'model_output' as const,
              content: [{ type: 'text' as const, text: turn.text }],
            }
      ),
      {
        type: 'user_input' as const,
        content: [{ type: 'text' as const, text: `<learner_message>\n${prompt}\n</learner_message>` }],
      },
    ];

    try {
      const interactionPromise = ai.interactions.create({
        model: 'gemini-helium',
        input: history.length > 0 ? replayInput : `<learner_message>\n${prompt}\n</learner_message>`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('timeout')), 25_000);
      });

      const interaction = await Promise.race([interactionPromise, timeoutPromise]);
      const rawReply = interaction.output_text?.trim() || '';
      const safeReply = sanitizeAiOutput(rawReply);

      if (!safeReply) {
        res.status(502).json({
          error: 'Could not generate a response right now. Please try asking in a slightly different way.',
          code: 'empty_response',
        });
        return;
      }

      res.json({
        reply: safeReply,
        mode,
        guarded: false,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const status = (err as { status?: number })?.status;
      if (msg === 'timeout') {
        res.status(504).json({
          error: 'The AI Tutor took too long to respond. Please try a shorter question.',
          code: 'timeout',
        });
        return;
      }
      if (status === 429 || /RESOURCE_EXHAUSTED|429/i.test(msg)) {
        res.status(429).json({
          error: 'AI quota is temporarily busy. Please try again in a moment or ask Teacher Asaa directly.',
          code: 'quota_exceeded',
        });
        return;
      }
      if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
        res.status(503).json({
          error: 'AI service credentials need attention in Settings > Secrets. Please ask Teacher Asaa directly meanwhile.',
          code: 'auth_error',
        });
        return;
      }
      console.error('[ai/assist] upstream failure:', status || msg.slice(0, 120));
      res.status(502).json({
        error: 'The AI Tutor could not connect right now. Please try again shortly.',
        code: 'upstream_error',
      });
    }
  });

  // --- Auth & Student Account Routes ---

  app.get('/api/auth/session', (req: AuthedRequest, res) => {
    const session = extractSession(req);
    if (!session) {
      res.json({
        authenticated: false,
        user: null,
        isAdmin: false,
      });
      return;
    }
    if (session.role === 'admin' && session.uid === 'admin-owner') {
      res.json({
        authenticated: true,
        user: null,
        isAdmin: true,
      });
      return;
    }
    const user = store.getUserById(session.uid);
    res.json({
      authenticated: Boolean(user),
      user,
      isAdmin: session.role === 'admin' || user?.role === 'admin',
    });
  });

  app.post('/api/auth/signup', (req, res) => {
    if (!verifyMutationCsrf(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    try {
      const { fullName, email, password, country, avatarUrl, learningTrack, nativeLanguage } =
        req.body ?? {};
      const safeAvatar =
        typeof avatarUrl === 'string' &&
        (isSafeMediaUrl(avatarUrl) || isSafeDataImage(avatarUrl))
          ? avatarUrl
          : '/src/assets/images/zanzibar_beach_shore_1797373160657.jpg';

      const user = store.createStudentAccount({
        fullName,
        email,
        password,
        country,
        avatarUrl: safeAvatar,
        learningTrack:
          learningTrack === 'English' || learningTrack === 'Both' ? learningTrack : 'Swahili',
        nativeLanguage: nativeLanguage || 'English',
      });

      const token = signSessionToken({ uid: user.id, role: user.role }, SESSION_SECRET);
      setSessionCookie(req, res, token);
      res.status(201).json({ user, token });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Signup failed.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    if (!verifyMutationCsrf(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    try {
      const { email, password } = req.body ?? {};
      const user = store.authenticateStudent(email, password);
      const token = signSessionToken({ uid: user.id, role: user.role }, SESSION_SECRET);
      setSessionCookie(req, res, token);
      res.json({ user, token });
    } catch (err) {
      res.status(401).json({ error: err instanceof Error ? err.message : 'Login failed.' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie(SESSION_COOKIE, { path: '/' });
    res.json({ ok: true });
  });

  app.patch('/api/profile', requireAuth, (req: AuthedRequest, res) => {
    try {
      const { fullName, country, avatarUrl, bio, nativeLanguage, learningTrack } = req.body ?? {};
      let validatedAvatar: string | undefined;
      if (typeof avatarUrl === 'string' && avatarUrl.trim()) {
        if (!isSafeMediaUrl(avatarUrl) && !isSafeDataImage(avatarUrl)) {
          res.status(400).json({ error: 'Invalid profile picture format.' });
          return;
        }
        validatedAvatar = avatarUrl;
      }

      const updated = store.updateStudentProfile(req.session!.uid, {
        fullName,
        country,
        avatarUrl: validatedAvatar,
        bio,
        nativeLanguage,
        learningTrack,
      });
      res.json({ user: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Update failed.' });
    }
  });

  app.post('/api/progress', requireAuth, (req: AuthedRequest, res) => {
    try {
      const { kind, itemId } = req.body ?? {};
      if (kind !== 'lesson' && kind !== 'book' && kind !== 'video') {
        res.status(400).json({ error: 'Invalid progress type.' });
        return;
      }
      const user = store.recordProgress(req.session!.uid, kind, itemId);
      res.json({ user });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Could not save progress.' });
    }
  });

  app.post('/api/quizzes/submit', requireAuth, (req: AuthedRequest, res) => {
    try {
      const { quizId, track, level, scorePercent } = req.body ?? {};
      if (
        (track !== 'Swahili' && track !== 'English') ||
        (level !== 'Beginner' && level !== 'Intermediate' && level !== 'Advanced')
      ) {
        res.status(400).json({ error: 'Invalid quiz track or level.' });
        return;
      }
      const result = store.submitQuizResult({
        userId: req.session!.uid,
        quizId: sanitizeText(quizId, 60),
        track,
        level,
        scorePercent: Number(scorePercent),
      });
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Quiz submission failed.' });
    }
  });

  // --- Public & Community Read Routes ---

  app.get('/api/community/directory', (_req, res) => {
    res.json({ members: store.listCommunityDirectory() });
  });

  app.get('/api/library', (_req, res) => {
    res.json({ books: store.listBooks() });
  });

  app.get('/api/videos', (_req, res) => {
    res.json({ videos: store.listVideos() });
  });

  app.get('/api/classes', (_req, res) => {
    res.json({ classes: store.listOnlineClasses() });
  });

  app.get('/api/announcements', (_req, res) => {
    res.json({ announcements: store.listAnnouncements() });
  });

  // --- Enquiries ---

  app.post('/api/enquiries', (req, res) => {
    if (!verifyMutationCsrf(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const { studentName, email, country, subject, message } = req.body ?? {};
    if (!studentName || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }
    const enquiry = store.createEnquiry({
      studentName,
      email,
      country: country || 'International',
      subject: subject || 'General Course Enquiry',
      message,
    });
    res.status(201).json({ enquiry });
  });

  // --- Chat & Group Rooms ---

  app.get('/api/chat/rooms', (req, res) => {
    const session = extractSession(req);
    res.json({ rooms: store.listChatRoomsForUser(session?.uid) });
  });

  app.post('/api/chat/groups', requireAuth, (req: AuthedRequest, res) => {
    try {
      const { name, description, languageFocus } = req.body ?? {};
      if (!name || !String(name).trim()) {
        res.status(400).json({ error: 'Group name is required.' });
        return;
      }
      const room = store.createGroupChat({
        name,
        description: description || 'Student language practice group',
        languageFocus:
          languageFocus === 'Swahili' || languageFocus === 'English' ? languageFocus : 'Bilingual',
        createdBy: req.session!.uid,
      });
      broadcastWsEvent({ type: 'room:created', room });
      res.status(201).json({ room });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to create group.' });
    }
  });

  app.post('/api/chat/direct', requireAuth, (req: AuthedRequest, res) => {
    try {
      const { peerId } = req.body ?? {};
      if (!peerId || typeof peerId !== 'string') {
        res.status(400).json({ error: 'Target student ID is required.' });
        return;
      }
      const room = store.getOrCreateDirectRoom(req.session!.uid, peerId);
      res.json({ room });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to open conversation.' });
    }
  });

  app.get('/api/chat/rooms/:roomId/messages', (req, res) => {
    const roomId = sanitizeText(req.params.roomId, 60);
    res.json({ messages: store.listMessages(roomId) });
  });

  app.post('/api/chat/rooms/:roomId/messages', requireAuth, (req: AuthedRequest, res) => {
    try {
      const roomId = sanitizeText(req.params.roomId, 60);
      const { kind, text, mediaDataUrl, durationSeconds } = req.body ?? {};
      if (kind !== 'text' && kind !== 'image' && kind !== 'voice') {
        res.status(400).json({ error: 'Invalid message type.' });
        return;
      }
      if (kind === 'text' && (!text || !String(text).trim())) {
        res.status(400).json({ error: 'Message text cannot be empty.' });
        return;
      }
      if (kind === 'image') {
        if (!mediaDataUrl || (!isSafeDataImage(mediaDataUrl) && !isSafeMediaUrl(mediaDataUrl))) {
          res.status(400).json({ error: 'Invalid image attachment.' });
          return;
        }
      }
      if (kind === 'voice') {
        if (!mediaDataUrl || !isSafeDataAudio(mediaDataUrl)) {
          res.status(400).json({ error: 'Invalid voice note attachment.' });
          return;
        }
      }

      const message = store.addMessage({
        roomId,
        senderId: req.session!.uid,
        kind,
        text: text || (kind === 'voice' ? 'Voice note' : 'Shared image'),
        mediaDataUrl,
        durationSeconds: typeof durationSeconds === 'number' ? durationSeconds : undefined,
      });

      broadcastWsEvent({ type: 'chat:message', message });
      res.status(201).json({ message });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Could not send message.' });
    }
  });

  // --- Admin Auth & Management Routes ---

  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    res.json({
      requiresClaim: !envConfigured && !store.isAdminClaimed(),
      envConfigured,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (!verifyMutationCsrf(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    if (process.env.ADMIN_PASSCODE?.trim()) {
      res.status(400).json({ error: 'Admin passcode is managed via environment configuration.' });
      return;
    }
    try {
      const { passcode } = req.body ?? {};
      store.claimAdminPasscode(String(passcode || ''));
      const token = signSessionToken({ uid: 'admin-owner', role: 'admin' }, SESSION_SECRET);
      setSessionCookie(req, res, token);
      res.json({ ok: true, token });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Claim failed.' });
    }
  });

  app.post('/api/admin/login', (req, res) => {
    if (!verifyMutationCsrf(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const passcode = String(req.body?.passcode ?? '');
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    let valid = false;
    if (envPasscode) {
      const providedBuf = Buffer.from(passcode, 'utf8');
      const expectedBuf = Buffer.from(envPasscode, 'utf8');
      valid =
        providedBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(providedBuf, expectedBuf);
    } else {
      valid = store.verifyClaimedAdminPasscode(passcode);
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }

    const token = signSessionToken({ uid: 'admin-owner', role: 'admin' }, SESSION_SECRET);
    setSessionCookie(req, res, token);
    res.json({ ok: true, token });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      users: store.listAllUsersForAdmin(),
      enquiries: store.listEnquiries(),
      books: store.listBooks(),
      videos: store.listVideos(),
      classes: store.listOnlineClasses(),
      announcements: store.listAnnouncements(),
    });
  });

  app.patch('/api/admin/users/:userId', requireAdmin, (req, res) => {
    try {
      const userId = sanitizeText(req.params.userId, 60);
      const { role, status } = req.body ?? {};
      const user = store.adminUpdateUser(userId, { role, status });
      res.json({ user });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Update failed.' });
    }
  });

  app.post('/api/admin/books', requireAdmin, (req, res) => {
    const { title, author, category, language, level, summary, chapters } = req.body ?? {};
    if (!title || !author || !Array.isArray(chapters) || chapters.length === 0) {
      res.status(400).json({ error: 'Title, author, and at least one chapter are required.' });
      return;
    }
    const book = store.addBook({
      title,
      author,
      category: category as LibraryCategory,
      language: language === 'English' || language === 'Bilingual' ? language : 'Swahili',
      level:
        level === 'Beginner' || level === 'Intermediate' || level === 'Advanced'
          ? level
          : 'All Levels',
      summary: summary || 'Uploaded educational reading material.',
      coverImage: '/src/assets/images/zanzibar_library_heritage_1797373161834.jpg',
      chapters,
    });
    res.status(201).json({ book });
  });

  app.delete('/api/admin/books/:bookId', requireAdmin, (req, res) => {
    store.deleteBook(sanitizeText(req.params.bookId, 60));
    res.json({ ok: true });
  });

  app.post('/api/admin/videos', requireAdmin, (req, res) => {
    const { title, instructor, category, language, level, duration, description, videoUrl, transcript } =
      req.body ?? {};
    if (!title || !instructor || !description) {
      res.status(400).json({ error: 'Title, instructor, and description are required.' });
      return;
    }
    const safeUrl =
      typeof videoUrl === 'string' && videoUrl.trim() && isSafeMediaUrl(videoUrl)
        ? videoUrl.trim()
        : '';

    const video = store.addVideo({
      title,
      instructor,
      category: category as VideoCategory,
      language: language === 'English' ? 'English' : 'Swahili',
      level: level === 'Intermediate' || level === 'Advanced' ? level : 'Beginner',
      duration: sanitizeText(duration, 20) || '10:00',
      description,
      videoUrl: safeUrl,
      thumbnailUrl: '/src/assets/images/online_video_lesson_1797366970428.jpg',
      keyPhrases: [],
      transcript: sanitizeText(transcript, 2000) || description,
    });
    res.status(201).json({ video });
  });

  app.delete('/api/admin/videos/:videoId', requireAdmin, (req, res) => {
    store.deleteVideo(sanitizeText(req.params.videoId, 60));
    res.json({ ok: true });
  });

  app.post('/api/admin/classes', requireAdmin, (req, res) => {
    const { title, teacherName, language, level, scheduleLabel, topic, status } = req.body ?? {};
    if (!title || !teacherName || !scheduleLabel) {
      res.status(400).json({ error: 'Title, teacher name, and schedule are required.' });
      return;
    }
    const created = store.createOnlineClass({
      title,
      teacherName,
      language: language === 'English' ? 'English' : 'Swahili',
      level:
        level === 'Beginner' || level === 'Intermediate' || level === 'Advanced'
          ? level
          : 'All Levels',
      scheduleLabel,
      topic: topic || 'Live interactive lesson',
      status: status === 'live' ? 'live' : 'scheduled',
    });
    res.status(201).json({ session: created });
  });

  app.patch('/api/admin/classes/:classId/toggle', requireAdmin, (req, res) => {
    const updated = store.toggleOnlineClassStatus(sanitizeText(req.params.classId, 60));
    if (!updated) {
      res.status(404).json({ error: 'Class not found.' });
      return;
    }
    res.json({ session: updated });
  });

  app.delete('/api/admin/classes/:classId', requireAdmin, (req, res) => {
    store.deleteOnlineClass(sanitizeText(req.params.classId, 60));
    res.json({ ok: true });
  });

  app.post('/api/admin/enquiries/:enquiryId/reply', requireAdmin, (req, res) => {
    try {
      const reply = String(req.body?.reply ?? '').trim();
      if (!reply) {
        res.status(400).json({ error: 'Reply text cannot be empty.' });
        return;
      }
      const enquiry = store.replyToEnquiry(sanitizeText(req.params.enquiryId, 60), reply);
      res.json({ enquiry });
    } catch (err) {
      res.status(404).json({ error: err instanceof Error ? err.message : 'Enquiry not found.' });
    }
  });

  app.post('/api/admin/announcements', requireAdmin, (req, res) => {
    const { title, body, audience } = req.body ?? {};
    if (!title || !body) {
      res.status(400).json({ error: 'Title and announcement body are required.' });
      return;
    }
    const announcement = store.addAnnouncement({
      title,
      body,
      audience:
        audience === 'Swahili Track' || audience === 'English Track' ? audience : 'All Students',
    });
    res.status(201).json({ announcement });
  });

  app.delete('/api/admin/announcements/:id', requireAdmin, (req, res) => {
    store.deleteAnnouncement(sanitizeText(req.params.id, 60));
    res.json({ ok: true });
  });

  // --- HTTP + WebSocket Server (Real-Time Chat & WebRTC Voice/Video Signaling) ---

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  interface ConnectedClient {
    ws: WebSocket;
    userId: string;
    userName: string;
    country: string;
    classroomCode?: string;
  }

  const connectedClients = new Map<WebSocket, ConnectedClient>();

  function broadcastWsEvent(payload: Record<string, unknown>) {
    const raw = JSON.stringify(payload);
    for (const client of connectedClients.keys()) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(raw);
      }
    }
  }

  function broadcastPresence() {
    const onlineUsers = Array.from(connectedClients.values()).map((c) => ({
      userId: c.userId,
      userName: c.userName,
      country: c.country,
      classroomCode: c.classroomCode,
    }));
    broadcastWsEvent({ type: 'presence:update', onlineUsers });
  }

  function sendToUser(targetUserId: string, payload: Record<string, unknown>) {
    const raw = JSON.stringify(payload);
    for (const [ws, client] of connectedClients.entries()) {
      if (client.userId === targetUserId && ws.readyState === WebSocket.OPEN) {
        ws.send(raw);
      }
    }
  }

  wss.on('connection', (ws) => {
    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString()) as Record<string, unknown>;
        const type = String(msg.type || '');

        if (type === 'presence:join') {
          const userId = sanitizeText(msg.userId, 60);
          const userName = sanitizeText(msg.userName, 100);
          const country = sanitizeText(msg.country, 80);
          if (userId) {
            connectedClients.set(ws, {
              ws,
              userId,
              userName: userName || 'Student',
              country: country || 'International',
            });
            broadcastPresence();
          }
          return;
        }

        if (type === 'classroom:join') {
          const client = connectedClients.get(ws);
          if (client) {
            client.classroomCode = sanitizeText(msg.roomCode, 60);
            broadcastPresence();
          }
          return;
        }

        if (type === 'classroom:note') {
          const roomCode = sanitizeText(msg.roomCode, 60);
          const note = sanitizeText(msg.note, 500);
          const senderName = sanitizeText(msg.senderName, 100);
          broadcastWsEvent({
            type: 'classroom:note',
            roomCode,
            note,
            senderName,
            createdAt: new Date().toISOString(),
          });
          return;
        }

        // WebRTC Voice & Video Call Signaling (peer-to-peer without exposing phone numbers)
        if (
          type === 'call:invite' ||
          type === 'call:accept' ||
          type === 'call:decline' ||
          type === 'call:end' ||
          type === 'webrtc:offer' ||
          type === 'webrtc:answer' ||
          type === 'webrtc:ice-candidate'
        ) {
          const toUserId = sanitizeText(msg.toUserId, 60);
          if (toUserId) {
            sendToUser(toUserId, msg);
          }
        }
      } catch {
        // ignore malformed WS frames
      }
    });

    ws.on('close', () => {
      connectedClients.delete(ws);
      broadcastPresence();
    });
  });

  server.on('upgrade', (request, socket, head) => {
    if (request.url?.startsWith('/ws')) {
      const origin = typeof request.headers.origin === 'string' ? request.headers.origin : undefined;
      const host =
        (typeof request.headers['x-forwarded-host'] === 'string'
          ? request.headers['x-forwarded-host']
          : undefined) || request.headers.host;
      if (origin && host) {
        try {
          if (new URL(origin).host !== host) {
            socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
            socket.destroy();
            return;
          }
        } catch {
          socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
          socket.destroy();
          return;
        }
      }
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  // --- Vite Dev Middleware / Production Static Serving ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Learn Swahili With Asaa server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
