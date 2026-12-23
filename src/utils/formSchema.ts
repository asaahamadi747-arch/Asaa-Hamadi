export interface CoursePackage {
  id: string;
  name: string;
  choiceValue: string;
  usdPrice: string;
  tzsPrice: string;
  durationLabel: string;
  summary: string;
  featured?: boolean;
}

export const COURSE_PACKAGES: CoursePackage[] = [
  {
    id: 'pkg-1h',
    name: '1-Hour Package',
    choiceValue: '1-Hour Package',
    usdPrice: '$15',
    tzsPrice: 'TZS 38,000',
    durationLabel: '60 minutes · 1 lesson',
    summary: 'Ideal for a focused conversation session, pronunciation check, or flexible single-lesson booking.',
  },
  {
    id: 'pkg-5h',
    name: '5-Hour Package',
    choiceValue: '5-Hour Package',
    usdPrice: '$70',
    tzsPrice: 'TZS 175,000',
    durationLabel: '5 hours · Save $5',
    summary: 'Balanced weekly momentum for building core grammar, travel dialogues, and steady speaking confidence.',
    featured: true,
  },
  {
    id: 'pkg-10h',
    name: '10-Hour Package',
    choiceValue: '10-Hour Package',
    usdPrice: '$135',
    tzsPrice: 'TZS 335,000',
    durationLabel: '10 hours · Save $15',
    summary: 'Comprehensive fluency track with structured speaking drills, vocabulary building, and WhatsApp voice feedback.',
  },
  {
    id: 'pkg-intro',
    name: 'Introductory Call',
    choiceValue: 'Free 15-Minute Introductory Call',
    usdPrice: 'Free',
    tzsPrice: '15-minute session',
    durationLabel: '15 minutes · Level check',
    summary: 'Meet your teacher live, assess your current Swahili level, and plan your personal learning schedule.',
  },
];

export const CONTACT_METHODS = ['WhatsApp', 'Email', 'Phone Call'] as const;

export const SWAHILI_LEVELS = [
  'Complete Beginner',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Not Sure',
] as const;

export const LEARNING_GOALS = [
  'To speak Swahili fluently',
  'For travel and tourism',
  'For business and work',
  'For education',
  'To communicate with Swahili speakers',
  'To improve my pronunciation',
  'Other',
] as const;

export const CLASS_FORMATS = [
  'Live Online Video Lessons',
  'Face-to-Face Classes in Zanzibar',
  'Both Online and Face-to-Face Classes',
] as const;

export const ONLINE_PLATFORMS = [
  'Google Meet',
  'Zoom',
  'WhatsApp Video Call',
] as const;

export const PACKAGE_CHOICES = [
  '1-Hour Package',
  '5-Hour Package',
  '10-Hour Package',
  'Free 15-Minute Introductory Call',
  'I Need More Information',
] as const;

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const WEEKLY_FREQUENCY_OPTIONS = [
  '1 time per week',
  '2 times per week',
  '3 times per week',
  '4+ times per week',
  'Flexible / Intensive',
] as const;

export const PAYMENT_METHODS = [
  'Bank Transfer',
  'PayPal',
  'Wise',
  'WorldRemit',
  'Remitly',
  'Mobile Money',
  'Other',
] as const;

export const BANK_OPTIONS = [
  'CRDB Bank',
  'NMB Bank',
  "People's Bank of Zanzibar (PBZ)",
  'Other',
] as const;

export const OFFICIAL_NMB_BANK_ACCOUNT = {
  bankName: 'NMB Bank',
  accountName: 'Asaa Ali Hamadi',
  accountNumber: '25410016821',
  country: 'Tanzania',
} as const;

export const PAYMENT_INSTRUCTION_CHANNELS = ['WhatsApp', 'Email'] as const;

export const LIVE_VIDEO_BENEFITS = [
  'See and communicate with the teacher live.',
  'Ask questions during lessons.',
  'Practise speaking Swahili.',
  'Improve pronunciation.',
  'Receive immediate feedback.',
] as const;

export const FINAL_CONFIRMATION_STATEMENTS = [
  'I confirm that the information provided is correct.',
  'I understand the course packages and prices.',
  'I agree to be contacted about my registration.',
] as const;

export const FORM_TITLE = 'Learn Swahili With Asaa — Student Registration';
export const FORM_DESCRIPTION =
  'Online & In-Person Swahili Classes. Learn Swahili. Speak Confidently. Connect with the World.';

export interface GoogleFormBatchItem {
  title: string;
  description?: string;
  pageBreakItem?: Record<string, never>;
  textItem?: Record<string, never>;
  questionItem?: {
    question: {
      required: boolean;
      textQuestion?: { paragraph: boolean };
      choiceQuestion?: {
        type: 'RADIO' | 'CHECKBOX' | 'DROP_DOWN';
        options: Array<{ value: string }>;
      };
    };
  };
}

