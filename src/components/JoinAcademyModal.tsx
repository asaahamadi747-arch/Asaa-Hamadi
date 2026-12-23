import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';
import { LearningTrack, StudentLevel } from '../services/firebaseDb';
import { compressImageFileToDataUrl } from '../utils/mediaHelpers';
import {
  COUNTRY_DIAL_CODES,
  findCountryOption,
  generateJoiningCode,
  validateCountryPhoneNumber,
} from '../utils/studentIdentity';
import { GraduationIdCard } from './GraduationIdCard';

export interface JoinAcademySubmission {
  displayName: string;
  countryIso: string;
  countryName: string;
  phoneCountryCode: string;
  phoneNumber: string; // canonical E.164 e.g. +255712345678
  photoDataUrl: string;
  learningTrack: LearningTrack;
  level: StudentLevel;
  joiningCode: string;
  joinedAtIso: string;
}

interface JoinAcademyModalProps {
  open: boolean;
  initialName: string;
  initialCountryIso?: string;
  initialPhone?: string;
  initialPhoto?: string;
  initialTrack: LearningTrack;
  initialLevel: StudentLevel;
  existingJoiningCode?: string;
  overallPercentage: number;
  certificateEarned: boolean;
  seedUid?: string;
  onClose: () => void;
  onCompleteJoin: (payload: JoinAcademySubmission) => Promise<void>;
}

