import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ADMIN_EMAIL,
  isVerifiedAdminAuth,
  validateCallRoomUpdate,
  validateChatMessageCreate,
  validateChatRoomCreate,
  validateEnquiryWrite,
  validateStudentProfileWrite,
} from './src/utils/platformValidation.ts';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesText = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
  firestore: Record<string, unknown>;
};

test('firestore.rules covers every collection declared in firebase-blueprint.json', () => {
  assert.match(rulesText, /^rules_version = '2';/m);
  assert.match(rulesText, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, new RegExp(ADMIN_EMAIL.replace('.', '\\.')));

  const collectionMarkers = [
    'match /admins/{userId}',
    'match /studentProfiles/{userId}',
    'match /studentPrivate/{userId}',
    'match /chats/{chatId}',
    'match /members/{memberUid}',
    'match /messages/{messageId}',
    'match /callRooms/{roomId}',
    'match /candidates/{candidateId}',
    'match /libraryBooks/{bookId}',
    'match /videoLessons/{videoId}',
    'match /onlineClasses/{classId}',
    'match /announcements/{announcementId}',
    'match /enquiries/{enquiryId}',
    'match /courses/{courseId}',
    'match /physicalClasses/{classId}',
    'match /learningResources/{resourceId}',
    'match /paymentRecords/{paymentId}',
    'match /siteConfig/{configId}',
  ];
  for (const marker of collectionMarkers) {
    assert.ok(rulesText.includes(marker), `Missing rules match block: ${marker}`);
  }
  assert.equal(Object.keys(blueprint.firestore).length, 18);
  assert.match(
    rulesText,
    /match \/paymentRecords\/\{paymentId\}\s*\{\s*allow get: if isValidId\(paymentId\) && isAdmin\(\);\s*allow list: if isAdmin\(\);/
  );
  assert.match(
    rulesText,
    /match \/courses\/\{courseId\}[\s\S]*?allow create: if isValidId\(courseId\)\s*&& isAdmin\(\)/
  );
});

test('Dirty Dozen #1: Unverified admin email spoof is rejected', () => {
  assert.equal(
    isVerifiedAdminAuth({ uid: 'spoof-uid', email: ADMIN_EMAIL, emailVerified: false }),
    false
  );
  assert.match(rulesText, /function isVerifiedUser\(\)\s*\{\s*return isSignedIn\(\) && request\.auth\.token\.email_verified == true;/);
});

test('Dirty Dozen #2 & #3: Self-assigned teacher role and ghost fields are rejected', () => {
  const baseProfile = {
    uid: 'u1',
    displayName: 'Test Student',
    country: 'Kenya',
    role: 'teacher',
    learningTrack: 'Swahili',
    level: 'Beginner',
    swahiliProgress: 10,
    englishProgress: 10,
    completedLessonsCount: 1,
    quizScore: 0,
    certificateEarned: false,
    discoverable: true,
    createdAt: 'SERVER_TS',
    updatedAt: 'SERVER_TS',
  };
  const roleEscalation = validateStudentProfileWrite(
    { uid: 'u1', emailVerified: true },
    'u1',
    baseProfile
  );
  assert.equal(roleEscalation.allowed, false);

  const shadowField = validateStudentProfileWrite(
    { uid: 'u1', emailVerified: true },
    'u1',
    { ...baseProfile, role: 'student', isAdmin: true }
  );
  assert.equal(shadowField.allowed, false);
  assert.match(rulesText, /data\.keys\(\)\.hasOnly\(/);
});

test('Dirty Dozen #4: studentPrivate enforces strict owner/admin PII isolation', () => {
  assert.match(
    rulesText,
    /match \/studentPrivate\/\{userId\} \{\s*allow get: if isValidId\(userId\) && \(isOwner\(userId\) \|\| isAdmin\(\)\);/
  );
  assert.match(
    rulesText,
    /allow list: if isSignedIn\(\) && \(resource\.data\.uid == request\.auth\.uid \|\| isAdmin\(\)\);/
  );
});

test('Dirty Dozen #5, #6, #7, #8: Chat room member bounds, message access, author spoof, and oversized blobs rejected', () => {
  const tooManyMembers = validateChatRoomCreate({ uid: 'u1', emailVerified: true }, 'c1', {
    createdBy: 'u1',
    memberUids: Array.from({ length: 25 }, (_, i) => `u${i + 1}`),
  });
  assert.equal(tooManyMembers.allowed, false);

  const nonStringMember = validateChatRoomCreate({ uid: 'u1', emailVerified: true }, 'c1', {
    createdBy: 'u1',
    memberUids: [123, 'u1'],
  });
  assert.equal(nonStringMember.allowed, false);

  const nonMemberMessage = validateChatMessageCreate({ uid: 'u3', emailVerified: true }, false, {
    senderId: 'u3',
    text: 'Eavesdrop',
  });
  assert.equal(nonMemberMessage.allowed, false);

  const authorSpoof = validateChatMessageCreate({ uid: 'u1', emailVerified: true }, true, {
    senderId: 'u2',
    text: 'Spoofed message',
  });
  assert.equal(authorSpoof.allowed, false);

  const oversizedMedia = validateChatMessageCreate({ uid: 'u1', emailVerified: true }, true, {
    senderId: 'u1',
    text: '',
    mediaDataUrl: 'A'.repeat(220_005),
  });
  assert.equal(oversizedMedia.allowed, false);
});

test('Dirty Dozen #9, #10, #11, #12: Ended calls, student admin uploads, enquiry hijacking & forged timestamps blocked', () => {
  const closedCall = validateCallRoomUpdate(
    { uid: 'u1', emailVerified: true },
    { status: 'ended', callMode: 'voice', allowedUids: ['u1', 'u2'] },
    { status: 'active' }
  );
  assert.equal(closedCall.allowed, false);

  assert.match(
    rulesText,
    /match \/libraryBooks\/\{bookId\}[\s\S]*?allow create: if isValidId\(bookId\)\s*&& isAdmin\(\)/
  );

  const hijackedEnquiry = validateEnquiryWrite(
    { uid: 'u2', emailVerified: true },
    { studentId: 'u1', status: 'answered', adminReply: 'Free pass' },
    { studentId: 'u1', status: 'open', adminReply: '' }
  );
  assert.equal(hijackedEnquiry.allowed, false);

  const selfAnsweredEnquiry = validateEnquiryWrite(
    { uid: 'u1', emailVerified: true },
    { studentId: 'u1', status: 'open', adminReply: 'Injected reply' }
  );
  assert.equal(selfAnsweredEnquiry.allowed, false);

  const forgedTimestamp = validateChatRoomCreate({ uid: 'u1', emailVerified: true }, 'c2', {
    createdBy: 'u1',
    memberUids: ['u1'],
    usesClientForTimestamp: true,
  });
  assert.equal(forgedTimestamp.allowed, false);
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
});
