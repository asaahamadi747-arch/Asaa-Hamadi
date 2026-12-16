export interface RegistrationFormValues {
  // Section 1
  fullName: string;
  email: string;
  whatsappNumber: string;
  countryOfResidence: string;
  preferredContactMethod: string;
  // Section 2
  swahiliLevel: string;
  // Section 3
  learningGoals: string[];
  otherGoalDetails: string;
  // Section 4
  classFormat: string;
  onlinePlatforms: string[];
  // Section 5
  hasDeviceAndInternet: string;
  // Section 6
  wantsVoiceNotePractice: string;
  // Section 7
  selectedPackage: string;
  // Section 8
  convenientDays: string[];
  preferredTime: string;
  weeklyFrequency: string;
  preferredStartDate: string;
  // Section 9
  paymentMethod: string;
  preferredBank: string;
  paymentInstructionChannel: string;
  // Section 10
  additionalInfo: string;
  // Section 11
  confirmInfoCorrect: boolean;
  confirmUnderstandPackages: boolean;
  confirmAgreeContact: boolean;
}

export interface SavedRegistration extends RegistrationFormValues {
  id: string;
  submittedAt: string;
}

export type ValidationErrors = Partial<Record<keyof RegistrationFormValues | 'finalConfirmations', string>>;

export function createInitialFormValues(preselectedPackage?: string): RegistrationFormValues {
  return {
    fullName: '',
    email: '',
    whatsappNumber: '',
    countryOfResidence: '',
    preferredContactMethod: 'WhatsApp',
    swahiliLevel: '',
    learningGoals: [],
    otherGoalDetails: '',
    classFormat: '',
    onlinePlatforms: [],
    hasDeviceAndInternet: '',
    wantsVoiceNotePractice: '',
    selectedPackage: preselectedPackage || '',
    convenientDays: [],
    preferredTime: '',
    weeklyFrequency: '',
    preferredStartDate: '',
    paymentMethod: '',
    preferredBank: '',
    paymentInstructionChannel: 'WhatsApp',
    additionalInfo: '',
    confirmInfoCorrect: false,
    confirmUnderstandPackages: false,
    confirmAgreeContact: false,
  };
}

export function requiresOnlinePlatform(classFormat: string): boolean {
  return (
    classFormat === 'Live Online Video Lessons' ||
    classFormat === 'Both Online and Face-to-Face Classes'
  );
}

export function requiresBankSelection(paymentMethod: string): boolean {
  return paymentMethod === 'Bank Transfer';
}

export function validateRegistrationForm(values: RegistrationFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  }

  const emailTrimmed = values.email.trim();
  if (!emailTrimmed) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneDigits = values.whatsappNumber.replace(/[^\d+]/g, '');
  if (!values.whatsappNumber.trim()) {
    errors.whatsappNumber = 'Please enter your WhatsApp number including country code.';
  } else if (!phoneDigits.startsWith('+') || phoneDigits.length < 8) {
    errors.whatsappNumber = 'Include your country code starting with + (e.g. +255 712 345 678).';
  }

  if (!values.countryOfResidence.trim()) {
    errors.countryOfResidence = 'Please enter your country of residence.';
  }

  if (!values.preferredContactMethod) {
    errors.preferredContactMethod = 'Select a preferred contact method.';
  }

  if (!values.swahiliLevel) {
    errors.swahiliLevel = 'Please select your current Swahili level.';
  }

  if (values.learningGoals.length === 0) {
    errors.learningGoals = 'Select at least one learning goal.';
  }

  if (!values.classFormat) {
    errors.classFormat = 'Please select how you would like to attend lessons.';
  }

  if (requiresOnlinePlatform(values.classFormat) && values.onlinePlatforms.length === 0) {
    errors.onlinePlatforms = 'Select at least one online learning platform.';
  }

  if (!values.hasDeviceAndInternet) {
    errors.hasDeviceAndInternet = 'Please indicate whether you have a device with internet access.';
  }

  if (!values.wantsVoiceNotePractice) {
    errors.wantsVoiceNotePractice = 'Please choose whether you want voice-note practice.';
  }

  if (!values.selectedPackage) {
    errors.selectedPackage = 'Please choose a course package or introductory option.';
  }

  if (values.convenientDays.length === 0) {
    errors.convenientDays = 'Select at least one convenient day for classes.';
  }

  if (!values.preferredTime.trim()) {
    errors.preferredTime = 'Enter your preferred lesson time (include your time zone).';
  }

  if (!values.weeklyFrequency) {
    errors.weeklyFrequency = 'Select how many times per week you would like to study.';
  }

  if (!values.preferredStartDate.trim()) {
    errors.preferredStartDate = 'Let us know when you would like to start.';
  }

  if (!values.paymentMethod) {
    errors.paymentMethod = 'Select your preferred payment method.';
  }

  if (requiresBankSelection(values.paymentMethod) && !values.preferredBank) {
    errors.preferredBank = 'Select your preferred bank for bank transfer.';
  }

  if (!values.paymentInstructionChannel) {
    errors.paymentInstructionChannel = 'Select where you would like to receive payment instructions.';
  }

  if (
    !values.confirmInfoCorrect ||
    !values.confirmUnderstandPackages ||
    !values.confirmAgreeContact
  ) {
    errors.finalConfirmations =
      'Please check all three confirmation statements before submitting.';
  }

  return errors;
}

export function formatRegistrationSummary(reg: RegistrationFormValues): string {
  const lines = [
    'LEARN SWAHILI WITH ASAA — Registration Summary',
    `Full Name: ${reg.fullName}`,
    `Email: ${reg.email}`,
    `WhatsApp: ${reg.whatsappNumber}`,
    `Country: ${reg.countryOfResidence}`,
    `Preferred Contact: ${reg.preferredContactMethod}`,
    `Swahili Level: ${reg.swahiliLevel}`,
    `Learning Goals: ${reg.learningGoals.join(', ')}${reg.otherGoalDetails ? ` (${reg.otherGoalDetails})` : ''}`,
    `Class Format: ${reg.classFormat}`,
    `Online Platforms: ${reg.onlinePlatforms.length > 0 ? reg.onlinePlatforms.join(', ') : 'N/A'}`,
    `Device & Internet: ${reg.hasDeviceAndInternet}`,
    `Voice-Note Practice: ${reg.wantsVoiceNotePractice}`,
    `Package: ${reg.selectedPackage}`,
    `Convenient Days: ${reg.convenientDays.join(', ')}`,
    `Preferred Time: ${reg.preferredTime}`,
    `Frequency: ${reg.weeklyFrequency}`,
    `Start Date: ${reg.preferredStartDate}`,
    `Payment Method: ${reg.paymentMethod}${reg.preferredBank ? ` (${reg.preferredBank})` : ''}`,
    `Payment Instructions Via: ${reg.paymentInstructionChannel}`,
  ];
  if (reg.additionalInfo.trim()) {
    lines.push(`Additional Notes: ${reg.additionalInfo.trim()}`);
  }
  return lines.join('\n');
}
