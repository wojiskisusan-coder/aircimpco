import { SITE_CONFIG } from '../data/siteConfig';

export interface SubmissionResult {
  status: 'submitted' | 'unconfigured' | 'error';
  message: string;
}

export interface CommunityPayload {
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  referenceUrl?: string;
}

/**
 * Modular Google Forms adapter.
 * Never simulates success: returns "unconfigured" when no Google Forms endpoint
 * is set, and only reports "submitted" when an HTTP response succeeds or a
 * configured endpoint accepts the request.
 */
export async function submitCommunityFeedback(payload: CommunityPayload): Promise<SubmissionResult> {
  const { formActionUrl, fieldEntries } = SITE_CONFIG.integrations.googleForm;

  if (!formActionUrl) {
    return {
      status: 'unconfigured',
      message:
        'The official Google Forms endpoint has not been connected yet. Your submission has been validated locally and can be copied or downloaded below.',
    };
  }

  const formData = new URLSearchParams();
  if (fieldEntries.name) formData.append(fieldEntries.name, payload.name);
  if (fieldEntries.email) formData.append(fieldEntries.email, payload.email);
  if (fieldEntries.category) formData.append(fieldEntries.category, payload.category);
  if (fieldEntries.subject) formData.append(fieldEntries.subject, payload.subject);
  if (fieldEntries.message) formData.append(fieldEntries.message, payload.message);
  if (fieldEntries.referenceUrl && payload.referenceUrl) {
    formData.append(fieldEntries.referenceUrl, payload.referenceUrl);
  }

  try {
    const response = await fetch(formActionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      return {
        status: 'error',
        message: `Google Forms returned status ${response.status}. Please retry or use the copy/download export below.`,
      };
    }

    return {
      status: 'submitted',
      message: 'Your submission was confirmed by the connected Google Forms endpoint.',
    };
  } catch {
    return {
      status: 'error',
      message:
        'Direct confirmation could not be verified from Google Forms due to browser CORS or network restrictions. Your draft has not been marked as sent; please copy or download it or open the public form once linked.',
    };
  }
}

export async function submitJsonInquiry(
  endpoint: string | null,
  payload: Record<string, unknown>,
  label: string
): Promise<SubmissionResult> {
  if (!endpoint) {
    return {
      status: 'unconfigured',
      message: `Your brief for ${label} has been validated and prepared locally. Because direct server delivery is not connected on this page, please copy or download the summary below to share with AIRCIMPco.`,
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        status: 'error',
        message: `The server rejected the submission (${response.status}). Please retry or export your inquiry summary below.`,
      };
    }

    return {
      status: 'submitted',
      message: 'Your inquiry has been received by the configured endpoint.',
    };
  } catch {
    return {
      status: 'error',
      message: 'Unable to reach the configured submission endpoint. Please export your inquiry summary below.',
    };
  }
}

export function formatBriefText(title: string, entries: Array<[string, string | undefined]>): string {
  const timestamp = new Date().toISOString();
  const lines = [
    `AIRCIMPco — ${title}`,
    `Prepared: ${timestamp}`,
    '------------------------------------------------------------',
  ];

  for (const [key, value] of entries) {
    if (value && value.trim()) {
      lines.push(`${key}:\n${value.trim()}\n`);
    }
  }

  lines.push('------------------------------------------------------------');
  lines.push(
    'Note: Prepared client-side via AIRCIMPco website. Inquiries do not constitute guaranteed project acceptance or delivery commitments.'
  );
  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
