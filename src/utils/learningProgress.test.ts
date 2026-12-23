import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculatePercentage,
  computeDashboardSummary,
  createDefaultProgressState,
  toggleIdInList,
} from './learningProgress.ts';

test('calculatePercentage clamps values safely and handles zero denominator', () => {
  assert.equal(calculatePercentage(0, 0), 0);
  assert.equal(calculatePercentage(3, 6), 50);
  assert.equal(calculatePercentage(10, 5), 100);
  assert.equal(calculatePercentage(-2, 5), 0);
});

test('toggleIdInList adds and removes IDs cleanly', () => {
  const added = toggleIdInList([], 'vid-1');
  assert.deepEqual(added, ['vid-1']);
  const removed = toggleIdInList(added, 'vid-1');
  assert.deepEqual(removed, []);
});

test('computeDashboardSummary computes accurate percentages across programs and materials', () => {
  const state = {
    ...createDefaultProgressState(),
    watchedVideoIds: ['v-sw', 'v-bi'],
    readBookIds: ['b-sw'],
    completedTrackIds: ['swahili-track'],
    studiedAttractionIds: ['a1', 'a2'],
    bestQuizPercentage: 80,
    certificateEarned: true,
  };

  const summary = computeDashboardSummary(state, {
    totalVideos: 4,
    swahiliVideoIds: ['v-sw', 'v-bi'],
    englishVideoIds: ['v-en', 'v-bi'],
    totalBooks: 2,
    swahiliBookIds: ['b-sw'],
    englishBookIds: ['b-en'],
    totalAttractions: 4,
  });

  assert.equal(summary.videoPercentage, 50);
  assert.equal(summary.libraryPercentage, 50);
  assert.equal(summary.attractionsPercentage, 50);
  assert.equal(summary.swahiliPercentage, 100);
  assert.equal(summary.englishPercentage, 25);
  assert.equal(summary.quizPercentage, 80);
  assert.equal(summary.certificateEarned, true);
  assert.equal(summary.overallPercentage, Math.round((100 + 25 + 50 + 50 + 50 + 80) / 6));
  assert.equal(summary.programs.length, 6);
});
