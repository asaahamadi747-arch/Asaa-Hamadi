import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACADEMY_QUIZ_QUESTIONS,
  gradeQuizAttempt,
  VIDEO_CATEGORIES,
  VIDEO_LESSONS,
} from './academyAndVideos';

test('Video centre includes at least one lesson per required category', () => {
  const categoriesCovered = new Set(VIDEO_LESSONS.map((v) => v.category));
  for (const cat of VIDEO_CATEGORIES) {
    assert.ok(categoriesCovered.has(cat), `Missing video lesson for category: ${cat}`);
  }
});

test('gradeQuizAttempt scores correctly and awards certificate at >= 60%', () => {
  const allCorrect: Record<string, number> = {};
  for (const q of ACADEMY_QUIZ_QUESTIONS) {
    allCorrect[q.id] = q.correctIndex;
  }
  const passResult = gradeQuizAttempt(allCorrect);
  assert.equal(passResult.score, ACADEMY_QUIZ_QUESTIONS.length);
  assert.equal(passResult.percentage, 100);
  assert.equal(passResult.passed, true);
  assert.ok(passResult.certificateTitle.includes('Certificate'));

  const failResult = gradeQuizAttempt({});
  assert.equal(failResult.score, 0);
  assert.equal(failResult.percentage, 0);
  assert.equal(failResult.passed, false);
});
