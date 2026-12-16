export const ADMIN_EMAIL = 'asaahamadi747@gmail.com';
export const MAX_CHAT_MEMBERS = 20;
export const MAX_CALL_ALLOWED_UIDS = 10;
export const MAX_AVATAR_DATA_URL_LEN = 180_000;
export const MAX_MEDIA_DATA_URL_LEN = 220_000;
export const MAX_SDP_LEN = 30_000;

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function isValidFirestoreId(id: unknown): id is string {
  return typeof id === 'string' && VALID_ID_REGEX.test(id);
}

export function isVerifiedAdminAuth(auth: {
  uid?: string | null;
  email?: string | null;
  emailVerified?: boolean | null;
  inAdminsCollection?: boolean;
}): boolean {
  if (!auth.uid || auth.emailVerified !== true) return false;
  return auth.email === ADMIN_EMAIL || auth.inAdminsCollection === true;
}

export interface ValidationOutcome {
  allowed: boolean;
  reason?: string;
}

export function validateStudentProfileWrite(
  actor: { uid: string; email?: string | null; emailVerified?: boolean; inAdminsCollection?: boolean },
  targetUserId: string,
  payload: Record<string, unknown>,
  existing?: Record<string, unknown> | null
): ValidationOutcome {
  if (!actor.emailVerified) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Verified email required.' };
  }
  if (!isValidFirestoreId(targetUserId) || !isValidFirestoreId(payload.uid)) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Invalid document or user ID.' };
  }
  const required = [
    'uid',
    'displayName',
    'country',
    'role',
    'learningTrack',
    'level',
    'swahiliProgress',
    'englishProgress',
    'completedLessonsCount',
    'quizScore',
    'certificateEarned',
    'discoverable',
    'createdAt',
    'updatedAt',
  ];
  const allowedKeys = new Set([...required, 'photoDataUrl', 'bio']);
  for (const key of required) {
    if (!(key in payload)) {
      return { allowed: false, reason: `PERMISSION_DENIED: Missing required key ${key}.` };
    }
  }
  for (const key of Object.keys(payload)) {
    if (!allowedKeys.has(key)) {
      return { allowed: false, reason: `PERMISSION_DENIED: Unexpected shadow field ${key}.` };
    }
  }
  if (
    typeof payload.displayName !== 'string' ||
    payload.displayName.length < 1 ||
    payload.displayName.length > 80
  ) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Invalid displayName length.' };
  }
  if (typeof payload.country !== 'string' || payload.country.length < 1 || payload.country.length > 80) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Invalid country.' };
  }
  if (
    payload.photoDataUrl !== undefined &&
    (typeof payload.photoDataUrl !== 'string' || payload.photoDataUrl.length > MAX_AVATAR_DATA_URL_LEN)
  ) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Avatar exceeds size limit.' };
  }
  if (payload.bio !== undefined && (typeof payload.bio !== 'string' || payload.bio.length > 400)) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Bio exceeds 400 chars.' };
  }
  const isAdmin = isVerifiedAdminAuth(actor);
  if (!existing) {
    if (payload.uid !== targetUserId) {
      return { allowed: false, reason: 'PERMISSION_DENIED: UID mismatch.' };
    }
    if (!isAdmin && (actor.uid !== targetUserId || payload.role !== 'student')) {
      return { allowed: false, reason: 'PERMISSION_DENIED: Self-assigned elevated role rejected.' };
    }
  } else {
    if (!isAdmin && (actor.uid !== targetUserId || payload.role !== existing.role)) {
      return { allowed: false, reason: 'PERMISSION_DENIED: Role change forbidden for non-admin.' };
    }
  }
  return { allowed: true };
}

export function validateChatRoomCreate(
  actor: { uid: string; emailVerified?: boolean },
  chatId: string,
  payload: Record<string, unknown>
): ValidationOutcome {
  if (!actor.emailVerified || !isValidFirestoreId(chatId)) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Unverified user or invalid chatId.' };
  }
  if (payload.createdBy !== actor.uid) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Creator spoofing rejected.' };
  }
  if (payload.usesClientForTimestamp === true) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Client timestamp forgery rejected.' };
  }
  const memberUids = payload.memberUids;
  if (!Array.isArray(memberUids) || memberUids.length < 1 || memberUids.length > MAX_CHAT_MEMBERS) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Member array exceeds bounded limit.' };
  }
  if (!isValidFirestoreId(memberUids[0]) || !memberUids.includes(actor.uid)) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Invalid member element or creator omitted.' };
  }
  return { allowed: true };
}

export function validateChatMessageCreate(
  actor: { uid: string; emailVerified?: boolean },
  isMember: boolean,
  payload: Record<string, unknown>
): ValidationOutcome {
  if (!actor.emailVerified || !isMember) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Non-member cannot send message.' };
  }
  if (payload.senderId !== actor.uid) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Message author spoofing rejected.' };
  }
  if (
    typeof payload.mediaDataUrl === 'string' &&
    payload.mediaDataUrl.length > MAX_MEDIA_DATA_URL_LEN
  ) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Media blob exceeds 220KB limit.' };
  }
  return { allowed: true };
}

export function validateCallRoomUpdate(
  actor: { uid: string; email?: string | null; emailVerified?: boolean },
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>
): ValidationOutcome {
  const isAdmin = isVerifiedAdminAuth(actor);
  if (!actor.emailVerified) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Email must be verified.' };
  }
  if (!isAdmin && existing.status === 'ended') {
    return { allowed: false, reason: 'PERMISSION_DENIED: Closed call room is locked.' };
  }
  if (
    typeof incoming.offerSdp === 'string' &&
    incoming.offerSdp.length > MAX_SDP_LEN
  ) {
    return { allowed: false, reason: 'PERMISSION_DENIED: SDP payload oversized.' };
  }
  return { allowed: true };
}

export function validateEnquiryWrite(
  actor: { uid: string; email?: string | null; emailVerified?: boolean },
  payload: Record<string, unknown>,
  existing?: Record<string, unknown> | null
): ValidationOutcome {
  if (!actor.emailVerified) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Verification required.' };
  }
  const isAdmin = isVerifiedAdminAuth(actor);
  if (!existing) {
    if (payload.studentId !== actor.uid || payload.status !== 'open' || payload.adminReply !== '') {
      return { allowed: false, reason: 'PERMISSION_DENIED: Student cannot forge enquiry status or reply.' };
    }
    return { allowed: true };
  }
  if (!isAdmin) {
    if (existing.studentId !== actor.uid) {
      return { allowed: false, reason: 'PERMISSION_DENIED: Cannot modify another student enquiry.' };
    }
    if (existing.status === 'answered' || payload.adminReply !== '') {
      return { allowed: false, reason: 'PERMISSION_DENIED: Answered enquiry is locked.' };
    }
  }
  return { allowed: true };
}

export function formatAdminAccessCheck(email?: string | null, emailVerified?: boolean | null): boolean {
  return Boolean(emailVerified && email?.toLowerCase() === ADMIN_EMAIL);
}
