import { ArrowRight } from 'lucide-react';
import { CORPORATE_PILLARS, SITE_CONFIG } from '../data/siteConfig';
import { BrandLogo } from '../components/BrandLogo';
import { Reveal, SpotlightCard, SuccessionWords } from '../components/MotionPrimitives';
import { Link } from '../components/Router';

export function AboutPage() {
  return (
    <div className="bg-[#f7f8fa] text-[#090a0e]">
      {/* Studio Light Header */}
      <section className="hero-alabaster-atmosphere relative overflow-hidden px-6 pt-36 pb-20 md:pt-44 md:pb-24">
        <div className="arch-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1260px]">
          <div className="max-w-4xl space-y-6">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
              About {SITE_CONFIG.brandName}
            </p>
            <h1 className="text-[clamp(2.35rem,4.6vw,4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#090a0e]">
              <SuccessionWords text="Beyond Software." delayStart={0.06} />{' '}
              <span className="font-serif italic font-normal">
                <SuccessionWords
                  text="Building Intelligent Possibilities."
                  wordClassName="text-outline-silver"
                  delayStart={0.22}
                />
              </span>
            </h1>
            <p className="max-w-2xl text-[16px] leading-[1.72] text-[#454b57] sm:text-[18px]">
              {SITE_CONFIG.legalName} We operate as an independent technology organization focused
              on artificial intelligence, software engineering, system integration, and digital
              infrastructure.
            </p>
          </div>
        </div>
      </section>

      {/* High-Contrast Obsidian Motto Band */}
      <section className="dark-surface relative overflow-hidden bg-[#090a0e] py-20 text-white md:py-24">
        <div className="obsidian-horizon-arc" aria-hidden="true" />
        <div className="relative z-10 mx-auto flex max-w-[1260px] flex-col items-start justify-between gap-8 px-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <p className="text-xs font-medium tracking-[0.04em] text-zinc-400">Company Motto</p>
            <p className="font-serif italic text-[clamp(2.2rem,4.2vw,3.6rem)] leading-tight text-outline-light">
              &ldquo;{SITE_CONFIG.motto}&rdquo;
            </p>
          </div>
          <BrandLogo variant="full" tone="light" className="h-9 sm:h-11 opacity-95" />
        </div>
      </section>

      {/* Editorial Charter Grid */}
      <section className="bg-white py-24 md:py-28">
        <div className="mx-auto max-w-[1260px] px-6">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <Reveal className="lg:col-span-4 lg:sticky lg:top-32 space-y-6 h-fit">
              <BrandLogo variant="full" tone="dark" className="h-7" />
              <div className="space-y-2 border-t border-[#090a0e]/10 pt-6">
                <p className="text-xs font-medium text-[#6e7585]">Registered Identity</p>
                <p className="text-sm leading-relaxed text-[#252932]">{SITE_CONFIG.legalName}</p>
              </div>
              <div className="space-y-2 border-t border-[#090a0e]/10 pt-6">
                <p className="text-xs font-medium text-[#6e7585]">Primary Brand Statement</p>
                <p className="text-sm leading-relaxed text-[#252932]">{SITE_CONFIG.headline}</p>
              </div>
            </Reveal>

            <div className="lg:col-span-8 divide-y divide-[#090a0e]/10">
              <Reveal className="pb-12 space-y-4">
                <span className="font-mono text-xs text-[#6e7585]">01.</span>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#090a0e]">
                  Our Vision
                </h2>
                <p className="text-[16px] leading-[1.78] text-[#454b57]">
                  To contribute to a future where software systems are thoughtfully engineered
                  alongside artificial intelligence—reducing friction in everyday work, clarifying
                  complex technical processes, and opening practical software capabilities to a
                  broader range of builders and organizations.
                </p>
              </Reveal>

              <Reveal delayMs={80} className="py-12 space-y-4">
                <span className="font-mono text-xs text-[#6e7585]">02.</span>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#090a0e]">
                  Our Mission
                </h2>
                <p className="text-[16px] leading-[1.78] text-[#454b57]">
                  To research, build, integrate, and maintain reliable software products and AI
                  infrastructure. Every release in our portfolio is grounded in real utility, clear
                  boundaries, and transparent communication about what is live and what remains in
                  development.
                </p>
              </Reveal>

              <Reveal delayMs={120} className="pt-12 space-y-4">
                <span className="font-mono text-xs text-[#6e7585]">03.</span>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#090a0e]">
                  Our Philosophy
                </h2>
                <p className="text-[16px] leading-[1.78] text-[#454b57]">
                  Good technology does not rely on hype or inflated numbers. Guided by curiosity
                  and engineering discipline, AIRCIMPco favors durable architectures, clean user
                  experiences, and honest disclosure over unverified claims or manufactured
                  corporate milestones.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Core Disciplines */}
      <section className="border-t border-[#090a0e]/[0.08] bg-[#f3f5f8] px-6 py-24 md:py-28">
        <div className="mx-auto max-w-[1260px]">
          <Reveal className="mb-14 max-w-xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
              Research &amp; Engineering
            </p>
            <h2 className="text-[clamp(1.85rem,3vw,2.65rem)] font-semibold tracking-[-0.025em] text-[#090a0e]">
              How AIRCIMPco Works
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {CORPORATE_PILLARS.map((pillar, index) => (
              <Reveal key={pillar.number} delayMs={index * 60}>
                <SpotlightCard
                  tone="light"
                  className="flex h-full flex-col gap-3 rounded-2xl border border-[#090a0e]/[0.09] bg-white p-8 shadow-[0_18px_46px_-34px_rgba(9,10,14,0.16)]"
                >
                  <span className="relative z-10 font-mono text-xs tabular-nums text-[#6e7585]">
                    {pillar.number}.
                  </span>
                  <h3 className="relative z-10 text-xl font-semibold tracking-[-0.015em] text-[#090a0e]">
                    {pillar.title}
                  </h3>
                  <p className="relative z-10 text-sm leading-[1.75] text-[#454b57]">
                    {pillar.body}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>

          <Reveal
            delayMs={140}
            className="mt-14 rounded-2xl border border-[#090a0e]/[0.09] bg-white p-8 sm:p-10 shadow-[0_18px_46px_-34px_rgba(9,10,14,0.14)]"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <h3 className="text-lg font-semibold text-[#090a0e]">Corporate Transparency</h3>
                <p className="text-sm leading-relaxed text-[#525966]">
                  AIRCIMPco publishes verified organizational statements, live software
                  deployments, and confirmed leadership profiles—keeping this corporate record
                  free of unverified claims or placeholder data.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  to="/technologies"
                  className="shimmer-btn inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#090a0e] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e222b] whitespace-nowrap"
                >
                  <span>Explore Technologies</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/leadership"
                  className="inline-flex min-h-[42px] items-center rounded-xl border border-[#090a0e]/15 bg-white px-5 py-2 text-xs font-semibold text-[#090a0e] transition-colors hover:bg-[#f3f5f8] whitespace-nowrap"
                >
                  View Leadership
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