export function JoinAcademyModal({
  open,
  initialName,
  initialCountryIso,
  initialPhone,
  initialPhoto,
  initialTrack,
  initialLevel,
  existingJoiningCode,
  overallPercentage,
  certificateEarned,
  seedUid,
  onClose,
  onCompleteJoin,
}: JoinAcademyModalProps) {
  const initialCountry = findCountryOption(initialCountryIso || 'TZ');
  const [displayName, setDisplayName] = useState(
    initialName === 'New Learner' ? '' : initialName
  );
  const [countryIso, setCountryIso] = useState(initialCountry.iso);
  const [nationalPhone, setNationalPhone] = useState(() => {
    if (!initialPhone) return '';
    return initialPhone.startsWith(initialCountry.dialCode)
      ? initialPhone.slice(initialCountry.dialCode.length)
      : initialPhone.replace(/^\+\d+/, '');
  });
  const [photoDataUrl, setPhotoDataUrl] = useState(initialPhoto || '');
  const [learningTrack, setLearningTrack] = useState<LearningTrack>(initialTrack);
  const [level, setLevel] = useState<StudentLevel>(initialLevel);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [issuedResult, setIssuedResult] = useState<JoinAcademySubmission | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!open) return null;

  const selectedCountry = findCountryOption(countryIso);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 360, 140_000);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load profile photo.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanedName = displayName.trim();
    if (cleanedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    if (!photoDataUrl) {
      setErrorMsg('Please upload your profile picture so it appears on your Graduation ID Card.');
      return;
    }

    const phoneCheck = validateCountryPhoneNumber(countryIso, nationalPhone);
    if (!phoneCheck.valid) {
      setErrorMsg(phoneCheck.error || 'Please enter a valid phone number for your country.');
      return;
    }

    const joiningCode =
      existingJoiningCode && /^ASAA-\d{4}-/.test(existingJoiningCode)
        ? existingJoiningCode
        : generateJoiningCode(seedUid || `${cleanedName}-${phoneCheck.e164}-${Date.now()}`);

    const submission: JoinAcademySubmission = {
      displayName: cleanedName.slice(0, 80),
      countryIso: selectedCountry.iso,
      countryName: selectedCountry.name,
      phoneCountryCode: phoneCheck.dialCode,
      phoneNumber: phoneCheck.e164,
      photoDataUrl,
      learningTrack,
      level,
      joiningCode,
      joinedAtIso: new Date().toISOString(),
    };

    setSubmitting(true);
    try {
      await onCompleteJoin(submission);
      setIssuedResult(submission);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not complete registration.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!issuedResult) return;
    try {
      await navigator.clipboard.writeText(issuedResult.joiningCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // clipboard fallback
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Join Learn Swahili With Asaa and get your Student ID Card"
      className="fixed inset-0 z-50 bg-[#071D26]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#B8DCE6] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top bar */}
        <div className="bg-gradient-to-r from-[#073B50] to-[#0369A1] text-white px-6 py-4 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5EEAD4]">
              {issuedResult ? 'Enrollment Complete' : 'New Student Enrollment'}
            </p>
            <h2 className="font-display text-xl font-semibold">
              {issuedResult
                ? 'Your Joining Code & Graduation ID Card'
                : 'Join & Create Your Student ID Card'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setIssuedResult(null);
              onClose();
            }}
            aria-label="Close enrollment dialog"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {!issuedResult ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-sm text-[#3A545D]">
                Upload your profile photo and verify your phone number for your country to receive
                your official <strong>Joining Code</strong> and scannable{' '}
                <strong>Graduation ID Card with QR Code</strong>.
              </p>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] text-sm text-[#991B1B] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Profile Photo Upload */}
              <div className="p-4 rounded-xl bg-[#F4FAFB] border border-[#D4E8EC] flex flex-col sm:flex-row items-center gap-4">
                <div className="w-20 h-20 rounded-full border-2 border-[#0369A1] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="w-7 h-7 text-[#0369A1]" aria-hidden="true" />
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <p className="text-sm font-semibold text-[#0F242B]">
                    Profile Picture <span className="text-[#B91C1C]">*</span>
                  </p>
                  <p className="text-xs text-[#4D6973] mt-0.5">
                    Required for your personal learner profile and Graduation ID Card.
                  </p>
                  <label className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{photoDataUrl ? 'Change Profile Photo' : 'Upload Profile Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      data-testid="join-photo-input"
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label htmlFor="join-name" className="block text-xs font-semibold text-[#3A545D]">
                  Full Name <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="join-name"
                  type="text"
                  required
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Amina Hassan"
                  className="mt-1 w-full px-3.5 py-2 text-sm border border-[#B8DCE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                />
              </div>

              {/* Country + Country-specific Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="join-country"
                    className="block text-xs font-semibold text-[#3A545D]"
                  >
                    Country <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    id="join-country"
                    value={countryIso}
                    onChange={(e) => {
                      setCountryIso(e.target.value);
                      setErrorMsg(null);
                    }}
                    className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                  >
                    {COUNTRY_DIAL_CODES.map((c) => (
                      <option key={c.iso} value={c.iso}>
                        {c.name} ({c.dialCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-7">
                  <label
                    htmlFor="join-phone"
                    className="block text-xs font-semibold text-[#3A545D]"
                  >
                    Phone Number ({selectedCountry.name}) <span className="text-[#B91C1C]">*</span>
                  </label>
                  <div className="mt-1 flex rounded-lg border border-[#B8DCE6] overflow-hidden focus-within:ring-2 focus-within:ring-[#0891B2]">
                    <span className="px-3 py-2 bg-[#F4FAFB] border-r border-[#D4E8EC] text-sm font-mono font-semibold text-[#0369A1] flex items-center gap-1 shrink-0">
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{selectedCountry.dialCode}</span>
                    </span>
                    <input
                      id="join-phone"
                      type="tel"
                      required
                      value={nationalPhone}
                      onChange={(e) => {
                        setNationalPhone(e.target.value);
                        setErrorMsg(null);
                      }}
                      placeholder={selectedCountry.example}
                      className="flex-1 px-3 py-2 text-sm focus:outline-none min-w-0 font-mono"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-[#4D6973]">
                    Enter{' '}
                    {selectedCountry.minDigits === selectedCountry.maxDigits
                      ? `${selectedCountry.minDigits}`
                      : `${selectedCountry.minDigits}-${selectedCountry.maxDigits}`}{' '}
                    digits for {selectedCountry.name} (without leading 0). Kept strictly private.
                  </p>
                </div>
              </div>

              {/* Track & Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="join-track"
                    className="block text-xs font-semibold text-[#3A545D]"
                  >
                    Learning Program
                  </label>
                  <select
                    id="join-track"
                    value={learningTrack}
                    onChange={(e) => setLearningTrack(e.target.value as LearningTrack)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
                  >
                    <option value="Swahili">Swahili</option>
                    <option value="English">English</option>
                    <option value="Both">Swahili &amp; English</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="join-level"
                    className="block text-xs font-semibold text-[#3A545D]"
                  >
                    Current Level
                  </label>
                  <select
                    id="join-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as StudentLevel)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
                  >
                    <option value="Complete Beginner">Complete Beginner</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6F2F4]">
                <p className="text-[11px] text-[#4D6973] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                  <span>Your phone number is private and never placed on the QR code.</span>
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? 'Generating ID…' : 'Join & Get ID Card'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#F0FDFA] border border-[#0D9488] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#0F766E]">
                      Welcome, {issuedResult.displayName}! Your Joining Code is ready.
                    </p>
                    <p className="text-xs text-[#3A545D] mt-0.5">
                      Save your code below and download your Graduation ID Card with QR Code.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    data-testid="issued-joining-code"
                    className="font-mono text-sm font-bold text-[#0369A1] bg-white border border-[#B8DCE6] px-3 py-1.5 rounded-lg"
                  >
                    {issuedResult.joiningCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] rounded-lg cursor-pointer"
                  >
                    {copiedCode ? (
                      <Check className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <GraduationIdCard
                displayName={issuedResult.displayName}
                country={issuedResult.countryName}
                photoDataUrl={issuedResult.photoDataUrl}
                joiningCode={issuedResult.joiningCode}
                learningTrack={issuedResult.learningTrack}
                level={issuedResult.level}
                overallPercentage={overallPercentage}
                certificateEarned={certificateEarned}
                compact
              />

              <div className="flex justify-end pt-2 border-t border-[#E6F2F4]">
                <button
                  type="button"
                  onClick={() => {
                    setIssuedResult(null);
                    onClose();
                  }}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                >
                  Go to My Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
