import {
  buildGoogleFormBatchUpdateRequests,
  FORM_TITLE,
  type GoogleFormResource,
  type GoogleFormResponseResource,
} from '../utils/formSchema';

const FORMS_API_BASE = 'https://forms.googleapis.com/v1/forms';

export class GoogleFormsApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'GoogleFormsApiError';
    this.status = status;
  }
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMessage = `Google Forms request failed (${res.status})`;
    try {
      const payload = (await res.json()) as { error?: { message?: string } };
      if (payload?.error?.message) {
        errorMessage = payload.error.message;
      }
    } catch {
      // keep default status message
    }
    throw new GoogleFormsApiError(errorMessage, res.status);
  }
  return (await res.json()) as T;
}

export async function fetchGoogleForm(
  formId: string,
  accessToken: string
): Promise<GoogleFormResource> {
  const safeFormId = encodeURIComponent(formId.trim());
  const res = await fetch(`${FORMS_API_BASE}/${safeFormId}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return parseApiResponse<GoogleFormResource>(res);
}

export async function fetchGoogleFormResponses(
  formId: string,
  accessToken: string
): Promise<GoogleFormResponseResource[]> {
  const safeFormId = encodeURIComponent(formId.trim());
  const res = await fetch(`${FORMS_API_BASE}/${safeFormId}/responses`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const data = await parseApiResponse<{ responses?: GoogleFormResponseResource[] }>(res);
  return data.responses ?? [];
}

export async function createSwahiliRegistrationForm(
  accessToken: string
): Promise<GoogleFormResource> {
  const createRes = await fetch(FORMS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: FORM_TITLE,
        documentTitle: FORM_TITLE,
      },
    }),
  });

  const created = await parseApiResponse<GoogleFormResource>(createRes);
  return syncSwahiliFormQuestions(created.formId, accessToken);
}

export async function syncSwahiliFormQuestions(
  formId: string,
  accessToken: string
): Promise<GoogleFormResource> {
  const safeFormId = encodeURIComponent(formId.trim());
  const requests = buildGoogleFormBatchUpdateRequests();

  const batchRes = await fetch(`${FORMS_API_BASE}/${safeFormId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      includeFormInResponse: true,
      requests,
    }),
  });

  const payload = await parseApiResponse<{ form?: GoogleFormResource }>(batchRes);
  if (payload.form) {
    return payload.form;
  }
  return fetchGoogleForm(formId, accessToken);
}
