import { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FilePlus2,
  Link2,
  LogOut,
  RefreshCw,
  Search,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../services/googleAuth';
import {
  createSwahiliRegistrationForm,
  fetchGoogleForm,
  fetchGoogleFormResponses,
  GoogleFormsApiError,
  syncSwahiliFormQuestions,
} from '../services/googleFormsApi';
import {
  extractGoogleFormId,
  GoogleFormResource,
  GoogleFormResponseResource,
  ParsedFormResponse,
  parseGoogleFormResponses,
  responsesToCsv,
} from '../utils/formSchema';
import { ConfirmActionModal } from './ConfirmActionModal';

const LINKED_FORM_STORAGE_KEY = 'asaa_linked_google_form_v1';

interface LinkedFormMeta {
  formId: string;
  responderUri: string | null;
}

interface GoogleFormsWorkspaceProps {
  onLinkedFormChange: (responderUri: string | null) => void;
  onBackToRegistration: () => void;
}

function loadLinkedFormMeta(): LinkedFormMeta | null {
  try {
    const raw = window.localStorage.getItem(LINKED_FORM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LinkedFormMeta;
    return parsed?.formId ? parsed : null;
  } catch {
    return null;
  }
}

function saveLinkedFormMeta(meta: LinkedFormMeta | null) {
  try {
    if (!meta) {
      window.localStorage.removeItem(LINKED_FORM_STORAGE_KEY);
    } else {
      window.localStorage.setItem(LINKED_FORM_STORAGE_KEY, JSON.stringify(meta));
    }
  } catch {
    // ignore storage errors
  }
}

type PendingMutation =
  | { type: 'create' }
  | { type: 'sync'; formId: string; formTitle: string }
  | null;

export function GoogleFormsWorkspace({
  onLinkedFormChange,
  onBackToRegistration,
}: GoogleFormsWorkspaceProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [formInput, setFormInput] = useState('');
  const [activeForm, setActiveForm] = useState<GoogleFormResource | null>(null);
  const [rawResponses, setRawResponses] = useState<GoogleFormResponseResource[]>([]);
  const [isLoadingForm, setIsLoadingForm] = useState(false);
  const [isMutatingForm, setIsMutatingForm] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [pendingMutation, setPendingMutation] = useState<PendingMutation>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleApiError = useCallback((err: unknown) => {
    if (err instanceof GoogleFormsApiError && err.status === 401) {
      clearAccessToken();
      setToken(null);
      setNeedsAuth(true);
      setAuthNotice('Your Google Forms session expired. Please sign in again to continue.');
      return;
    }
    const message =
      err instanceof Error ? err.message : 'Unable to reach Google Forms API. Please retry.';
    setWorkspaceError(message);
  }, []);

  const loadFormAndResponses = useCallback(
    async (formId: string, accessToken: string) => {
      setIsLoadingForm(true);
      setWorkspaceError(null);
      try {
        const [formDoc, responses] = await Promise.all([
          fetchGoogleForm(formId, accessToken),
          fetchGoogleFormResponses(formId, accessToken),
        ]);
        setActiveForm(formDoc);
        setRawResponses(responses);
        const responderUri = formDoc.responderUri ?? null;
        saveLinkedFormMeta({ formId: formDoc.formId, responderUri });
        onLinkedFormChange(responderUri);
      } catch (err) {
        handleApiError(err);
      } finally {
        setIsLoadingForm(false);
      }
    },
    [handleApiError, onLinkedFormChange]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!token || activeForm) return;
    const saved = loadLinkedFormMeta();
    if (saved?.formId) {
      setFormInput(saved.formId);
      void loadFormAndResponses(saved.formId, token);
    }
  }, [token, activeForm, loadFormAndResponses]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setActiveForm(null);
    setRawResponses([]);
    setNeedsAuth(true);
  };

  const handleConnectFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const extracted = extractGoogleFormId(formInput);
    if (!extracted) {
      setWorkspaceError(
        'Enter a valid Google Forms URL (docs.google.com/forms/d/...) or Google Form ID.'
      );
      return;
    }
    await loadFormAndResponses(extracted, token);
  };

  const handleConfirmMutation = async () => {
    if (!token || !pendingMutation) return;
    setIsMutatingForm(true);
    setWorkspaceError(null);

    try {
      let updatedForm: GoogleFormResource;
      if (pendingMutation.type === 'create') {
        updatedForm = await createSwahiliRegistrationForm(token);
      } else {
        updatedForm = await syncSwahiliFormQuestions(pendingMutation.formId, token);
      }
      setActiveForm(updatedForm);
      setFormInput(updatedForm.formId);
      const responderUri = updatedForm.responderUri ?? null;
      saveLinkedFormMeta({ formId: updatedForm.formId, responderUri });
      onLinkedFormChange(responderUri);
      const responses = await fetchGoogleFormResponses(updatedForm.formId, token);
      setRawResponses(responses);
      setPendingMutation(null);
    } catch (err) {
      setPendingMutation(null);
      handleApiError(err);
    } finally {
      setIsMutatingForm(false);
    }
  };

  const parsedResponses: ParsedFormResponse[] = useMemo(() => {
    if (!activeForm) return [];
    return parseGoogleFormResponses(activeForm, rawResponses);
  }, [activeForm, rawResponses]);

  const filteredResponses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return parsedResponses;
    return parsedResponses.filter(
      (r) =>
        r.primaryName.toLowerCase().includes(q) ||
        r.respondentEmail.toLowerCase().includes(q) ||
        r.selectedPackage.toLowerCase().includes(q) ||
        r.contactPreference.toLowerCase().includes(q)
    );
  }, [parsedResponses, searchQuery]);

  const selectedResponse = useMemo(() => {
    if (!selectedResponseId) return filteredResponses[0] ?? null;
    return (
      filteredResponses.find((r) => r.responseId === selectedResponseId) ??
      filteredResponses[0] ??
      null
    );
  }, [filteredResponses, selectedResponseId]);

  const handleDownloadCsv = () => {
    const csv = responsesToCsv(filteredResponses);
    if (!csv) return;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `learn-swahili-with-asaa-responses.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyResponderLink = async (uri: string) => {
    try {
      await navigator.clipboard.writeText(uri);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  if (isCheckingAuth) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="border border-[#E2E5E0] bg-white rounded-xl p-12 flex flex-col items-center justify-center text-center">
          <div className="w-8 h-8 border-2 border-[#0B4F5C] border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-sm text-[#465355]">Checking Google Forms session...</p>
        </div>
      </section>
    );
  }

  if (needsAuth) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="max-w-2xl mx-auto border border-[#E2E5E0] bg-white rounded-xl p-8 sm:p-10">
          <p className="text-xs font-medium text-[#0B4F5C]">Google Forms Integration</p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#142022]">
            Connect Google Forms to Manage Student Registrations
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#465355] leading-relaxed">
            Sign in with your Google account to connect Google Forms for Learn Swahili With Asaa.
            Connecting grants access only to Google Forms and lets you:
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-[#243234] border-t border-b border-[#E2E5E0] py-5">
            <li>
              01. Create the complete 11-section Swahili registration form directly in your Google
              Forms account.
            </li>
            <li>
              02. Link an existing Google Form by URL or Form ID and keep questions aligned with
              your course packages.
            </li>
            <li>
              03. View live student registration responses and export them to CSV.
            </li>
          </ul>

          {authNotice && (
            <div
              role="alert"
              className="mt-5 p-3.5 rounded-lg border border-[#B42318] bg-[#FEF3F2] text-xs sm:text-sm text-[#7A271A] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authNotice}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onBackToRegistration}
              className="px-4 py-2.5 text-sm font-medium text-[#465355] hover:text-[#142022] cursor-pointer"
            >
              Back to Student Registration
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-8">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E5E0]">
        <div>
          <p className="text-xs font-medium text-[#0B4F5C]">Google Forms Workspace</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#142022]">
            Class Registration Form &amp; Responses
          </h1>
          <p className="mt-1 text-xs text-[#596668]">
            Signed in as {user?.displayName || user?.email || 'Google Account'}
            {user?.email ? ` (${user.email})` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToRegistration}
            className="px-4 py-2 text-sm font-medium text-[#354244] bg-white border border-[#D4D9D2] hover:bg-[#F0F2EE] rounded-lg whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Student Form View
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#354244] bg-white border border-[#D4D9D2] hover:bg-[#F0F2EE] rounded-lg whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {workspaceError && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-[#B42318] bg-[#FEF3F2] text-sm text-[#7A271A] flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{workspaceError}</span>
          </div>
          {activeForm && token && (
            <button
              type="button"
              onClick={() => void loadFormAndResponses(activeForm.formId, token)}
              className="text-xs font-semibold underline shrink-0 cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Create or Link Form Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 border border-[#E2E5E0] bg-white rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#142022]">
              Create Official Registration Google Form
            </h2>
            <p className="mt-1.5 text-sm text-[#465355] leading-relaxed">
              Generate a ready-to-share Google Form containing all 11 sections of the Learn
              Swahili With Asaa student registration curriculum.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPendingMutation({ type: 'create' })}
            disabled={isMutatingForm}
            className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B4F5C] hover:bg-[#083D47] rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[42px] disabled:opacity-60"
          >
            <FilePlus2 className="w-4 h-4" aria-hidden="true" />
            <span>Create Google Form in Account</span>
          </button>
        </div>

        <form
          onSubmit={handleConnectFormSubmit}
          className="lg:col-span-7 border border-[#E2E5E0] bg-white rounded-xl p-6 flex flex-col justify-between"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#142022]">
              Connect an Existing Google Form
            </h2>
            <p className="mt-1.5 text-sm text-[#465355]">
              Paste your Google Form edit link, responder link, or Form ID to load its questions
              and student responses.
            </p>
          </div>
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <label htmlFor="google-form-id-input" className="sr-only">
              Google Form URL or ID
            </label>
            <input
              id="google-form-id-input"
              type="text"
              value={formInput}
              onChange={(e) => setFormInput(e.target.value)}
              placeholder="https://docs.google.com/forms/d/.../edit or Form ID"
              className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#C9D0C8] rounded-lg focus:outline-2 focus:outline-[#0B4F5C]"
            />
            <button
              type="submit"
              disabled={isLoadingForm || !formInput.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B4F5C] bg-[#F0F2EE] border border-[#D4D9D2] hover:bg-[#E2E6E0] rounded-lg whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] disabled:opacity-50"
            >
              <Link2 className="w-4 h-4" aria-hidden="true" />
              <span>{isLoadingForm ? 'Loading...' : 'Load Form'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Loading Skeleton */}
      {isLoadingForm && (
        <div className="border border-[#E2E5E0] bg-white rounded-xl p-6 space-y-4">
          <div className="h-6 w-1/3 bg-[#E9ECE8] rounded animate-pulse" />
          <div className="h-4 w-2/3 bg-[#E9ECE8] rounded animate-pulse" />
          <div className="h-32 w-full bg-[#F2F4F1] rounded animate-pulse" />
        </div>
      )}

      {/* Active Connected Form & Live Responses */}
      {!isLoadingForm && activeForm && (
        <div className="space-y-6">
          <div className="border border-[#E2E5E0] bg-white rounded-xl p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#465355]">
                  <span>Connected Form</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{activeForm.formId}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeForm.items?.length ?? 0} form items</span>
                </div>
                <h2 className="mt-1.5 font-display text-xl font-semibold text-[#142022]">
                  {activeForm.info?.title || 'Untitled Google Form'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {activeForm.responderUri && (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleCopyResponderLink(activeForm.responderUri!)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#354244] bg-[#F6F7F5] border border-[#D4D9D2] hover:bg-[#EBEEEA] rounded-lg cursor-pointer min-h-[38px]"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0B4F5C]" aria-hidden="true" />
                          <span>Link Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Responder Link</span>
                        </>
                      )}
                    </button>
                    <a
                      href={activeForm.responderUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B4F5C] bg-[#F6F7F5] border border-[#D4D9D2] hover:bg-[#EBEEEA] rounded-lg min-h-[38px]"
                    >
                      <span>Open Form</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setPendingMutation({
                      type: 'sync',
                      formId: activeForm.formId,
                      formTitle: activeForm.info?.title || activeForm.formId,
                    })
                  }
                  disabled={isMutatingForm}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B4F5C] bg-white border border-[#0B4F5C] hover:bg-[#0B4F5C]/5 rounded-lg cursor-pointer min-h-[38px]"
                >
                  <span>Append 11 Sections</span>
                </button>

                <button
                  type="button"
                  onClick={() => token && void loadFormAndResponses(activeForm.formId, token)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B4F5C] hover:bg-[#083D47] rounded-lg cursor-pointer min-h-[38px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Refresh Responses</span>
                </button>
              </div>
            </div>
          </div>

          {/* Responses Section */}
          <div className="border border-[#E2E5E0] bg-white rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E5E0]">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#142022]">
                  Submitted Student Responses ({parsedResponses.length})
                </h3>
                <p className="text-xs text-[#596668]">
                  Live data fetched from Google Forms API.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#596668] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter responses..."
                    aria-label="Filter Google Form responses"
                    className="pl-9 pr-3 py-2 text-sm bg-[#F6F7F5] border border-[#D4D9D2] rounded-lg focus:outline-2 focus:outline-[#0B4F5C]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={filteredResponses.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#142022] bg-[#F6F7F5] border border-[#D4D9D2] hover:bg-[#EBEEEA] rounded-lg cursor-pointer min-h-[38px] disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {filteredResponses.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-[#142022]">
                  {parsedResponses.length === 0
                    ? 'No student responses submitted to this Google Form yet.'
                    : 'No responses match your filter.'}
                </p>
                <p className="mt-1 text-xs text-[#596668]">
                  Share the responder link above with prospective Swahili students to collect live
                  submissions.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E5E0] text-xs text-[#596668]">
                        <th className="py-2.5 pr-3 font-medium">Student</th>
                        <th className="py-2.5 px-3 font-medium">Package</th>
                        <th className="py-2.5 pl-3 font-medium">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E5E0]">
                      {filteredResponses.map((resp) => {
                        const isSelected = selectedResponse?.responseId === resp.responseId;
                        return (
                          <tr
                            key={resp.responseId}
                            className={isSelected ? 'bg-[#0B4F5C]/5' : 'hover:bg-[#F6F7F5]'}
                          >
                            <td className="py-3 pr-3">
                              <button
                                type="button"
                                onClick={() => setSelectedResponseId(resp.responseId)}
                                className="text-left font-medium text-[#142022] hover:text-[#0B4F5C] cursor-pointer"
                              >
                                {resp.primaryName}
                              </button>
                              <div className="text-xs text-[#596668]">
                                {resp.respondentEmail}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-xs text-[#354244]">
                              {resp.selectedPackage}
                            </td>
                            <td className="py-3 pl-3 font-mono text-xs text-[#596668] tabular-nums">
                              {resp.submittedAt
                                ? new Date(resp.submittedAt).toLocaleDateString()
                                : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="lg:col-span-6 border border-[#E2E5E0] bg-[#F6F7F5] rounded-xl p-5">
                  {selectedResponse && (
                    <div>
                      <div className="pb-3 border-b border-[#E2E5E0]">
                        <h4 className="font-display text-base font-semibold text-[#142022]">
                          {selectedResponse.primaryName}
                        </h4>
                        <p className="text-xs text-[#596668]">
                          Preferred Contact: {selectedResponse.contactPreference} ·{' '}
                          {selectedResponse.respondentEmail}
                        </p>
                      </div>
                      <dl className="mt-4 space-y-3 text-sm max-h-[380px] overflow-y-auto pr-1">
                        {Object.entries(selectedResponse.answersByTitle).map(
                          ([questionTitle, answerValue]) => (
                            <div key={questionTitle}>
                              <dt className="text-xs font-medium text-[#465355]">
                                {questionTitle}
                              </dt>
                              <dd className="mt-0.5 text-sm text-[#142022]">
                                {answerValue || '—'}
                              </dd>
                            </div>
                          )
                        )}
                      </dl>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal for Google Forms Write Mutations */}
      <ConfirmActionModal
        isOpen={Boolean(pendingMutation)}
        title={
          pendingMutation?.type === 'create'
            ? 'Create Google Form in Your Account?'
            : 'Update Google Form Questions?'
        }
        description={
          pendingMutation?.type === 'create'
            ? 'This will create a new Google Form titled "Learn Swahili With Asaa — Student Registration" in your Google account with all 11 registration sections.'
            : `This will append the 11 Learn Swahili With Asaa registration sections to "${
                pendingMutation?.type === 'sync' ? pendingMutation.formTitle : ''
              }".`
        }
        details={[
          'Includes Personal Information, Swahili Level, Learning Goals, and Class Format.',
          'Includes Live Video, Voice Note System, Course Packages ($15–$135 / TZS), Schedule, Payment Methods, and Final Confirmation.',
        ]}
        confirmLabel={
          pendingMutation?.type === 'create' ? 'Create Google Form' : 'Update Google Form'
        }
        isLoading={isMutatingForm}
        onConfirm={() => void handleConfirmMutation()}
        onCancel={() => !isMutatingForm && setPendingMutation(null)}
      />
    </section>
  );
}
