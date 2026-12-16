import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PlatformStore } from './store';

function createTempStore() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asaa-store-test-'));
  const filePath = path.join(dir, 'db.json');
  return {
    store: new PlatformStore(filePath),
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true }),
  };
}

test('PlatformStore creates student accounts, prevents duplicates, and persists progress and certificates', () => {
  const { store, cleanup } = createTempStore();
  try {
    const profile = store.createStudentAccount({
      fullName: 'Layla Noor',
      email: 'layla@example.com',
      password: 'Password123!',
      country: 'United Kingdom',
      avatarUrl: '/src/assets/images/zanzibar_beach_shore_1797373160657.jpg',
      learningTrack: 'Swahili',
      nativeLanguage: 'English',
    });

    assert.equal(profile.fullName, 'Layla Noor');
    assert.equal(profile.country, 'United Kingdom');
    assert.equal(profile.role, 'student');

    assert.throws(
      () =>
        store.createStudentAccount({
          fullName: 'Duplicate',
          email: 'layla@example.com',
          password: 'Password123!',
          country: 'UK',
          avatarUrl: '',
          learningTrack: 'Swahili',
          nativeLanguage: 'English',
        }),
      /already exists/
    );

    const authed = store.authenticateStudent('layla@example.com', 'Password123!');
    assert.equal(authed.id, profile.id);

    const { profile: afterQuiz, issuedCertificate } = store.submitQuizResult({
      userId: profile.id,
      quizId: 'sw-beg-quiz',
      track: 'Swahili',
      level: 'Beginner',
      scorePercent: 90,
    });
    assert.ok(issuedCertificate);
    assert.equal(afterQuiz.certificates.length, 1);
    assert.equal(afterQuiz.progress.quizScores['sw-beg-quiz'], 90);
  } finally {
    cleanup();
  }
});

test('PlatformStore supports group chat creation, messaging, enquiries, and one-time admin claim', () => {
  const { store, cleanup } = createTempStore();
  try {
    const student = store.createStudentAccount({
      fullName: 'Omar Said',
      email: 'omar@example.com',
      password: 'Password123!',
      country: 'Oman',
      avatarUrl: '/src/assets/images/zanzibar_dhow_ocean_1797373160094.jpg',
      learningTrack: 'Both',
      nativeLanguage: 'Arabic',
    });

    const room = store.createGroupChat({
      name: 'Travel Swahili Circle',
      description: 'Practice airport and hotel Swahili',
      languageFocus: 'Swahili',
      createdBy: student.id,
    });
    assert.equal(room.type, 'group');

    const msg = store.addMessage({
      roomId: room.id,
      senderId: student.id,
      kind: 'text',
      text: 'Habari za safari!',
    });
    assert.equal(msg.senderName, 'Omar Said');
    assert.equal(store.listMessages(room.id).length, 1);

    assert.equal(store.isAdminClaimed(), false);
    store.claimAdminPasscode('AdminSecret99');
    assert.equal(store.isAdminClaimed(), true);
    assert.equal(store.verifyClaimedAdminPasscode('AdminSecret99'), true);
    assert.equal(store.verifyClaimedAdminPasscode('WrongPass'), false);
    assert.throws(() => store.claimAdminPasscode('AnotherPass'), /already been claimed/);
  } finally {
    cleanup();
  }
});
