import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialFormValues,
  requiresBankSelection,
  requiresOnlinePlatform,
  validateRegistrationForm,
} from './validation';

test('validateRegistrationForm catches empty required fields and invalid email/WhatsApp', () => {
  const initial = createInitialFormValues();
  initial.email = 'not-an-email';
  initial.whatsappNumber = '0712345678';
  const errors = validateRegistrationForm(initial);

  assert.ok(errors.fullName);
  assert.ok(errors.email);
  assert.ok(errors.whatsappNumber);
  assert.ok(errors.swahiliLevel);
  assert.ok(errors.learningGoals);
  assert.ok(errors.finalConfirmations);
});

test('conditional validation requires onlinePlatforms for online formats and preferredBank for Bank Transfer', () => {
  assert.equal(requiresOnlinePlatform('Live Online Video Lessons'), true);
  assert.equal(requiresOnlinePlatform('Face-to-Face Classes in Zanzibar'), false);
  assert.equal(requiresBankSelection('Bank Transfer'), true);
  assert.equal(requiresBankSelection('PayPal'), false);

  const valid = createInitialFormValues('5-Hour Package');
  valid.fullName = 'Juma Ali';
  valid.email = 'juma@example.com';
  valid.whatsappNumber = '+255777123456';
  valid.countryOfResidence = 'Tanzania';
  valid.preferredContactMethod = 'WhatsApp';
  valid.swahiliLevel = 'Beginner';
  valid.learningGoals = ['To speak Swahili fluently'];
  valid.classFormat = 'Live Online Video Lessons';
  valid.onlinePlatforms = [];
  valid.hasDeviceAndInternet = 'Yes';
  valid.wantsVoiceNotePractice = 'Yes';
  valid.convenientDays = ['Monday', 'Wednesday'];
  valid.preferredTime = '18:00 EAT';
  valid.weeklyFrequency = '2 times per week';
  valid.preferredStartDate = '2027-01-05';
  valid.paymentMethod = 'Bank Transfer';
  valid.preferredBank = '';
  valid.paymentInstructionChannel = 'WhatsApp';
  valid.confirmInfoCorrect = true;
  valid.confirmUnderstandPackages = true;
  valid.confirmAgreeContact = true;

  const conditionalErrors = validateRegistrationForm(valid);
  assert.ok(conditionalErrors.onlinePlatforms);
  assert.ok(conditionalErrors.preferredBank);

  valid.onlinePlatforms = ['Google Meet'];
  valid.preferredBank = 'CRDB Bank';
  const cleanErrors = validateRegistrationForm(valid);
  assert.deepEqual(cleanErrors, {});
});
