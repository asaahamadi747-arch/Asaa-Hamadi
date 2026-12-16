import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  isSafeDataAudio,
  isSafeDataImage,
  isSafeMediaUrl,
  sanitizeText,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './security';

test('hashPassword and verifyPassword validate matching passwords and reject wrong ones', () => {
  const hash = hashPassword('ZanzibarOcean2026!');
  assert.equal(verifyPassword('ZanzibarOcean2026!', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);
  assert.equal(verifyPassword('ZanzibarOcean2026!', 'malformed'), false);
});

test('signSessionToken and verifySessionToken roundtrip and reject tampering or expiry', () => {
  const secret = 'test-secret-key-32-bytes-minimum-len';
  const token = signSessionToken({ uid: 'user-1', role: 'student' }, secret, 60_000);
  const decoded = verifySessionToken(token, secret);
  assert.equal(decoded?.uid, 'user-1');
  assert.equal(decoded?.role, 'student');

  assert.equal(verifySessionToken(`${token}tamper`, secret), null);

  const expired = signSessionToken({ uid: 'user-1', role: 'student' }, secret, -1000);
  assert.equal(verifySessionToken(expired, secret), null);
});

test('media URL and data URI validators block XSS schemes and allow safe media', () => {
  assert.equal(isSafeMediaUrl('https://example.com/lesson.mp4'), true);
  assert.equal(isSafeMediaUrl('/src/assets/images/hero.jpg'), true);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:text/html,<script>alert(1)</script>'), false);

  assert.equal(isSafeDataImage('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeDataImage('data:image/svg+xml;base64,PHN2Zz4='), false);

  assert.equal(isSafeDataAudio('data:audio/webm;codecs=opus;base64,GkXfo59ChoEB'), true);
  assert.equal(isSafeDataAudio('data:text/plain;base64,SGVsbG8='), false);

  assert.equal(sanitizeText('  Karibu Zanzibar  ', 6), 'Karibu');
});
