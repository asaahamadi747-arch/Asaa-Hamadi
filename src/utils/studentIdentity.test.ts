import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGraduationQrPayload,
  generateJoiningCode,
  getGraduationStatus,
  maskPhoneNumberForDisplay,
  parseVerificationFromSearch,
  validateCountryPhoneNumber,
} from './studentIdentity';

test('validateCountryPhoneNumber validates Tanzania (+255) and UK (+44) numbers strictly', () => {
  const tzOk = validateCountryPhoneNumber('TZ', '0712 345 678');
  assert.equal(tzOk.valid, true);
  assert.equal(tzOk.e164, '+255712345678');

  const tzBad = validateCountryPhoneNumber('TZ', '12345');
  assert.equal(tzBad.valid, false);
  assert.match(tzBad.error || '', /Tanzania/i);

  const ukOk = validateCountryPhoneNumber('GB', '07700900123');
  assert.equal(ukOk.valid, true);
  assert.equal(ukOk.e164, '+447700900123');

  const usBad = validateCountryPhoneNumber('US', '555123');
  assert.equal(usBad.valid, false);
  assert.match(usBad.error || '', /10 digits/i);
});

test('generateJoiningCode produces deterministic format ASAA-YYYY-XXXXXX', () => {
  const c1 = generateJoiningCode('student-uid-123', 2026);
  const c2 = generateJoiningCode('student-uid-123', 2026);
  const c3 = generateJoiningCode('student-uid-999', 2026);
  assert.match(c1, /^ASAA-2026-[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(c1, c2);
  assert.notEqual(c1, c3);
});

test('getGraduationStatus and buildGraduationQrPayload never expose phone numbers or emails', () => {
  assert.equal(getGraduationStatus(20, false), 'ENROLLED');
  assert.equal(getGraduationStatus(50, false), 'CANDIDATE');
  assert.equal(getGraduationStatus(85, false), 'GRADUATED');
  assert.equal(getGraduationStatus(30, true), 'GRADUATED');

  const url = buildGraduationQrPayload({
    baseUrl: 'https://example.com',
    joiningCode: 'ASAA-2026-K7M2P9',
    displayName: 'Amina Hassan',
    country: 'Tanzania / Zanzibar',
    learningTrack: 'Both',
    level: 'Intermediate',
    overallPercentage: 76,
    status: 'CANDIDATE',
    issuedYear: 2026,
  });
  assert.ok(url.includes('verify=ASAA-2026-K7M2P9'));
  assert.ok(!url.includes('+255'));
  assert.ok(!url.includes('@'));

  const parsed = parseVerificationFromSearch(new URL(url).search);
  assert.ok(parsed);
  assert.equal(parsed?.joiningCode, 'ASAA-2026-K7M2P9');
  assert.equal(parsed?.name, 'Amina Hassan');
  assert.equal(parsed?.progress, 76);

  assert.equal(maskPhoneNumberForDisplay('+255712345678'), '+25571 ••• 678');
});