export function buildGoogleFormBatchUpdateRequests(): Array<Record<string, unknown>> {
  const items: GoogleFormBatchItem[] = [
    // Section 1
    {
      title: 'Section 1: Personal Information',
      description: 'Please provide your contact details so our team can reach you.',
      pageBreakItem: {},
    },
    {
      title: 'Full Name',
      questionItem: { question: { required: true, textQuestion: { paragraph: false } } },
    },
    {
      title: 'Email Address',
      questionItem: { question: { required: true, textQuestion: { paragraph: false } } },
    },
    {
      title: 'WhatsApp Number (including country code)',
      questionItem: { question: { required: true, textQuestion: { paragraph: false } } },
    },
    {
      title: 'Country of Residence',
      questionItem: { question: { required: true, textQuestion: { paragraph: false } } },
    },
    {
      title: 'Preferred Contact Method',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: CONTACT_METHODS.map((value) => ({ value })),
          },
        },
      },
    },
    // Section 2
    {
      title: 'Section 2: Your Swahili Level',
      pageBreakItem: {},
    },
    {
      title: 'What is your current Swahili level?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: SWAHILI_LEVELS.map((value) => ({ value })),
          },
        },
      },
    },
    // Section 3
    {
      title: 'Section 3: Your Learning Goals',
      pageBreakItem: {},
    },
    {
      title: 'Why do you want to learn Swahili?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'CHECKBOX',
            options: LEARNING_GOALS.map((value) => ({ value })),
          },
        },
      },
    },
    // Section 4
    {
      title: 'Section 4: Class Format',
      pageBreakItem: {},
    },
    {
      title: 'How would you like to attend your lessons?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: CLASS_FORMATS.map((value) => ({ value })),
          },
        },
      },
    },
    {
      title: 'Online Learning Platforms',
      description: 'Select your preferred platform(s) if attending online lessons.',
      questionItem: {
        question: {
          required: false,
          choiceQuestion: {
            type: 'CHECKBOX',
            options: ONLINE_PLATFORMS.map((value) => ({ value })),
          },
        },
      },
    },
    // Section 5
    {
      title: 'Section 5: Live Video Interaction',
      description:
        'Our online classes provide real-time face-to-face interaction between the teacher and the student. Students can: See and communicate with the teacher live, ask questions during lessons, practise speaking Swahili, improve pronunciation, and receive immediate feedback.',
      pageBreakItem: {},
    },
    {
      title: 'Do you have a smartphone, tablet, or computer with internet access?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: [{ value: 'Yes' }, { value: 'No' }],
          },
        },
      },
    },
    // Section 6
    {
      title: 'Section 6: Voice Note Learning System',
      description:
        'We also offer voice-note practice through WhatsApp. Students can send voice recordings to practise speaking Swahili. The teacher will listen and provide feedback to help improve pronunciation, vocabulary, and sentence construction.',
      pageBreakItem: {},
    },
    {
      title: 'Would you like to participate in voice-note practice?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: [{ value: 'Yes' }, { value: 'No' }],
          },
        },
      },
    },
    // Section 7
    {
      title: 'Section 7: Course Packages and Prices',
      description:
        '1-Hour Package: $15 / TZS 38,000 | 5-Hour Package: $70 / TZS 175,000 | 10-Hour Package: $135 / TZS 335,000 | Introductory Call: 15-minute introductory session (Free).',
      pageBreakItem: {},
    },
    {
      title: 'Which package would you like to choose?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: PACKAGE_CHOICES.map((value) => ({ value })),
          },
        },
      },
    },
    // Section 8
    {
      title: 'Section 8: Class Schedule',
      pageBreakItem: {},
    },
    {
      title: 'Which days are convenient for you?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'CHECKBOX',
            options: DAYS_OF_WEEK.map((value) => ({ value })),
          },
        },
      },
    },
    {
      title: 'What time would you prefer to attend lessons?',
      questionItem: { question: { required: true, textQuestion: { paragraph: false } } },
    },
    {
      title: 'How many times per week would you like to study?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: WEEKLY_FREQUENCY_OPTIONS.map((value) => ({ value })),
          },
        },
      },
    },
    {
      title: 'When would you like to start?',
      questionItem: { question: { required: true, textQuestion: { paragraph: false } } },
    },
    // Section 9
    {
      title: 'Section 9: Payment Methods',
      description: `Official NMB Bank transfer details — Account Name: ${OFFICIAL_NMB_BANK_ACCOUNT.accountName} | Account Number: ${OFFICIAL_NMB_BANK_ACCOUNT.accountNumber}. Other payment method instructions are shared after booking confirmation. Never share your banking PIN or password.`,
      pageBreakItem: {},
    },
    {
      title: 'How would you prefer to make your payment?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: PAYMENT_METHODS.map((value) => ({ value })),
          },
        },
      },
    },
    {
      title: 'If you choose bank transfer, which bank do you prefer?',
      questionItem: {
        question: {
          required: false,
          choiceQuestion: {
            type: 'RADIO',
            options: BANK_OPTIONS.map((value) => ({ value })),
          },
        },
      },
    },
    {
      title: 'Where would you like to receive payment instructions?',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: PAYMENT_INSTRUCTION_CHANNELS.map((value) => ({ value })),
          },
        },
      },
    },
    // Section 10
    {
      title: 'Section 10: Additional Information',
      pageBreakItem: {},
    },
    {
      title: 'Any questions, learning preferences, or additional information?',
      questionItem: { question: { required: false, textQuestion: { paragraph: true } } },
    },
    // Section 11
    {
      title: 'Section 11: Final Confirmation',
      description:
        'Thank you for choosing Learn Swahili With Asaa! Learn Swahili. Speak Confidently. Connect with the World.',
      pageBreakItem: {},
    },
    {
      title: 'Final Confirmation',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'CHECKBOX',
            options: FINAL_CONFIRMATION_STATEMENTS.map((value) => ({ value })),
          },
        },
      },
    },
  ];

  const requests: Array<Record<string, unknown>> = [
    {
      updateFormInfo: {
        info: {
          title: FORM_TITLE,
          description: FORM_DESCRIPTION,
        },
        updateMask: 'title,description',
      },
    },
  ];

  items.forEach((item, index) => {
    requests.push({
      createItem: {
        item,
        location: { index },
      },
    });
  });

  return requests;
}

