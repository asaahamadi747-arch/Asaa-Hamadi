import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COURSE_PACKAGES,
  buildGoogleFormBatchUpdateRequests,
  extractGoogleFormId,
  parseGoogleFormResponses,
  responsesToCsv,
  type GoogleFormResource,
  type GoogleFormResponseResource,
} from './formSchema';

test('COURSE_PACKAGES includes all 4 packages with USD and TZS/session labels', () => {
  assert.equal(COURSE_PACKAGES.length, 4);
  const oneHour = COURSE_PACKAGES.find((p) => p.name === '1-Hour Package');
  const fiveHour = COURSE_PACKAGES.find((p) => p.name === '5-Hour Package');
  const tenHour = COURSE_PACKAGES.find((p) => p.name === '10-Hour Package');
  const intro = COURSE_PACKAGES.find((p) => p.name === 'Introductory Call');

  assert.equal(oneHour?.usdPrice, '$15');
  assert.equal(oneHour?.tzsPrice, 'TZS 38,000');
  assert.equal(fiveHour?.usdPrice, '$70');
  assert.equal(fiveHour?.tzsPrice, 'TZS 175,000');
  assert.equal(tenHour?.usdPrice, '$135');
  assert.equal(tenHour?.tzsPrice, 'TZS 335,000');
  assert.equal(intro?.tzsPrice, '15-minute session');
});

test('buildGoogleFormBatchUpdateRequests creates all 11 sections and form metadata', () => {
  const requests = buildGoogleFormBatchUpdateRequests();
  assert.ok(requests.length > 25);

  const firstReq = requests[0] as { updateFormInfo?: { info?: { title?: string } } };
  assert.ok(firstReq.updateFormInfo?.info?.title?.includes('Learn Swahili With Asaa'));

  const pageBreaks = requests.filter((r) => {
    const item = (r as { createItem?: { item?: { pageBreakItem?: unknown } } }).createItem?.item;
    return Boolean(item?.pageBreakItem);
  });
  assert.equal(pageBreaks.length, 11);
});

test('extractGoogleFormId parses edit URLs, viewform URLs, and raw IDs', () => {
  assert.equal(
    extractGoogleFormId('https://docs.google.com/forms/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit'),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(
    extractGoogleFormId('https://docs.google.com/forms/d/e/1FAIpQLSdAbc1234567890_xyz/viewform?usp=sf_link'),
    '1FAIpQLSdAbc1234567890_xyz'
  );
  assert.equal(
    extractGoogleFormId('  1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms  '),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(extractGoogleFormId('not a valid id'), null);
  assert.equal(extractGoogleFormId(''), null);
});

test('parseGoogleFormResponses and responsesToCsv map question IDs to titles and escape CSV', () => {
  const form: GoogleFormResource = {
    formId: 'form-123',
    items: [
      {
        title: 'Full Name',
        questionItem: { question: { questionId: 'q1' } },
      },
      {
        title: 'Which package would you like to choose?',
        questionItem: { question: { questionId: 'q2' } },
      },
      {
        title: 'Preferred Contact Method',
        questionItem: { question: { questionId: 'q3' } },
      },
    ],
  };

  const rawResponses: GoogleFormResponseResource[] = [
    {
      responseId: 'resp-1',
      createTime: '2026-12-15T10:00:00Z',
      respondentEmail: 'amina@example.com',
      answers: {
        q1: { textAnswers: { answers: [{ value: 'Amina Hassan' }] } },
        q2: { textAnswers: { answers: [{ value: '5-Hour Package' }] } },
        q3: { textAnswers: { answers: [{ value: 'WhatsApp' }] } },
      },
    },
  ];

  const parsed = parseGoogleFormResponses(form, rawResponses);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].primaryName, 'Amina Hassan');
  assert.equal(parsed[0].selectedPackage, '5-Hour Package');
  assert.equal(parsed[0].contactPreference, 'WhatsApp');

  const csv = responsesToCsv(parsed);
  assert.ok(csv.includes('"Full Name"'));
  assert.ok(csv.includes('"Amina Hassan"'));
  assert.ok(csv.includes('"5-Hour Package"'));
});
