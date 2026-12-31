import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Paperclip, X } from 'lucide-react';
import {
  BUILD_PROJECT_CATEGORIES,
  BUILD_SCOPES,
  SITE_CONFIG,
} from '../data/siteConfig';
import {
  formatBriefText,
  SubmissionResult,
} from '../services/formIntegration';
import { submitProjectInquiryToFirestore } from '../services/firestoreService';
import { BriefFallbackPanel } from '../components/BriefFallbackPanel';
import { EDITORIAL_EASE, Reveal, SuccessionWords } from '../components/MotionPrimitives';

interface FormErrors {
  name?: string;
  email?: string;
  projectTitle?: string;
  description?: string;
}

const STEPS = [
  { id: 1, label: 'Category & Scope' },
  { id: 2, label: 'Identity & Concept' },
  { id: 3, label: 'Notes & Review' },
];

export function BuildWithUsPage() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [category, setCategory] = useState(BUILD_PROJECT_CATEGORIES[0]);
  const [scope, setScope] = useState(BUILD_SCOPES[0]);
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const endpointConfigured = true;

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachedFiles((prev) => Array.from(new Set([...prev, ...files.map((f) => f.name)])));
  };

  const removeFile = (filename: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f !== filename));
  };

  const validateStep2 = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Please enter your name or organization.';
    if (!email.trim()) {
      next.email = 'Please provide a contact email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!projectTitle.trim()) next.projectTitle = 'Please provide a concise project title.';
    if (description.trim().length < 20) {
      next.description = 'Please summarize your project in at least 20 characters.';
    }
    return next;
  };

  const handleNextStep = () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (step === 2) {
      const validationErrors = validateStep2();
      setErrors(validationErrors);
      if (Object.keys(validationErrors).length === 0) {
        setStep(3);
      }
    }
  };

  const buildFormattedBrief = () =>
    formatBriefText('Project Engineering Inquiry', [
      ['Name / Organization', name],
      ['Email Address', email],
      ['Project Title', projectTitle],
      ['Project Category', category],
      ['Estimated Scope', scope],
      ['Project Description', description],
      ['Technical Requirements', requirements],
      ['Referenced Attachments (local filenames only)', attachedFiles.join(', ')],
    ]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validateStep2();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      const submissionId = await submitProjectInquiryToFirestore({
        name: name.trim(),
        email: email.trim(),
        projectTitle: projectTitle.trim(),
        category,
        scope,
        description: description.trim(),
        requirements: requirements.trim(),
        attachedFileNames: attachedFiles,
      });
      setResult({
        status: 'submitted',
        message: `Your project brief has been received and stored securely for review (Reference ID: ${submissionId.slice(0, 8).toUpperCase()}).`,
      });
    } catch {
      setResult({
        status: 'error',
        message:
          'We could not confirm delivery right now. Your project brief is preserved below — please copy or download it so nothing is lost.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f7f8fa] text-[#090a0e]">
      <section className="hero-alabaster-atmosphere relative overflow-hidden px-6 pt-36 pb-16 md:pt-44 md:pb-20">
        <div className="arch-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1260px]">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
              Build With AIRCIMPco
            </p>
            <h1 className="text-[clamp(2.25rem,4.5vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#090a0e]">
              <SuccessionWords text="Have an Idea?" delayStart={0.05} />{' '}
              <span className="font-serif italic font-normal">
                <SuccessionWords
                  text="Let's Engineer It."
                  wordClassName="text-outline-silver"
                  delayStart={0.22}
                />
              </span>
            </h1>
            <p className="max-w-2xl text-[16px] leading-[1.72] text-[#454b57]">
              Structure a clear engineering inquiry across web software, AI integration, agents,
              infrastructure, or custom automation. Submissions serve as non-binding inquiries.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 md:pb-32">
        <div className="mx-auto max-w-[1260px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            {/* Multi-Step Studio Form */}
            <Reveal className="lg:col-span-8">
              <div className="rounded-3xl border border-[#090a0e]/[0.09] bg-white p-6 shadow-[0_24px_60px_-34px_rgba(9,10,14,0.16)] sm:p-10">
                {!result && (
                  <div className="mb-8 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      {STEPS.map((s) => {
                        const completed = step > s.id;
                        const active = step === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              if (s.id < step) setStep(s.id);
                            }}
                            className={`flex flex-1 items-center gap-2.5 text-left ${
                              s.id <= step ? 'cursor-pointer' : 'cursor-default'
                            }`}
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-medium transition-colors ${
                                active
                                  ? 'bg-[#090a0e] text-white'
                                  : completed
                                    ? 'bg-[#090a0e]/10 text-[#090a0e]'
                                    : 'bg-[#f3f5f8] text-[#7b8291]'
                              }`}
                            >
                              {completed ? <Check className="h-3.5 w-3.5" /> : s.id}
                            </span>
                            <span
                              className={`hidden text-xs font-medium sm:inline ${
                                active ? 'text-[#090a0e]' : 'text-[#6e7585]'
                              }`}
                            >
                              {s.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#eef0f4]">
                      <motion.div
                        className="h-full bg-[#090a0e]"
                        animate={{ width: `${(step / STEPS.length) * 100}%` }}
                        transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                      />
                    </div>
                  </div>
                )}

                {result ? (
                  <BriefFallbackPanel
                    result={result}
                    formattedBrief={buildFormattedBrief()}
                    downloadFilename={`aircimpco-project-inquiry-${projectTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'brief'}.txt`}
                    onReset={() => setResult(null)}
                  />
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <AnimatePresence mode="wait">
                      {step === 1 && (
                        <motion.div
                          key="step-1"
                          initial={{ opacity: 0, x: 16 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -16 }}
                          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                          className="space-y-8"
                        >
                          <div className="space-y-3">
                            <span className="block text-sm font-semibold text-[#090a0e]">
                              Select Project Category
                            </span>
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              {BUILD_PROJECT_CATEGORIES.map((item) => {
                                const active = category === item;
                                return (
                                  <button
                                    key={item}
                                    type="button"
                                    onClick={() => setCategory(item)}
                                    className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium transition-all ${
                                      active
                                        ? 'border-[#090a0e] bg-[#090a0e] text-white shadow-sm'
                                        : 'border-[#090a0e]/10 bg-[#f7f8fa] text-[#252932] hover:border-[#090a0e]/30 hover:bg-white'
                                    }`}
                                  >
                                    <span>{item}</span>
                                    {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <span className="block text-sm font-semibold text-[#090a0e]">
                              Estimated Scope
                            </span>
                            <div className="space-y-2">
                              {BUILD_SCOPES.map((item) => {
                                const active = scope === item;
                                return (
                                  <button
                                    key={item}
                                    type="button"
                                    onClick={() => setScope(item)}
                                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium transition-all ${
                                      active
                                        ? 'border-[#090a0e] bg-[#090a0e]/[0.05] text-[#090a0e]'
                                        : 'border-[#090a0e]/10 bg-white text-[#525966] hover:border-[#090a0e]/25 hover:text-[#090a0e]'
                                    }`}
                                  >
                                    <span>{item}</span>
                                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#090a0e]" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {step === 2 && (
                        <motion.div
                          key="step-2"
                          initial={{ opacity: 0, x: 16 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -16 }}
                          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                          className="space-y-6"
                        >
                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div className="space-y-2">
                              <label htmlFor="bwu-name" className="block text-xs font-semibold text-[#090a0e]">
                                Personal or Business Name *
                              </label>
                              <input
                                id="bwu-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your full name or organization"
                                className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                              />
                              {errors.name && <p className="text-xs text-[#090a0e] font-medium">{errors.name}</p>}
                            </div>

                            <div className="space-y-2">
                              <label htmlFor="bwu-email" className="block text-xs font-semibold text-[#090a0e]">
                                Email Address *
                              </label>
                              <input
                                id="bwu-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@organization.com"
                                className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                              />
                              {errors.email && <p className="text-xs text-[#090a0e] font-medium">{errors.email}</p>}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="bwu-title" className="block text-xs font-semibold text-[#090a0e]">
                              Project Title *
                            </label>
                            <input
                              id="bwu-title"
                              type="text"
                              value={projectTitle}
                              onChange={(e) => setProjectTitle(e.target.value)}
                              placeholder="Working title for the software or system"
                              className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                            />
                            {errors.projectTitle && (
                              <p className="text-xs text-[#090a0e] font-medium">{errors.projectTitle}</p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <label htmlFor="bwu-description" className="block text-xs font-semibold text-[#090a0e]">
                              Project Description *
                            </label>
                            <textarea
                              id="bwu-description"
                              rows={5}
                              value={description}
                              onChange={(e) => setDescription(e.target.value)}
                              placeholder="Describe the problem you are solving, target users, and intended outcome."
                              className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm leading-relaxed text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                            />
                            {errors.description && (
                              <p className="text-xs text-[#090a0e] font-medium">{errors.description}</p>
                            )}
                          </div>
                        </motion.div>
                      )}

                      {step === 3 && (
                        <motion.div
                          key="step-3"
                          initial={{ opacity: 0, x: 16 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -16 }}
                          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                          className="space-y-6"
                        >
                          <div className="space-y-2">
                            <label htmlFor="bwu-requirements" className="block text-xs font-semibold text-[#090a0e]">
                              Technical Requirements &amp; Notes (Optional)
                            </label>
                            <textarea
                              id="bwu-requirements"
                              rows={4}
                              value={requirements}
                              onChange={(e) => setRequirements(e.target.value)}
                              placeholder="Preferred stack, integrations, API constraints, or migration details."
                              className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm leading-relaxed text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                            />
                          </div>

                          <div className="space-y-3">
                            <span className="block text-xs font-semibold text-[#090a0e]">
                              Reference Attachments (Optional — filenames logged locally)
                            </span>
                            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#090a0e]/18 bg-[#f7f8fa] px-4 py-5 text-xs text-[#525966] transition-colors hover:border-[#090a0e]/40 hover:text-[#090a0e]">
                              <Paperclip className="h-4 w-4" />
                              <span>Select supporting documents to reference in your brief</span>
                              <input
                                type="file"
                                multiple
                                onChange={handleFileSelect}
                                className="sr-only"
                              />
                            </label>
                            {attachedFiles.length > 0 && (
                              <ul className="space-y-1.5">
                                {attachedFiles.map((file) => (
                                  <li
                                    key={file}
                                    className="flex items-center justify-between rounded-lg border border-[#090a0e]/10 bg-[#f7f8fa] px-3 py-2 text-xs text-[#252932]"
                                  >
                                    <span className="truncate">{file}</span>
                                    <button
                                      type="button"
                                      onClick={() => removeFile(file)}
                                      aria-label={`Remove ${file}`}
                                      className="ml-2 text-[#6e7585] hover:text-[#090a0e]"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                            <p className="text-[11px] text-[#6e7585]">
                              Selected filenames are included directly inside your exported project
                              brief for easy reference when sharing supporting documents.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Footer Controls */}
                    <div className="mt-10 flex flex-col gap-4 border-t border-[#090a0e]/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      {step > 1 ? (
                        <button
                          type="button"
                          onClick={() => setStep((s) => s - 1)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#090a0e]/15 px-5 py-2 text-xs font-semibold text-[#090a0e] hover:bg-[#f3f5f8]"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          <span>Previous Step</span>
                        </button>
                      ) : (
                        <p className="text-xs text-[#6e7585]">
                          Inquiries are non-binding and do not guarantee acceptance.
                        </p>
                      )}

                      {step < 3 ? (
                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="shimmer-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#090a0e] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e222b] whitespace-nowrap"
                        >
                          <span>Continue</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={submitting}
                          className="shimmer-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#090a0e] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e222b] disabled:opacity-60 whitespace-nowrap"
                        >
                          <span>{submitting ? 'Preparing...' : 'Discuss Your Project'}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </Reveal>

            {/* Live Brief Summary Sidebar */}
            <Reveal delayMs={100} className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
              <div className="liquid-glass-light rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#090a0e]/[0.08] pb-3">
                  <h2 className="text-xs font-semibold tracking-[0.03em] text-[#090a0e]">
                    Live Brief Summary
                  </h2>
                  <span className="font-mono text-[11px] tabular-nums text-[#6e7585]">
                    Step {step} / 3
                  </span>
                </div>

                <dl className="space-y-4 text-xs">
                  <div>
                    <dt className="text-[#6e7585]">Category</dt>
                    <dd className="mt-0.5 font-semibold text-[#090a0e]">{category}</dd>
                  </div>
                  <div>
                    <dt className="text-[#6e7585]">Scope</dt>
                    <dd className="mt-0.5 font-medium text-[#252932]">{scope}</dd>
                  </div>
                  {projectTitle && (
                    <div>
                      <dt className="text-[#6e7585]">Project Title</dt>
                      <dd className="mt-0.5 font-medium text-[#090a0e]">{projectTitle}</dd>
                    </div>
                  )}
                  {name && (
                    <div>
                      <dt className="text-[#6e7585]">Sender</dt>
                      <dd className="mt-0.5 text-[#252932]">
                        {name}
                        {email ? ` (${email})` : ''}
                      </dd>
                    </div>
                  )}
                  {attachedFiles.length > 0 && (
                    <div>
                      <dt className="text-[#6e7585]">Referenced Files</dt>
                      <dd className="mt-0.5 font-mono text-[11px] text-[#252932]">
                        {attachedFiles.length} file(s) listed
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="border-t border-[#090a0e]/[0.08] pt-4">
                  <p className="text-[11px] font-semibold text-[#090a0e]">Brief Delivery</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#525966]">
                    {endpointConfigured
                      ? 'Direct delivery is active for incoming project inquiries.'
                      : 'Completing this form generates a formatted brief ready to copy or download as a .txt document.'}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
