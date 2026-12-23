export interface CountryDialOption {
  iso: string;
  name: string;
  dialCode: string;
  minDigits: number;
  maxDigits: number;
  example: string;
}

export const COUNTRY_DIAL_CODES: CountryDialOption[] = [
  { iso: 'TZ', name: 'Tanzania / Zanzibar', dialCode: '+255', minDigits: 9, maxDigits: 9, example: '712345678' },
  { iso: 'KE', name: 'Kenya', dialCode: '+254', minDigits: 9, maxDigits: 9, example: '712345678' },
  { iso: 'UG', name: 'Uganda', dialCode: '+256', minDigits: 9, maxDigits: 9, example: '712345678' },
  { iso: 'RW', name: 'Rwanda', dialCode: '+250', minDigits: 9, maxDigits: 9, example: '788123456' },
  { iso: 'BI', name: 'Burundi', dialCode: '+257', minDigits: 8, maxDigits: 8, example: '79123456' },
  { iso: 'CD', name: 'DR Congo', dialCode: '+243', minDigits: 9, maxDigits: 9, example: '812345678' },
  { iso: 'ZA', name: 'South Africa', dialCode: '+27', minDigits: 9, maxDigits: 9, example: '821234567' },
  { iso: 'NG', name: 'Nigeria', dialCode: '+234', minDigits: 10, maxDigits: 10, example: '8012345678' },
  { iso: 'EG', name: 'Egypt', dialCode: '+20', minDigits: 10, maxDigits: 10, example: '1012345678' },
  { iso: 'MA', name: 'Morocco', dialCode: '+212', minDigits: 9, maxDigits: 9, example: '612345678' },
  { iso: 'GB', name: 'United Kingdom', dialCode: '+44', minDigits: 10, maxDigits: 10, example: '7700900123' },
  { iso: 'US', name: 'United States', dialCode: '+1', minDigits: 10, maxDigits: 10, example: '4155550199' },
  { iso: 'CA', name: 'Canada', dialCode: '+1', minDigits: 10, maxDigits: 10, example: '4165550199' },
  { iso: 'DE', name: 'Germany', dialCode: '+49', minDigits: 10, maxDigits: 11, example: '15123456789' },
  { iso: 'FR', name: 'France', dialCode: '+33', minDigits: 9, maxDigits: 9, example: '612345678' },
  { iso: 'IT', name: 'Italy', dialCode: '+39', minDigits: 9, maxDigits: 10, example: '3123456789' },
  { iso: 'ES', name: 'Spain', dialCode: '+34', minDigits: 9, maxDigits: 9, example: '612345678' },
  { iso: 'NL', name: 'Netherlands', dialCode: '+31', minDigits: 9, maxDigits: 9, example: '612345678' },
  { iso: 'SE', name: 'Sweden', dialCode: '+46', minDigits: 9, maxDigits: 9, example: '701234567' },
  { iso: 'NO', name: 'Norway', dialCode: '+47', minDigits: 8, maxDigits: 8, example: '41234567' },
  { iso: 'CH', name: 'Switzerland', dialCode: '+41', minDigits: 9, maxDigits: 9, example: '781234567' },
  { iso: 'AE', name: 'United Arab Emirates', dialCode: '+971', minDigits: 9, maxDigits: 9, example: '501234567' },
  { iso: 'SA', name: 'Saudi Arabia', dialCode: '+966', minDigits: 9, maxDigits: 9, example: '501234567' },
  { iso: 'OM', name: 'Oman', dialCode: '+968', minDigits: 8, maxDigits: 8, example: '91234567' },
  { iso: 'IN', name: 'India', dialCode: '+91', minDigits: 10, maxDigits: 10, example: '9876543210' },
  { iso: 'CN', name: 'China', dialCode: '+86', minDigits: 11, maxDigits: 11, example: '13812345678' },
  { iso: 'JP', name: 'Japan', dialCode: '+81', minDigits: 10, maxDigits: 10, example: '9012345678' },
  { iso: 'AU', name: 'Australia', dialCode: '+61', minDigits: 9, maxDigits: 9, example: '412345678' },
  { iso: 'BR', name: 'Brazil', dialCode: '+55', minDigits: 10, maxDigits: 11, example: '11987654321' },
];

export function findCountryOption(isoOrName?: string): CountryDialOption {
  if (!isoOrName) return COUNTRY_DIAL_CODES[0];
  const key = isoOrName.trim().toLowerCase();
  return (
    COUNTRY_DIAL_CODES.find((c) => c.iso.toLowerCase() === key) ||
    COUNTRY_DIAL_CODES.find((c) => c.name.toLowerCase() === key) ||
    COUNTRY_DIAL_CODES.find((c) => key.includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(key)) ||
    COUNTRY_DIAL_CODES[0]
  );
}

