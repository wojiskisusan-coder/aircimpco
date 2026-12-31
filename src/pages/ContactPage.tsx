import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronDown, Mail } from 'lucide-react';
import { CONTACT_DEPARTMENTS, SITE_CONFIG } from '../data/siteConfig';
import {
  formatBriefText,
  SubmissionResult,
  submitJsonInquiry,
} from '../services/formIntegration';
import { BriefFallbackPanel } from '../components/BriefFallbackPanel';
import { EDITORIAL_EASE, Reveal, SuccessionWords } from '../components/MotionPrimitives';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const CONTACT_FAQ = [
  {
    q: 'How can I explore AIRCIMPco’s live software products?',
    a: 'Every published web product is available inside the Technologies directory with a live embedded landing page preview, interactive full-page showcase, and direct launch link.',
  },
  {
    q: 'Does submitting a project inquiry guarantee acceptance?',
    a: 'No. Build With AIRCIMPco submissions are initial scoping inquiries only and do not constitute binding pricing, project acceptance, or delivery commitments.',
  },
  {
    q: 'Who currently leads AIRCIMPco?',
    a: 'Mahmud Nil serves as Chief Executive Officer, overseeing product direction, software engineering standards, and the organization’s technology ecosystem.',
  },
  {
    q: 'How are inquiry briefs handled on this site?',
    a: 'Validated inquiries can be copied to your clipboard or downloaded as a clean text brief directly from the submission summary panel until automated email routing is enabled.',
  },
];

