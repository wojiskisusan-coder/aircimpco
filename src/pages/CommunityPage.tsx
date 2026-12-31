import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronDown, Info } from 'lucide-react';
import { COMMUNITY_CATEGORIES, SITE_CONFIG } from '../data/siteConfig';
import {
  formatBriefText,
  SubmissionResult,
  submitCommunityFeedback,
} from '../services/formIntegration';
import { BriefFallbackPanel } from '../components/BriefFallbackPanel';
import { EDITORIAL_EASE, Reveal, SuccessionWords } from '../components/MotionPrimitives';

interface FormErrors {
  email?: string;
  subject?: string;
  message?: string;
}

export function CommunityPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(COMMUNITY_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [showConfigGuide, setShowConfigGuide] = useState(false);

  const googleForm = SITE_CONFIG.integrations.googleForm;
  const isGoogleFormsConnected = Boolean(googleForm.formActionUrl);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address or leave this field blank.';
    }
    if (!subject.trim()) next.subject = 'Please provide a brief subject or title.';
    if (message.trim().length < 15) {
      next.message = 'Please share at least 15 characters describing your suggestion or report.';
    }
    return next;
  };

  const buildFormattedBrief = () =>
    formatBriefText('Community Suggestion & Feedback', [
      ['Category', category],
      ['Submitted By', name || 'Anonymous'],
      ['Reply Email', email],
      ['Subject', subject],
      ['Related Product / URL', referenceUrl],
      ['Details', message],
    ]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const outcome = await submitCommunityFeedback({
      name: name.trim(),
      email: email.trim(),
      category,
      subject: subject.trim(),
      message: message.trim(),
      referenceUrl: referenceUrl.trim() || undefined,
    });
    setSubmitting(false);
    setResult(outcome);
  };

  return (
    <div className="bg-[#f7f8fa] text-[#090a0e]">
      <section className="hero-alabaster-atmosphere relative overflow-hidden px-6 pt-36 pb-16 md:pt-44 md:pb-20">
        <div className="arch-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1260px]">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
              Community &amp; Suggestions Forum
            </p>
            <h1 className="text-[clamp(2.25rem,4.5vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#090a0e]">
              <SuccessionWords text="Your Ideas" delayStart={0.05} />{' '}
              <span className="font-serif italic font-normal">
                <SuccessionWords
                  text="Matter."
                  wordClassName="text-outline-silver"
                  delayStart={0.2}
                />
              </span>
            </h1>
            <p className="max-w-2xl text-[16px] leading-[1.72] text-[#454b57]">
              A native AIRCIMPco interface for proposing new products, recommending improvements,
              reporting bugs, or sharing experimental research concepts.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 md:pb-32">
        <div className="mx-auto max-w-[1260px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <Reveal className="lg:col-span-4 space-y-6">
              <div className="liquid-glass-light rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#090a0e]" />
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#090a0e]">Google Forms Adapter</p>
                    <p className="text-xs leading-relaxed text-[#525966]">
                      {isGoogleFormsConnected
                        ? 'Connected to the official Google Forms endpoint. Submissions are confirmed only upon server acceptance.'
                        : 'Modular adapter prepared and awaiting your official Google Forms URL and field entry IDs.'}
                    </p>
                  </div>
                </div>

                {googleForm.publicViewUrl && (
                  <a
                    href={googleForm.publicViewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#090a0e] hover:underline"
                  >
                    <span>Open standalone Google Form</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}

                <div className="border-t border-[#090a0e]/[0.08] pt-3">
                  <button
                    type="button"
                    onClick={() => setShowConfigGuide((prev) => !prev)}
                    className="flex w-full items-center justify-between text-xs font-semibold text-[#090a0e]"
                  >
                    <span>Configuration Slots</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        showConfigGuide ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {showConfigGuide && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <pre className="mt-3 rounded-xl border border-[#090a0e]/[0.08] bg-white p-3 font-mono text-[10px] leading-relaxed text-[#252932] overflow-x-auto">
{`integrations.googleForm: {
  formActionUrl: 'https://docs.google.com/.../formResponse',
  publicViewUrl: 'https://docs.google.com/.../viewform',
  fieldEntries: {
    name, email, category,
    subject, message, referenceUrl
  }
}`}
                        </pre>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="rounded-2xl border border-[#090a0e]/[0.09] bg-white p-6 space-y-3">
                <h2 className="text-xs font-semibold tracking-[0.03em] text-[#090a0e]">
                  Accepted Topics
                </h2>
                <ul className="space-y-1.5 text-sm text-[#525966]">
                  {COMMUNITY_CATEGORIES.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delayMs={90} className="lg:col-span-8">
              <div className="rounded-3xl border border-[#090a0e]/[0.09] bg-white p-6 shadow-[0_24px_60px_-34px_rgba(9,10,14,0.16)] sm:p-10">
                {result ? (
                  <BriefFallbackPanel
                    result={result}
                    formattedBrief={buildFormattedBrief()}
                    downloadFilename={`aircimpco-suggestion-${subject.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'draft'}.txt`}
                    onReset={() => setResult(null)}
                  />
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div className="space-y-2.5">
                      <span className="block text-xs font-semibold text-[#090a0e]">
                        Contribution Type
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {COMMUNITY_CATEGORIES.map((item) => {
                          const active = category === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setCategory(item)}
                              className={`relative min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                                active
                                  ? 'border-[#090a0e] text-white'
                                  : 'border-[#090a0e]/10 bg-[#f7f8fa] text-[#525966] hover:border-[#090a0e]/30 hover:text-[#090a0e]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="community-cat-pill"
                                  transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                                  className="absolute inset-0 rounded-[11px] bg-[#090a0e]"
                                />
                              )}
                              <span className="relative z-10">{item}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="com-name" className="block text-xs font-semibold text-[#090a0e]">
                          Name (Optional)
                        </label>
                        <input
                          id="com-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Leave blank to stay anonymous"
                          className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="com-email" className="block text-xs font-semibold text-[#090a0e]">
                          Email for Follow-up (Optional)
                        </label>
                        <input
                          id="com-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                        />
                        {errors.email && (
                          <p className="text-xs font-medium text-[#090a0e]">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="com-subject" className="block text-xs font-semibold text-[#090a0e]">
                        Subject / Title *
                      </label>
                      <input
                        id="com-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Summarize your idea, request, or issue"
                        className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                      />
                      {errors.subject && (
                        <p className="text-xs font-medium text-[#090a0e]">{errors.subject}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="com-url" className="block text-xs font-semibold text-[#090a0e]">
                        Related Product or Reference URL (Optional)
                      </label>
                      <input
                        id="com-url"
                        type="url"
                        value={referenceUrl}
                        onChange={(e) => setReferenceUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="com-message" className="block text-xs font-semibold text-[#090a0e]">
                        Details *
                      </label>
                      <textarea
                        id="com-message"
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe your suggestion, reproduction steps, or collaboration proposal clearly."
                        className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm leading-relaxed text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                      />
                      {errors.message && (
                        <p className="text-xs font-medium text-[#090a0e]">{errors.message}</p>
                      )}
                    </div>

                    <div className="flex flex-col gap-4 border-t border-[#090a0e]/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-[#6e7585]">
                        Designed to transition cleanly into a custom backend database later.
                      </p>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="shimmer-btn inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#090a0e] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e222b] disabled:opacity-60 whitespace-nowrap"
                      >
                        <span>
                          {submitting
                            ? 'Submitting...'
                            : isGoogleFormsConnected
                              ? 'Submit Feedback'
                              : 'Validate & Prepare Brief'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
