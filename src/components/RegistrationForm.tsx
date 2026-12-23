import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  Landmark,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  BANK_OPTIONS,
  CLASS_FORMATS,
  OFFICIAL_NMB_BANK_ACCOUNT,
  CONTACT_METHODS,
  COURSE_PACKAGES,
  DAYS_OF_WEEK,
  FINAL_CONFIRMATION_STATEMENTS,
  LEARNING_GOALS,
  LIVE_VIDEO_BENEFITS,
  ONLINE_PLATFORMS,
  PACKAGE_CHOICES,
  PAYMENT_INSTRUCTION_CHANNELS,
  PAYMENT_METHODS,
  SWAHILI_LEVELS,
  WEEKLY_FREQUENCY_OPTIONS,
} from '../utils/formSchema';
import {
  createInitialFormValues,
  formatRegistrationSummary,
  RegistrationFormValues,
  requiresBankSelection,
  requiresOnlinePlatform,
  SavedRegistration,
  validateRegistrationForm,
  ValidationErrors,
} from '../utils/validation';

const STORAGE_KEY = 'asaa_swahili_registrations_v1';

interface RegistrationFormProps {
  preselectedPackage: string;
  linkedFormResponderUri: string | null;
  onPackageSynced?: (pkg: string) => void;
  onOpenDashboard?: () => void;
}