export function ContactPage() {
  const [department, setDepartment] = useState(CONTACT_DEPARTMENTS[0].key);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeDepartment = CONTACT_DEPARTMENTS.find((d) => d.key === department)!;
  const officialEmail = SITE_CONFIG.integrations.officialEmail;

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Please enter your name.';
    if (!email.trim()) {
      next.email = 'Please provide a reply email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 15) {
      next.message = 'Please include at least 15 characters in your message.';
    }
    return next;
  };

  const buildFormattedBrief = () =>
    formatBriefText('Corporate Contact Inquiry', [
      ['Inquiry Routing', activeDepartment.label],
      ['Name', name],
      ['Email Address', email],
      ['Organization', organization],
      ['Message', message],
    ]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const outcome = await submitJsonInquiry(
      SITE_CONFIG.integrations.contactInquiryEndpoint,
      {
        department: activeDepartment.label,
        name: name.trim(),
        email: email.trim(),
        organization: organization.trim(),
        message: message.trim(),
      },
      'corporate contact inquiries'
    );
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
              Contact &amp; Corporate Inquiry
            </p>
            <h1 className="text-[clamp(2.25rem,4.5vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#090a0e]">
              <SuccessionWords text="Direct" delayStart={0.05} />{' '}
              <span className="font-serif italic font-normal">
                <SuccessionWords
                  text="Correspondence."
                  wordClassName="text-outline-silver"
                  delayStart={0.18}
                />
              </span>
            </h1>
            <p className="max-w-2xl text-[16px] leading-[1.72] text-[#454b57]">
              Reach out regarding general inquiries, business collaborations, software development,
              or technical support for any published AIRCIMPco platform.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 pb-20 md:pb-24">
        <div className="mx-auto max-w-[1260px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <Reveal className="lg:col-span-4 space-y-6">
              <div className="liquid-glass-light rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#525966]">
                  <Mail className="h-4 w-4 text-[#090a0e]" />
                  <span>Official Inquiry Email</span>
                </div>
                {officialEmail ? (
                  <a
                    href={`mailto:${officialEmail}`}
                    className="block text-base font-semibold text-[#090a0e] hover:underline break-all"
                  >
                    {officialEmail}
                  </a>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-[#090a0e]">Direct Brief Workflow</p>
                    <p className="text-xs leading-relaxed text-[#525966]">
                      Use the correspondence form to prepare a validated inquiry brief ready to
                      copy or download as a clean text summary.
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#090a0e]/[0.09] bg-white p-6 space-y-3">
                <h2 className="text-xs font-semibold tracking-[0.03em] text-[#090a0e]">
                  Social &amp; Professional Channels
                </h2>
                <ul className="divide-y divide-[#090a0e]/[0.07]">
                  {SITE_CONFIG.socialLinks.map((slot) => (
                    <li
                      key={slot.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <span className="font-medium text-[#252932]">{slot.platform}</span>
                      {slot.url ? (
                        <a
                          href={slot.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#090a0e] hover:text-[#525966]"
                        >
                          <span>Visit</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-[#7b8291]">Coming soon</span>
                      )}
                    </li>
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
                    downloadFilename={`aircimpco-contact-${department}.txt`}
                    onReset={() => setResult(null)}
                  />
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div className="space-y-3">
                      <span className="block text-xs font-semibold text-[#090a0e]">
                        Inquiry Routing
                      </span>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {CONTACT_DEPARTMENTS.map((dept) => {
                          const active = department === dept.key;
                          return (
                            <button
                              key={dept.key}
                              type="button"
                              onClick={() => setDepartment(dept.key)}
                              className={`rounded-xl border p-4 text-left transition-all ${
                                active
                                  ? 'border-[#090a0e] bg-[#090a0e]/[0.04] text-[#090a0e]'
                                  : 'border-[#090a0e]/10 bg-[#f7f8fa] text-[#525966] hover:border-[#090a0e]/28 hover:text-[#090a0e]'
                              }`}
                            >
                              <p className="text-xs font-semibold text-[#090a0e]">{dept.label}</p>
                              <p className="mt-1 text-[11px] leading-relaxed text-[#525966]">
                                {dept.description}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="cnt-name" className="block text-xs font-semibold text-[#090a0e]">
                          Full Name *
                        </label>
                        <input
                          id="cnt-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                        />
                        {errors.name && (
                          <p className="text-xs font-medium text-[#090a0e]">{errors.name}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="cnt-email" className="block text-xs font-semibold text-[#090a0e]">
                          Email Address *
                        </label>
                        <input
                          id="cnt-email"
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
                      <label htmlFor="cnt-org" className="block text-xs font-semibold text-[#090a0e]">
                        Organization (Optional)
                      </label>
                      <input
                        id="cnt-org"
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Company, team, or institution"
                        className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="cnt-message" className="block text-xs font-semibold text-[#090a0e]">
                        Message *
                      </label>
                      <textarea
                        id="cnt-message"
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can AIRCIMPco assist you?"
                        className="w-full rounded-xl border border-[#090a0e]/12 bg-[#f7f8fa] px-4 py-3 text-sm leading-relaxed text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/55 focus:bg-white"
                      />
                      {errors.message && (
                        <p className="text-xs font-medium text-[#090a0e]">{errors.message}</p>
                      )}
                    </div>

                    <div className="flex flex-col gap-4 border-t border-[#090a0e]/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-[#6e7585]">
                        {SITE_CONFIG.integrations.contactInquiryEndpoint
                          ? 'Messages route directly to AIRCIMPco.'
                          : 'Validated drafts export cleanly as a copyable or downloadable brief.'}
                      </p>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="shimmer-btn inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#090a0e] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e222b] disabled:opacity-60 whitespace-nowrap"
                      >
                        <span>
                          {submitting
                            ? 'Sending...'
                            : SITE_CONFIG.integrations.contactInquiryEndpoint
                              ? 'Send Message'
                              : 'Prepare Message Brief'}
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

      {/* Practical FAQ Accordion */}
      <section className="border-t border-[#090a0e]/[0.08] bg-white px-6 py-24">
        <div className="mx-auto max-w-[920px]">
          <Reveal className="mb-10 space-y-2 text-center">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
              Frequently Asked Questions
            </p>
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#090a0e]">
              Common Questions
            </h2>
          </Reveal>

          <div className="divide-y divide-[#090a0e]/10 border-t border-b border-[#090a0e]/10">
            {CONTACT_FAQ.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="text-sm font-semibold text-[#090a0e] sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#525966] transition-transform duration-300 ${
                        open ? 'rotate-180 text-[#090a0e]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm leading-[1.75] text-[#525966]">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