export function normalizeNationalDigits(raw: string): string {
  return raw.replace(/\D/g, '').replace(/^0+/, '');
}

export interface PhoneValidationResult {
  valid: boolean;
  error?: string;
  dialCode: string;
  nationalDigits: string;
  e164: string;
}

export function validateCountryPhoneNumber(
  countryIso: string,
  rawNationalNumber: string
): PhoneValidationResult {
  const country = findCountryOption(countryIso);
  const digits = normalizeNationalDigits(rawNationalNumber);

  if (!digits) {
    return {
      valid: false,
      error: `Enter your ${country.name} phone number (e.g. ${country.example}).`,
      dialCode: country.dialCode,
      nationalDigits: '',
      e164: '',
    };
  }

  if (digits.length < country.minDigits || digits.length > country.maxDigits) {
    const lengthDesc =
      country.minDigits === country.maxDigits
        ? `${country.minDigits} digits`
        : `${country.minDigits}-${country.maxDigits} digits`;
    return {
      valid: false,
      error: `${country.name} (${country.dialCode}) numbers require ${lengthDesc} without the leading 0 (e.g. ${country.example}).`,
      dialCode: country.dialCode,
      nationalDigits: digits,
      e164: '',
    };
  }

  return {
    valid: true,
    dialCode: country.dialCode,
    nationalDigits: digits,
    e164: `${country.dialCode}${digits}`,
  };
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateJoiningCode(seed?: string, year = new Date().getFullYear()): string {
  let hash = 0;
  const source = seed ? seed.trim() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  for (let i = 0; i < source.length; i++) {
    hash = (hash * 31 + source.charCodeAt(i)) >>> 0;
  }

  let token = '';
  let value = hash || 0x5f3759df;
  for (let i = 0; i < 6; i++) {
    value = (value * 1664525 + 1013904223) >>> 0;
    token += CODE_ALPHABET[value % CODE_ALPHABET.length];
  }
  return `ASAA-${year}-${token}`;
}

export type GraduationStatus = 'ENROLLED' | 'CANDIDATE' | 'GRADUATED';

export function getGraduationStatus(
  overallPercentage: number,
  certificateEarned: boolean
): GraduationStatus {
  if (certificateEarned || overallPercentage >= 80) return 'GRADUATED';
  if (overallPercentage >= 40) return 'CANDIDATE';
  return 'ENROLLED';
}

export interface GraduationQrInput {
  baseUrl?: string;
  joiningCode: string;
  displayName: string;
  country: string;
  learningTrack: string;
  level: string;
  overallPercentage: number;
  status: GraduationStatus;
  issuedYear: number;
}

/**
 * Encodes strictly non-PII public verification metadata into the QR code.
 * Never embeds private phone numbers or email addresses.
 */
export function buildGraduationQrPayload(input: GraduationQrInput): string {
  const safeBase =
    input.baseUrl && input.baseUrl.startsWith('http')
      ? input.baseUrl.replace(/\/+$/, '')
      : 'https://learnswahiliwithasaa.com';

  const params = new URLSearchParams({
    verify: input.joiningCode,
    name: input.displayName.trim().slice(0, 60),
    country: input.country.trim().slice(0, 50),
    track: input.learningTrack,
    level: input.level,
    progress: String(Math.max(0, Math.min(100, Math.round(input.overallPercentage)))),
    status: input.status,
    year: String(input.issuedYear),
  });

  return `${safeBase}/?${params.toString()}`;
}

export function maskPhoneNumberForDisplay(e164: string): string {
  if (!e164 || e164.length < 6) return e164;
  return `${e164.slice(0, 6)} ••• ${e164.slice(-3)}`;
}

export interface ParsedVerificationParams {
  joiningCode: string;
  name: string;
  country: string;
  track: string;
  level: string;
  progress: number;
  status: string;
  year: string;
}

export function parseVerificationFromSearch(search: string): ParsedVerificationParams | null {
  try {
    const params = new URLSearchParams(search);
    const joiningCode = params.get('verify');
    if (!joiningCode || !/^ASAA-\d{4}-[A-Z0-9]{4,10}$/.test(joiningCode)) return null;
    return {
      joiningCode,
      name: (params.get('name') || 'Verified Learner').slice(0, 80),
      country: (params.get('country') || 'International').slice(0, 80),
      track: (params.get('track') || 'Swahili & English').slice(0, 40),
      level: (params.get('level') || 'Beginner').slice(0, 40),
      progress: Math.max(0, Math.min(100, Number(params.get('progress') || 0) || 0)),
      status: (params.get('status') || 'ENROLLED').slice(0, 20),
      year: (params.get('year') || String(new Date().getFullYear())).slice(0, 4),
    };
  } catch {
    return null;
  }
}