/**
 * Extracts a Google Form ID from either a full Google Forms URL or a raw ID string.
 */
export function extractGoogleFormId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Handle full URLs like https://docs.google.com/forms/d/<ID>/edit or /viewform
  const urlMatch = trimmed.match(/docs\.google\.com\/forms\/d\/(?:e\/)?([a-zA-Z0-9_-]{10,})/);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1];
  }

  // Handle raw alphanumeric/underscore/dash IDs (>= 15 chars, no spaces/slashes)
  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export interface GoogleFormItemResource {
  itemId?: string;
  title?: string;
  description?: string;
  questionItem?: {
    question?: {
      questionId?: string;
      required?: boolean;
    };
  };
  questionGroupItem?: {
    questions?: Array<{
      questionId?: string;
    }>;
  };
}

export interface GoogleFormResource {
  formId: string;
  info?: {
    title?: string;
    description?: string;
    documentTitle?: string;
  };
  responderUri?: string;
  items?: GoogleFormItemResource[];
}

export interface GoogleFormAnswerResource {
  questionId?: string;
  textAnswers?: {
    answers?: Array<{ value?: string }>;
  };
}

export interface GoogleFormResponseResource {
  responseId: string;
  createTime?: string;
  lastSubmittedTime?: string;
  respondentEmail?: string;
  answers?: Record<string, GoogleFormAnswerResource>;
}

export interface ParsedFormResponse {
  responseId: string;
  submittedAt: string;
  respondentEmail: string;
  answersByTitle: Record<string, string>;
  primaryName: string;
  selectedPackage: string;
  contactPreference: string;
}

export function buildQuestionTitleMap(items: GoogleFormItemResource[] = []): Record<string, string> {
  const map: Record<string, string> = {};
  for (const item of items) {
    const qId = item.questionItem?.question?.questionId;
    if (qId && item.title) {
      map[qId] = item.title;
    }
    if (item.questionGroupItem?.questions) {
      item.questionGroupItem.questions.forEach((q, idx) => {
        if (q.questionId) {
          map[q.questionId] = item.title ? `${item.title} (${idx + 1})` : q.questionId;
        }
      });
    }
  }
  return map;
}

export function parseGoogleFormResponses(
  form: GoogleFormResource,
  responses: GoogleFormResponseResource[]
): ParsedFormResponse[] {
  const titleMap = buildQuestionTitleMap(form.items ?? []);

  return responses.map((resp) => {
    const answersByTitle: Record<string, string> = {};
    const answers = resp.answers ?? {};

    for (const [questionId, answerObj] of Object.entries(answers)) {
      const label = titleMap[questionId] ?? questionId;
      const values = (answerObj.textAnswers?.answers ?? [])
        .map((a) => a.value ?? '')
        .filter(Boolean);
      answersByTitle[label] = values.join(', ');
    }

    const primaryName =
      answersByTitle['Full Name'] ||
      resp.respondentEmail ||
      'Unnamed Student';

    const selectedPackage =
      answersByTitle['Which package would you like to choose?'] || '—';

    const contactPreference =
      answersByTitle['Preferred Contact Method'] || '—';

    return {
      responseId: resp.responseId,
      submittedAt: resp.lastSubmittedTime || resp.createTime || '',
      respondentEmail: resp.respondentEmail || answersByTitle['Email Address'] || '—',
      answersByTitle,
      primaryName,
      selectedPackage,
      contactPreference,
    };
  });
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function responsesToCsv(parsed: ParsedFormResponse[]): string {
  if (parsed.length === 0) return '';

  const questionHeaders = Array.from(
    new Set(parsed.flatMap((row) => Object.keys(row.answersByTitle)))
  );

  const headers = ['Response ID', 'Submitted At', 'Respondent Email', ...questionHeaders];
  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const row of parsed) {
    const cells = [
      row.responseId,
      row.submittedAt,
      row.respondentEmail,
      ...questionHeaders.map((header) => row.answersByTitle[header] ?? ''),
    ];
    lines.push(cells.map(escapeCsvCell).join(','));
  }

  return lines.join('\n');
}
