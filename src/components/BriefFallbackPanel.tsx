import { useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, Download } from 'lucide-react';
import { downloadTextFile, SubmissionResult } from '../services/formIntegration';

interface BriefFallbackPanelProps {
  result: SubmissionResult;
  formattedBrief: string;
  downloadFilename: string;
  onReset?: () => void;
}

export function BriefFallbackPanel({
  result,
  formattedBrief,
  downloadFilename,
  onReset,
}: BriefFallbackPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedBrief);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formattedBrief;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const isSuccess = result.status === 'submitted';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-2xl border p-6 sm:p-7 ${
        isSuccess
          ? 'border-[#090a0e]/25 bg-[#090a0e]/[0.03]'
          : 'border-[#090a0e]/12 bg-[#f7f8fa]'
      }`}
    >
      <div className="flex items-start gap-3">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#090a0e]" />
        ) : (
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#252932]" />
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <h3 className="text-sm font-semibold text-[#090a0e]">
            {isSuccess
              ? 'Submission Confirmed'
              : result.status === 'unconfigured'
                ? 'Structured Brief Ready'
                : 'Submission Could Not Be Confirmed'}
          </h3>
          <p className="text-sm leading-relaxed text-[#525966]">{result.message}</p>
        </div>
      </div>

      {!isSuccess && (
        <>
          <pre className="mt-5 max-h-56 overflow-auto rounded-xl border border-[#090a0e]/[0.08] bg-white p-4 font-mono text-[11px] leading-relaxed text-[#252932] whitespace-pre-wrap">
            {formattedBrief}
          </pre>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#090a0e]/[0.08] pt-5">
            <button
              type="button"
              onClick={handleCopy}
              className="shimmer-btn inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#090a0e] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e222b] whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied Brief' : 'Copy Formatted Brief'}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadTextFile(downloadFilename, formattedBrief)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#090a0e]/15 bg-white px-5 py-2 text-xs font-medium text-[#090a0e] transition-colors hover:bg-[#eef0f4] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .txt Summary</span>
            </button>

            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="ml-auto text-xs font-medium text-[#525966] transition-colors hover:text-[#090a0e]"
              >
                Edit Details
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
