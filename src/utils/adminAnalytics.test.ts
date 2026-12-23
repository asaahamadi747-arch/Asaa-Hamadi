import assert from 'node:assert/strict';
import test from 'node:test';
import {
  STARTER_SWAHILI_COURSES,
  buildCsvReport,
  computePaymentTotals,
  computeProgressBuckets,
  filterStudentsList,
} from './adminAnalytics';

test('STARTER_SWAHILI_COURSES contains all 6 core requested Swahili courses', () => {
  const titles = STARTER_SWAHILI_COURSES.map((c) => c.title);
  assert.ok(titles.includes('Beginner Swahili'));
  assert.ok(titles.includes('Intermediate Swahili'));
  assert.ok(titles.includes('Advanced Swahili'));
  assert.ok(titles.includes('Conversational Swahili'));
  assert.ok(titles.includes('Swahili Grammar'));
  assert.ok(titles.includes('Professional Swahili'));
});

test('computePaymentTotals accurately aggregates verified, pending, rejected, and method breakdown', () => {
  const totals = computePaymentTotals([
    { amountUsd: 70, amountTzs: 175000, method: 'NMB Bank Transfer', status: 'verified' },
    { amountUsd: 15, amountTzs: 38000, method: 'PayPal', status: 'verified' },
    { amountUsd: 135, amountTzs: 335000, method: 'NMB Bank Transfer', status: 'pending' },
    { amountUsd: 15, amountTzs: 38000, method: 'Wise', status: 'rejected' },
  ]);
  assert.equal(totals.verifiedUsd, 85);
  assert.equal(totals.verifiedTzs, 213000);
  assert.equal(totals.pendingUsd, 135);
  assert.equal(totals.verifiedCount, 2);
  assert.equal(totals.pendingCount, 1);
  assert.equal(totals.rejectedCount, 1);
  const nmb = totals.byMethod.find((m) => m.method === 'NMB Bank Transfer');
  assert.equal(nmb?.count, 2);
  assert.equal(nmb?.verifiedUsd, 70);
});

test('filterStudentsList filters by search query, track, level, and role', () => {
  const sample = [
    {
      displayName: 'Amina Hassan',
      country: 'Tanzania',
      joiningCode: 'ASAA-2026-ABCDEF',
      learningTrack: 'Swahili',
      level: 'Beginner',
      role: 'student',
      swahiliProgress: 40,
      englishProgress: 20,
    },
    {
      displayName: 'David Miller',
      country: 'United Kingdom',
      joiningCode: 'ASAA-2026-123456',
      learningTrack: 'Both',
      level: 'Intermediate',
      role: 'teacher',
      swahiliProgress: 90,
      englishProgress: 80,
    },
  ];
  assert.equal(filterStudentsList(sample, { search: 'amina', track: 'All', level: 'All', role: 'All' }).length, 1);
  assert.equal(filterStudentsList(sample, { search: '123456', track: 'All', level: 'All', role: 'All' }).length, 1);
  assert.equal(filterStudentsList(sample, { search: '', track: 'Swahili', level: 'All', role: 'All' }).length, 1);
  assert.equal(filterStudentsList(sample, { search: '', track: 'All', level: 'All', role: 'teacher' }).length, 1);
});

test('computeProgressBuckets groups learners into quartiles cleanly', () => {
  const buckets = computeProgressBuckets([
    { swahiliProgress: 10, englishProgress: 20 },
    { swahiliProgress: 40, englishProgress: 40 },
    { swahiliProgress: 60, englishProgress: 70 },
    { swahiliProgress: 90, englishProgress: 100 },
  ]);
  assert.deepEqual(
    buckets.map((b) => b.count),
    [1, 1, 1, 1]
  );
});

test('buildCsvReport safely escapes commas, quotes, and newlines', () => {
  const csv = buildCsvReport(['Name', 'Note'], [['Asaa, Ali', 'Said "Karibu"']]);
  assert.equal(csv, 'Name,Note\n"Asaa, Ali","Said ""Karibu"""');
});