function loadSavedRegistrations(): SavedRegistration[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistRegistrations(items: SavedRegistration[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota failures
  }
}

export function RegistrationForm({
  preselectedPackage,
  linkedFormResponderUri,
  onPackageSynced,
  onOpenDashboard,
}: RegistrationFormProps) {
  const [values, setValues] = useState<RegistrationFormValues>(() =>
    createInitialFormValues(preselectedPackage)
  );
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<SavedRegistration | null>(null);
  const [savedRegistrations, setSavedRegistrations] = useState<SavedRegistration[]>(() =>
    loadSavedRegistrations()
  );
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedBankNumber, setCopiedBankNumber] = useState(false);

  const handleCopyBankNumber = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_NMB_BANK_ACCOUNT.accountNumber);
      setCopiedBankNumber(true);
      setTimeout(() => setCopiedBankNumber(false), 2000);
    } catch {
      // ignore clipboard errors in restricted iframes
    }
  };

  useEffect(() => {
    if (preselectedPackage) {
      setValues((prev) => ({
        ...prev,
        selectedPackage: preselectedPackage,
      }));
      setErrors((prev) => {
        if (!prev.selectedPackage) return prev;
        const next = { ...prev };
        delete next.selectedPackage;
        return next;
      });
    }
  }, [preselectedPackage]);

  const clearFieldError = (field: keyof ValidationErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const toggleArrayValue = (
    field: 'learningGoals' | 'onlinePlatforms' | 'convenientDays',
    option: string
  ) => {
    setValues((prev) => {
      const exists = prev[field].includes(option);
      const nextList = exists
        ? prev[field].filter((item) => item !== option)
        : [...prev[field], option];
      return { ...prev, [field]: nextList };
    });
    clearFieldError(field);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateRegistrationForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const banner = document.getElementById('registration-error-banner');
      banner?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const record: SavedRegistration = {
      ...values,
      id: `reg-${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };

    const nextSaved = [record, ...savedRegistrations];
    setSavedRegistrations(nextSaved);
    persistRegistrations(nextSaved);
    setSubmittedRecord(record);
    setErrors({});
    document.getElementById('registration')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetForNewStudent = () => {
    setSubmittedRecord(null);
    setValues(createInitialFormValues(preselectedPackage));
    setErrors({});
    setCopiedSummary(false);
  };

  const handleDeleteSavedRegistration = (id: string) => {
    const next = savedRegistrations.filter((r) => r.id !== id);
    setSavedRegistrations(next);
    persistRegistrations(next);
  };

  const handleCopySummary = async (record: SavedRegistration) => {
    try {
      await navigator.clipboard.writeText(formatRegistrationSummary(record));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // clipboard fallback not needed
    }
  };

  const completedSectionCount = [
    Boolean(values.fullName && values.email && values.whatsappNumber && values.countryOfResidence),
    Boolean(values.swahiliLevel),
    values.learningGoals.length > 0,
    Boolean(values.classFormat),
    Boolean(values.hasDeviceAndInternet),
    Boolean(values.wantsVoiceNotePractice),
    Boolean(values.selectedPackage),
    Boolean(
      values.convenientDays.length > 0 &&
        values.preferredTime &&
        values.weeklyFrequency &&
        values.preferredStartDate
    ),
    Boolean(values.paymentMethod && values.paymentInstructionChannel),
    true, // Section 10 optional
    values.confirmInfoCorrect && values.confirmUnderstandPackages && values.confirmAgreeContact,
  ].filter(Boolean).length;

  const showOnlinePlatforms =
    !values.classFormat || requiresOnlinePlatform(values.classFormat);
  const showBankTransferOptions =
    !values.paymentMethod || requiresBankSelection(values.paymentMethod);

  return (
    <section
      id="registration"
      className="scroll-mt-20 border-t border-[#E2E5E0] bg-white py-14 lg:py-20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0B4F5C]">Student Registration Form</p>
          <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-tight text-[#142022] [text-wrap:balance]">
            Complete your Swahili class registration
          </h2>
          <p className="mt-2 text-sm text-[#465355] leading-relaxed">
            Fill in all eleven sections below so Asaa can confirm your level, schedule, and
            preferred lesson format.
          </p>
        </div>

        {submittedRecord ? (
          <div
            data-testid="registration-confirmation"
            className="mt-10 border border-[#B9C5C2] bg-[#F6F7F5] rounded-xl p-6 sm:p-10"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#0B4F5C] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#0B4F5C]">
                  Registration Received
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#142022]">
                  THANK YOU FOR CHOOSING LEARN SWAHILI WITH ASAA!
                </h3>
                <p className="mt-3 text-base text-[#354244] leading-relaxed max-w-2xl">
                  We appreciate your interest in learning Swahili with us. After submitting this
                  form, our team will contact you through your preferred communication method (
                  <strong className="font-semibold text-[#142022]">
                    {submittedRecord.preferredContactMethod}
                  </strong>
                  ) to confirm your registration and discuss your first lesson.
                </p>
                <p className="mt-3 font-display text-lg font-medium text-[#0B4F5C]">
                  Learn Swahili. Speak Confidently. Connect with the World.
                </p>
                {onOpenDashboard && (
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
                  >
                    <span>Upload Photo &amp; Get Your Graduation ID Card (QR Code)</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-8 bg-white border border-[#E2E5E0] rounded-xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E5E0]">
                <h4 className="text-sm font-semibold text-[#142022]">
                  Registration Summary for {submittedRecord.fullName}
                </h4>
                <button
                  type="button"
                  onClick={() => handleCopySummary(submittedRecord)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B4F5C] bg-[#F6F7F5] border border-[#D4D9D2] hover:bg-[#EBF0EE] rounded-lg cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Summary</span>
                    </>
                  )}
                </button>
              </div>

              <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-[#596668]">Email &amp; WhatsApp</dt>
                  <dd className="mt-0.5 font-medium text-[#142022]">
                    {submittedRecord.email} · {submittedRecord.whatsappNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#596668]">Swahili Level</dt>
                  <dd className="mt-0.5 font-medium text-[#142022]">
                    {submittedRecord.swahiliLevel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#596668]">Selected Package</dt>
                  <dd className="mt-0.5 font-medium text-[#142022]">
                    {submittedRecord.selectedPackage}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#596668]">Class Format</dt>
                  <dd className="mt-0.5 font-medium text-[#142022]">
                    {submittedRecord.classFormat}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#596668]">Schedule</dt>
                  <dd className="mt-0.5 font-medium text-[#142022]">
                    {submittedRecord.convenientDays.join(', ')} at {submittedRecord.preferredTime}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#596668]">Payment Preference</dt>
                  <dd className="mt-0.5 font-medium text-[#142022]">
                    {submittedRecord.paymentMethod}
                    {submittedRecord.preferredBank ? ` (${submittedRecord.preferredBank})` : ''} via{' '}
                    {submittedRecord.paymentInstructionChannel}
                  </dd>
                </div>
              </dl>
              {submittedRecord.preferredBank === OFFICIAL_NMB_BANK_ACCOUNT.bankName && (
                <div className="mt-4 p-4 rounded-xl bg-[#ECFEFF] border border-[#A5F3FC] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0A4A63]">
                    <Landmark className="w-4 h-4 shrink-0 mt-0.5 text-[#0369A1]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">
                        Official {OFFICIAL_NMB_BANK_ACCOUNT.bankName} Transfer Account
                      </p>
                      <p className="mt-0.5">
                        Name: <strong>{OFFICIAL_NMB_BANK_ACCOUNT.accountName}</strong> · Account:{' '}
                        <strong className="font-mono select-all">
                          {OFFICIAL_NMB_BANK_ACCOUNT.accountNumber}
                        </strong>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyBankNumber()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#B8DCE6] text-xs font-semibold text-[#0369A1] hover:bg-[#F4FAFB] cursor-pointer"
                  >
                    {copiedBankNumber ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Account</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleResetForNewStudent}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B4F5C] hover:bg-[#083D47] rounded-lg cursor-pointer min-h-[42px]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Submit Another Registration</span>
              </button>

              {linkedFormResponderUri && (
                <a
                  href={linkedFormResponderUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B4F5C] bg-white border border-[#D4D9D2] hover:bg-[#F0F2EE] rounded-lg min-h-[42px]"
                >
                  <span>Open Official Google Form</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Main 11-Section Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-8 space-y-10"
            >
              {Object.keys(errors).length > 0 && (
                <div
                  id="registration-error-banner"
                  role="alert"
                  className="border border-[#B42318] bg-[#FEF3F2] text-[#7A271A] rounded-xl p-4 flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">
                      Please review {Object.keys(errors).length} required field
                      {Object.keys(errors).length > 1 ? 's' : ''} before submitting.
                    </p>
                    <p className="mt-0.5 text-xs text-[#912018]">
                      Fields needing attention are marked below with explicit error messages.
                    </p>
                  </div>
                </div>
              )}

              {/* SECTION 1: PERSONAL INFORMATION */}
              <div id="section-1" className="scroll-mt-24 pt-2">
                <div className="mb-5">
                  <p className="text-xs font-medium text-[#0B4F5C]">01. Personal Information</p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#142022]">
                    How we can reach you
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-medium text-[#142022]"
                    >
                      Full Name <span className="text-[#B42318]">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={values.fullName}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, fullName: e.target.value }));
                        clearFieldError('fullName');
                      }}
                      placeholder="e.g. Amina Hassan"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C] focus:border-[#0B4F5C]"
                    />
                    {errors.fullName && (
                      <p id="fullName-error" className="mt-1.5 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-[#142022]"
                    >
                      Email Address <span className="text-[#B42318]">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={values.email}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, email: e.target.value }));
                        clearFieldError('email');
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C] focus:border-[#0B4F5C]"
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-1.5 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="whatsappNumber"
                      className="block text-sm font-medium text-[#142022]"
                    >
                      WhatsApp Number (including country code){' '}
                      <span className="text-[#B42318]">*</span>
                    </label>
                    <input
                      id="whatsappNumber"
                      name="whatsappNumber"
                      type="tel"
                      required
                      value={values.whatsappNumber}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, whatsappNumber: e.target.value }));
                        clearFieldError('whatsappNumber');
                      }}
                      placeholder="+255 712 345 678"
                      aria-invalid={Boolean(errors.whatsappNumber)}
                      aria-describedby={errors.whatsappNumber ? 'whatsapp-error' : undefined}
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C] focus:border-[#0B4F5C]"
                    />
                    {errors.whatsappNumber && (
                      <p id="whatsapp-error" className="mt-1.5 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.whatsappNumber}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="countryOfResidence"
                      className="block text-sm font-medium text-[#142022]"
                    >
                      Country of Residence <span className="text-[#B42318]">*</span>
                    </label>
                    <input
                      id="countryOfResidence"
                      name="countryOfResidence"
                      type="text"
                      required
                      value={values.countryOfResidence}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, countryOfResidence: e.target.value }));
                        clearFieldError('countryOfResidence');
                      }}
                      placeholder="e.g. United Kingdom, Tanzania, USA"
                      aria-invalid={Boolean(errors.countryOfResidence)}
                      aria-describedby={errors.countryOfResidence ? 'country-error' : undefined}
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C] focus:border-[#0B4F5C]"
                    />
                    {errors.countryOfResidence && (
                      <p id="country-error" className="mt-1.5 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.countryOfResidence}</span>
                      </p>
                    )}
                  </div>
                </div>

                <fieldset className="mt-5">
                  <legend className="text-sm font-medium text-[#142022]">
                    Preferred Contact Method <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {CONTACT_METHODS.map((method) => (
                      <label
                        key={method}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                          values.preferredContactMethod === method
                            ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                            : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="preferredContactMethod"
                          value={method}
                          checked={values.preferredContactMethod === method}
                          onChange={() => {
                            setValues((prev) => ({ ...prev, preferredContactMethod: method }));
                            clearFieldError('preferredContactMethod');
                          }}
                          className="accent-[#0B4F5C] w-4 h-4"
                        />
                        <span>{method}</span>
                      </label>
                    ))}
                  </div>
                  {errors.preferredContactMethod && (
                    <p className="mt-1.5 text-xs font-medium text-[#B42318]">
                      {errors.preferredContactMethod}
                    </p>
                  )}
                </fieldset>
              </div>

              {/* SECTION 2: YOUR SWAHILI LEVEL */}
              <div id="section-2" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">02. Your Swahili Level</p>
                <fieldset className="mt-2">
                  <legend className="font-display text-xl font-semibold text-[#142022]">
                    What is your current Swahili level? <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {SWAHILI_LEVELS.map((level) => (
                      <label
                        key={level}
                        className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                          values.swahiliLevel === level
                            ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                            : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="swahiliLevel"
                          value={level}
                          checked={values.swahiliLevel === level}
                          onChange={() => {
                            setValues((prev) => ({ ...prev, swahiliLevel: level }));
                            clearFieldError('swahiliLevel');
                          }}
                          className="accent-[#0B4F5C] w-4 h-4"
                        />
                        <span>{level}</span>
                      </label>
                    ))}
                  </div>
                  {errors.swahiliLevel && (
                    <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.swahiliLevel}</span>
                    </p>
                  )}
                </fieldset>
              </div>

              {/* SECTION 3: YOUR LEARNING GOALS */}
              <div id="section-3" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">03. Your Learning Goals</p>
                <fieldset className="mt-2">
                  <legend className="font-display text-xl font-semibold text-[#142022]">
                    Why do you want to learn Swahili? <span className="text-[#B42318]">*</span>
                  </legend>
                  <p className="mt-1 text-xs text-[#596668]">Select all that apply.</p>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {LEARNING_GOALS.map((goal) => {
                      const checked = values.learningGoals.includes(goal);
                      return (
                        <label
                          key={goal}
                          className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                            checked
                              ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                              : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayValue('learningGoals', goal)}
                            className="accent-[#0B4F5C] w-4 h-4 rounded"
                          />
                          <span>{goal}</span>
                        </label>
                      );
                    })}
                  </div>
                  {values.learningGoals.includes('Other') && (
                    <div className="mt-3">
                      <label htmlFor="otherGoalDetails" className="block text-xs font-medium text-[#354244]">
                        Please describe your other learning goal
                      </label>
                      <input
                        id="otherGoalDetails"
                        type="text"
                        value={values.otherGoalDetails}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, otherGoalDetails: e.target.value }))
                        }
                        placeholder="Share your specific goal..."
                        className="mt-1 w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C]"
                      />
                    </div>
                  )}
                  {errors.learningGoals && (
                    <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.learningGoals}</span>
                    </p>
                  )}
                </fieldset>
              </div>

              {/* SECTION 4: CLASS FORMAT */}
              <div id="section-4" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">04. Class Format</p>
                <fieldset className="mt-2">
                  <legend className="font-display text-xl font-semibold text-[#142022]">
                    How would you like to attend your lessons?{' '}
                    <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {CLASS_FORMATS.map((fmt) => (
                      <label
                        key={fmt}
                        className={`flex items-start gap-2.5 px-3.5 py-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                          values.classFormat === fmt
                            ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                            : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="classFormat"
                          value={fmt}
                          checked={values.classFormat === fmt}
                          onChange={() => {
                            setValues((prev) => ({ ...prev, classFormat: fmt }));
                            clearFieldError('classFormat');
                            clearFieldError('onlinePlatforms');
                          }}
                          className="accent-[#0B4F5C] w-4 h-4 mt-0.5 shrink-0"
                        />
                        <span>{fmt}</span>
                      </label>
                    ))}
                  </div>
                  {errors.classFormat && (
                    <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.classFormat}</span>
                    </p>
                  )}
                </fieldset>

                {showOnlinePlatforms && (
                  <fieldset className="mt-5">
                    <legend className="text-sm font-medium text-[#142022]">
                      Online Learning Platforms{' '}
                      {requiresOnlinePlatform(values.classFormat) && (
                        <span className="text-[#B42318]">*</span>
                      )}
                    </legend>
                    <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {ONLINE_PLATFORMS.map((platform) => {
                        const checked = values.onlinePlatforms.includes(platform);
                        return (
                          <label
                            key={platform}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                                : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleArrayValue('onlinePlatforms', platform)}
                              className="accent-[#0B4F5C] w-4 h-4"
                            />
                            <span>{platform}</span>
                          </label>
                        );
                      })}
                    </div>
                    {errors.onlinePlatforms && (
                      <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.onlinePlatforms}</span>
                      </p>
                    )}
                  </fieldset>
                )}
              </div>

              {/* SECTION 5: LIVE VIDEO INTERACTION */}
              <div id="section-5" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">05. Live Video Interaction</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#142022]">
                  Device and internet readiness
                </h3>
                <p className="mt-2 text-sm text-[#465355] leading-relaxed">
                  Our online classes provide real-time face-to-face interaction so you can see
                  and communicate with the teacher live, ask questions during lessons, practise
                  speaking Swahili, improve pronunciation, and receive immediate feedback.
                </p>

                <fieldset className="mt-4">
                  <legend className="text-sm font-medium text-[#142022]">
                    Do you have a smartphone, tablet, or computer with internet access?{' '}
                    <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-3">
                    {['Yes', 'No'].map((choice) => (
                      <label
                        key={choice}
                        className={`flex items-center gap-2.5 px-5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors min-w-[120px] ${
                          values.hasDeviceAndInternet === choice
                            ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                            : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="hasDeviceAndInternet"
                          value={choice}
                          checked={values.hasDeviceAndInternet === choice}
                          onChange={() => {
                            setValues((prev) => ({ ...prev, hasDeviceAndInternet: choice }));
                            clearFieldError('hasDeviceAndInternet');
                          }}
                          className="accent-[#0B4F5C] w-4 h-4"
                        />
                        <span>{choice}</span>
                      </label>
                    ))}
                  </div>
                  {errors.hasDeviceAndInternet && (
                    <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.hasDeviceAndInternet}</span>
                    </p>
                  )}
                </fieldset>
              </div>

              {/* SECTION 6: VOICE NOTE LEARNING SYSTEM */}
              <div id="section-6" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">
                  06. Voice Note Learning System
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#142022]">
                  WhatsApp voice-note practice
                </h3>
                <p className="mt-2 text-sm text-[#465355] leading-relaxed">
                  We also offer voice-note practice through WhatsApp. Students can send voice
                  recordings to practise speaking Swahili. The teacher will listen and provide
                  feedback to help improve pronunciation, vocabulary, and sentence construction.
                </p>

                <fieldset className="mt-4">
                  <legend className="text-sm font-medium text-[#142022]">
                    Would you like to participate in voice-note practice?{' '}
                    <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-3">
                    {['Yes', 'No'].map((choice) => (
                      <label
                        key={choice}
                        className={`flex items-center gap-2.5 px-5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors min-w-[120px] ${
                          values.wantsVoiceNotePractice === choice
                            ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                            : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="wantsVoiceNotePractice"
                          value={choice}
                          checked={values.wantsVoiceNotePractice === choice}
                          onChange={() => {
                            setValues((prev) => ({ ...prev, wantsVoiceNotePractice: choice }));
                            clearFieldError('wantsVoiceNotePractice');
                          }}
                          className="accent-[#0B4F5C] w-4 h-4"
                        />
                        <span>{choice}</span>
                      </label>
                    ))}
                  </div>
                  {errors.wantsVoiceNotePractice && (
                    <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.wantsVoiceNotePractice}</span>
                    </p>
                  )}
                </fieldset>
              </div>

              {/* SECTION 7: COURSE PACKAGES AND PRICES */}
              <div id="section-7" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">
                  07. Course Packages and Prices
                </p>
                <fieldset className="mt-2">
                  <legend className="font-display text-xl font-semibold text-[#142022]">
                    Which package would you like to choose?{' '}
                    <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-4 space-y-2.5">
                    {PACKAGE_CHOICES.map((pkgChoice) => {
                      const matched = COURSE_PACKAGES.find((p) => p.choiceValue === pkgChoice);
                      return (
                        <label
                          key={pkgChoice}
                          className={`flex items-center justify-between gap-4 px-4 py-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                            values.selectedPackage === pkgChoice
                              ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                              : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="selectedPackage"
                              value={pkgChoice}
                              checked={values.selectedPackage === pkgChoice}
                              onChange={() => {
                                setValues((prev) => ({ ...prev, selectedPackage: pkgChoice }));
                                clearFieldError('selectedPackage');
                                onPackageSynced?.(pkgChoice);
                              }}
                              className="accent-[#0B4F5C] w-4 h-4"
                            />
                            <span>{pkgChoice}</span>
                          </span>
                          {matched && (
                            <span className="font-mono text-xs text-[#465355] tabular-nums shrink-0">
                              {matched.usdPrice} · {matched.tzsPrice}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                  {errors.selectedPackage && (
                    <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.selectedPackage}</span>
                    </p>
                  )}
                </fieldset>
              </div>

              {/* SECTION 8: CLASS SCHEDULE */}
              <div id="section-8" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">08. Class Schedule</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#142022]">
                  When would you like to study?
                </h3>

                <fieldset className="mt-4">
                  <legend className="text-sm font-medium text-[#142022]">
                    Which days are convenient for you? <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {DAYS_OF_WEEK.map((day) => {
                      const checked = values.convenientDays.includes(day);
                      return (
                        <label
                          key={day}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm cursor-pointer transition-colors ${
                            checked
                              ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                              : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleArrayValue('convenientDays', day)}
                            className="accent-[#0B4F5C] w-4 h-4"
                          />
                          <span>{day}</span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.convenientDays && (
                    <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.convenientDays}</span>
                    </p>
                  )}
                </fieldset>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="preferredTime"
                      className="block text-sm font-medium text-[#142022]"
                    >
                      What time would you prefer to attend lessons?{' '}
                      <span className="text-[#B42318]">*</span>
                    </label>
                    <input
                      id="preferredTime"
                      type="text"
                      value={values.preferredTime}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, preferredTime: e.target.value }));
                        clearFieldError('preferredTime');
                      }}
                      placeholder="e.g. 18:00 EAT or 10:00 AM EST"
                      aria-invalid={Boolean(errors.preferredTime)}
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C]"
                    />
                    {errors.preferredTime && (
                      <p className="mt-1.5 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.preferredTime}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="weeklyFrequency"
                      className="block text-sm font-medium text-[#142022]"
                    >
                      How many times per week would you like to study?{' '}
                      <span className="text-[#B42318]">*</span>
                    </label>
                    <select
                      id="weeklyFrequency"
                      value={values.weeklyFrequency}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, weeklyFrequency: e.target.value }));
                        clearFieldError('weeklyFrequency');
                      }}
                      aria-invalid={Boolean(errors.weeklyFrequency)}
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C]"
                    >
                      <option value="">Select study frequency</option>
                      {WEEKLY_FREQUENCY_OPTIONS.map((freq) => (
                        <option key={freq} value={freq}>
                          {freq}
                        </option>
                      ))}
                    </select>
                    {errors.weeklyFrequency && (
                      <p className="mt-1.5 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.weeklyFrequency}</span>
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="preferredStartDate"
                      className="block text-sm font-medium text-[#142022]"
                    >
                      When would you like to start? <span className="text-[#B42318]">*</span>
                    </label>
                    <input
                      id="preferredStartDate"
                      type="text"
                      value={values.preferredStartDate}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, preferredStartDate: e.target.value }));
                        clearFieldError('preferredStartDate');
                      }}
                      placeholder="e.g. This week, Next Monday, or 2027-01-15"
                      aria-invalid={Boolean(errors.preferredStartDate)}
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C]"
                    />
                    {errors.preferredStartDate && (
                      <p className="mt-1.5 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.preferredStartDate}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 9: PAYMENT METHODS */}
              <div id="section-9" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">09. Payment Methods</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#142022]">
                  Payment preferences
                </h3>

                <fieldset className="mt-4">
                  <legend className="text-sm font-medium text-[#142022]">
                    How would you prefer to make your payment?{' '}
                    <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {PAYMENT_METHODS.map((method) => (
                      <label
                        key={method}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                          values.paymentMethod === method
                            ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                            : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method}
                          checked={values.paymentMethod === method}
                          onChange={() => {
                            setValues((prev) => ({
                              ...prev,
                              paymentMethod: method,
                              preferredBank: method === 'Bank Transfer' ? prev.preferredBank : '',
                            }));
                            clearFieldError('paymentMethod');
                            clearFieldError('preferredBank');
                          }}
                          className="accent-[#0B4F5C] w-4 h-4"
                        />
                        <span>{method}</span>
                      </label>
                    ))}
                  </div>
                  {errors.paymentMethod && (
                    <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.paymentMethod}</span>
                    </p>
                  )}
                </fieldset>

                {showBankTransferOptions && (
                  <fieldset className="mt-5">
                    <legend className="text-sm font-medium text-[#142022]">
                      If you choose bank transfer, which bank do you prefer?{' '}
                      {requiresBankSelection(values.paymentMethod) && (
                        <span className="text-[#B42318]">*</span>
                      )}
                    </legend>
                    <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {BANK_OPTIONS.map((bank) => (
                        <label
                          key={bank}
                          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                            values.preferredBank === bank
                              ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                              : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="preferredBank"
                            value={bank}
                            checked={values.preferredBank === bank}
                            onChange={() => {
                              setValues((prev) => ({ ...prev, preferredBank: bank }));
                              clearFieldError('preferredBank');
                            }}
                            className="accent-[#0B4F5C] w-4 h-4"
                          />
                          <span>{bank}</span>
                        </label>
                      ))}
                    </div>
                    {errors.preferredBank && (
                      <p className="mt-2 text-xs font-medium text-[#B42318] flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.preferredBank}</span>
                      </p>
                    )}

                    {values.preferredBank === OFFICIAL_NMB_BANK_ACCOUNT.bankName && (
                      <div
                        data-testid="nmb-bank-details-box"
                        className="mt-4 p-4 rounded-xl border border-[#A5F3FC] bg-[#ECFEFF] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <Landmark
                            className="w-5 h-5 text-[#0369A1] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="text-xs sm:text-sm text-[#0A4A63]">
                            <p className="font-semibold">
                              Official {OFFICIAL_NMB_BANK_ACCOUNT.bankName} Account Details
                            </p>
                            <p className="mt-0.5">
                              Account Name:{' '}
                              <strong>{OFFICIAL_NMB_BANK_ACCOUNT.accountName}</strong>
                            </p>
                            <p className="mt-0.5">
                              Account Number:{' '}
                              <strong className="font-mono tracking-wide select-all">
                                {OFFICIAL_NMB_BANK_ACCOUNT.accountNumber}
                              </strong>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopyBankNumber()}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#B8DCE6] bg-white hover:bg-[#F4FAFB] text-xs font-semibold text-[#0369A1] cursor-pointer shrink-0"
                        >
                          {copiedBankNumber ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copy Account</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </fieldset>
                )}

                <fieldset className="mt-5">
                  <legend className="text-sm font-medium text-[#142022]">
                    Where would you like to receive payment instructions?{' '}
                    <span className="text-[#B42318]">*</span>
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-3">
                    {PAYMENT_INSTRUCTION_CHANNELS.map((channel) => (
                      <label
                        key={channel}
                        className={`flex items-center gap-2.5 px-5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors min-w-[140px] ${
                          values.paymentInstructionChannel === channel
                            ? 'border-[#0B4F5C] bg-[#0B4F5C]/5 text-[#142022] font-medium'
                            : 'border-[#D4D9D2] bg-white text-[#354244] hover:bg-[#F6F7F5]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentInstructionChannel"
                          value={channel}
                          checked={values.paymentInstructionChannel === channel}
                          onChange={() => {
                            setValues((prev) => ({
                              ...prev,
                              paymentInstructionChannel: channel,
                            }));
                            clearFieldError('paymentInstructionChannel');
                          }}
                          className="accent-[#0B4F5C] w-4 h-4"
                        />
                        <span>{channel}</span>
                      </label>
                    ))}
                  </div>
                  {errors.paymentInstructionChannel && (
                    <p className="mt-2 text-xs font-medium text-[#B42318]">
                      {errors.paymentInstructionChannel}
                    </p>
                  )}
                </fieldset>

                <div className="mt-5 flex items-start gap-3 p-4 rounded-xl border border-[#D4D9D2] bg-[#F6F7F5]">
                  <ShieldCheck
                    className="w-5 h-5 text-[#0B4F5C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-xs sm:text-sm text-[#354244] leading-relaxed">
                    Official {OFFICIAL_NMB_BANK_ACCOUNT.bankName} transfer details — Account Name:{' '}
                    <strong>{OFFICIAL_NMB_BANK_ACCOUNT.accountName}</strong>, Account Number:{' '}
                    <strong className="font-mono">{OFFICIAL_NMB_BANK_ACCOUNT.accountNumber}</strong>
                    . Other payment instructions are sent privately after booking confirmation.
                    Never share your banking PIN or password.
                  </p>
                </div>
              </div>

              {/* SECTION 10: ADDITIONAL INFORMATION */}
              <div id="section-10" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">
                  10. Additional Information
                </p>
                <label
                  htmlFor="additionalInfo"
                  className="mt-1 block font-display text-xl font-semibold text-[#142022]"
                >
                  Anything else you would like us to know?
                </label>
                <textarea
                  id="additionalInfo"
                  rows={4}
                  value={values.additionalInfo}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, additionalInfo: e.target.value }))
                  }
                  placeholder="Share specific Swahili topics, upcoming travel dates in Zanzibar, or any questions..."
                  className="mt-3 w-full px-3.5 py-3 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C]"
                />
              </div>

              {/* SECTION 11: FINAL CONFIRMATION */}
              <div id="section-11" className="scroll-mt-24 pt-8 border-t border-[#E2E5E0]">
                <p className="text-xs font-medium text-[#0B4F5C]">11. Final Confirmation</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#142022]">
                  Confirm your registration details
                </h3>

                <div className="mt-4 space-y-3">
                  <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#D4D9D2] bg-[#F6F7F5] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={values.confirmInfoCorrect}
                      onChange={(e) => {
                        setValues((prev) => ({
                          ...prev,
                          confirmInfoCorrect: e.target.checked,
                        }));
                        clearFieldError('finalConfirmations');
                      }}
                      className="accent-[#0B4F5C] w-4 h-4 mt-0.5 shrink-0"
                    />
                    <span className="text-sm text-[#142022]">
                      {FINAL_CONFIRMATION_STATEMENTS[0]}
                    </span>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#D4D9D2] bg-[#F6F7F5] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={values.confirmUnderstandPackages}
                      onChange={(e) => {
                        setValues((prev) => ({
                          ...prev,
                          confirmUnderstandPackages: e.target.checked,
                        }));
                        clearFieldError('finalConfirmations');
                      }}
                      className="accent-[#0B4F5C] w-4 h-4 mt-0.5 shrink-0"
                    />
                    <span className="text-sm text-[#142022]">
                      {FINAL_CONFIRMATION_STATEMENTS[1]}
                    </span>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#D4D9D2] bg-[#F6F7F5] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={values.confirmAgreeContact}
                      onChange={(e) => {
                        setValues((prev) => ({
                          ...prev,
                          confirmAgreeContact: e.target.checked,
                        }));
                        clearFieldError('finalConfirmations');
                      }}
                      className="accent-[#0B4F5C] w-4 h-4 mt-0.5 shrink-0"
                    />
                    <span className="text-sm text-[#142022]">
                      {FINAL_CONFIRMATION_STATEMENTS[2]}
                    </span>
                  </label>
                </div>

                {errors.finalConfirmations && (
                  <p className="mt-2.5 text-xs font-medium text-[#B42318] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.finalConfirmations}</span>
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    className="px-7 py-3.5 text-sm font-semibold text-white bg-[#0B4F5C] hover:bg-[#083D47] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px] focus-visible:outline-2 focus-visible:outline-[#0B4F5C] focus-visible:outline-offset-2"
                  >
                    Submit Registration
                  </button>
                  {linkedFormResponderUri && (
                    <a
                      href={linkedFormResponderUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#0B4F5C] hover:underline"
                    >
                      <span>Or open linked Google Form</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </form>

            {/* Right Sticky Summary Sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
              <div className="border border-[#E2E5E0] bg-[#F6F7F5] rounded-xl p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#142022]">
                    Registration Snapshot
                  </h3>
                  <span className="font-mono text-xs text-[#0B4F5C] tabular-nums">
                    {completedSectionCount}/11
                  </span>
                </div>

                <dl className="mt-4 space-y-3 text-sm border-t border-[#E2E5E0] pt-4">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#596668]">Level</dt>
                    <dd className="font-medium text-[#142022] text-right">
                      {values.swahiliLevel || 'Not selected'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#596668]">Format</dt>
                    <dd className="font-medium text-[#142022] text-right">
                      {values.classFormat || 'Not selected'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#596668]">Package</dt>
                    <dd className="font-medium text-[#0B4F5C] text-right">
                      {values.selectedPackage || 'Not selected'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#596668]">Voice Notes</dt>
                    <dd className="font-medium text-[#142022] text-right">
                      {values.wantsVoiceNotePractice || 'Not selected'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#596668]">Payment</dt>
                    <dd className="font-medium text-[#142022] text-right">
                      {values.paymentMethod || 'Not selected'}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 pt-4 border-t border-[#E2E5E0]">
                  <p className="text-xs font-medium text-[#465355] mb-2">Jump to section</p>
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    {[
                      ['section-1', '01. Personal Info'],
                      ['section-2', '02. Swahili Level'],
                      ['section-3', '03. Learning Goals'],
                      ['section-4', '04. Class Format'],
                      ['section-5', '05. Live Video'],
                      ['section-6', '06. Voice Notes'],
                      ['section-7', '07. Packages'],
                      ['section-8', '08. Schedule'],
                      ['section-9', '09. Payment'],
                      ['section-11', '11. Confirm'],
                    ].map(([id, label]) => (
                      <a
                        key={id}
                        href={`#${id}`}
                        className="px-2 py-1.5 rounded text-[#354244] hover:bg-white hover:text-[#0B4F5C] transition-colors truncate"
                      >
                        {label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Persisted Student Submissions List (shown only when user has submitted registrations) */}
        {savedRegistrations.length > 0 && (
          <div
            data-testid="saved-registrations-section"
            className="mt-14 pt-10 border-t border-[#E2E5E0]"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#142022]">
                  Recent Submissions on This Device
                </h3>
                <p className="mt-1 text-xs text-[#596668]">
                  Saved locally for your reference ({savedRegistrations.length} total).
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedRegistrations.map((reg) => (
                <div
                  key={reg.id}
                  className="border border-[#E2E5E0] bg-[#F6F7F5] rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#142022] truncate">
                      {reg.fullName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#465355] truncate">
                      {reg.selectedPackage} · {reg.classFormat} · {reg.preferredContactMethod}
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#596668] tabular-nums">
                      {new Date(reg.submittedAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSavedRegistration(reg.id)}
                    aria-label={`Delete registration for ${reg.fullName}`}
                    className="p-2 text-[#596668] hover:text-[#B42318] hover:bg-white rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
