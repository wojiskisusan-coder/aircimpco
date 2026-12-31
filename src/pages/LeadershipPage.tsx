import { ArrowRight } from 'lucide-react';
import { CEO_PROFILE, PRODUCTS, SITE_CONFIG } from '../data/siteConfig';
import { BrandLogo } from '../components/BrandLogo';
import { Reveal, SpotlightCard, SuccessionWords } from '../components/MotionPrimitives';
import { Link } from '../components/Router';

export function LeadershipPage() {
  return (
    <div className="bg-[#f7f8fa] text-[#090a0e]">
      <section className="hero-alabaster-atmosphere relative overflow-hidden px-6 pt-36 pb-16 md:pt-44 md:pb-20">
        <div className="arch-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1280px]">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
              Executive Leadership
            </p>
            <h1 className="text-[clamp(2.25rem,4.5vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#090a0e]">
              <SuccessionWords text="The Leadership Behind" delayStart={0.05} />{' '}
              <span className="font-serif italic font-normal">
                <SuccessionWords
                  text="AIRCIMPco."
                  wordClassName="text-outline-silver"
                  delayStart={0.22}
                />
              </span>
            </h1>
            <p className="max-w-2xl text-[16px] leading-[1.72] text-[#454b57]">
              Guiding AIRCIMPco’s vision across artificial intelligence research, modern software
              development, and digital infrastructure.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-[1280px]">
          <Reveal>
            <SpotlightCard
              tone="light"
              className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#090a0e]/[0.09] bg-white shadow-[0_32px_72px_-38px_rgba(9,10,14,0.22)] lg:grid-cols-12 items-stretch"
            >
              {/* Monochrome Studio Portrait */}
              <div className="relative z-10 lg:col-span-5 bg-[#121316]">
                <picture className="block h-full w-full">
                  <source srcSet={CEO_PROFILE.portraitUrl} type="image/webp" />
                  <img
                    src={CEO_PROFILE.portraitFallbackUrl}
                    alt={`${CEO_PROFILE.name}, ${CEO_PROFILE.role} of ${SITE_CONFIG.brandName}`}
                    className="h-full min-h-[400px] w-full object-cover object-top grayscale contrast-[1.08]"
                    referrerPolicy="no-referrer"
                  />
                </picture>
              </div>

              {/* Executive Monograph */}
              <div className="relative z-10 flex flex-col justify-between p-8 sm:p-12 lg:col-span-7 lg:p-14">
                <div className="space-y-7">
                  <div className="flex items-center justify-between gap-4 border-b border-[#090a0e]/[0.08] pb-5">
                    <span className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
                      {CEO_PROFILE.department}
                    </span>
                    <BrandLogo variant="mark" tone="dark" className="h-7 opacity-80" />
                  </div>

                  <div>
                    <h2 className="text-[clamp(2.25rem,3.8vw,3.35rem)] font-semibold leading-[1.06] tracking-[-0.028em] text-[#090a0e]">
                      {CEO_PROFILE.name}
                    </h2>
                    <p className="mt-2 font-serif italic text-2xl text-[#525966]">
                      {CEO_PROFILE.role}
                    </p>
                    <p className="mt-2 text-xs text-[#6e7585]">{SITE_CONFIG.legalName}</p>
                  </div>

                  <p className="text-[16px] leading-[1.8] text-[#3a404c]">
                    {CEO_PROFILE.biography}
                  </p>

                  <blockquote className="rounded-2xl border border-[#090a0e]/[0.08] bg-[#f7f8fa] px-6 py-5 font-serif italic text-xl leading-relaxed text-[#090a0e]">
                    &ldquo;{CEO_PROFILE.statement}&rdquo;
                  </blockquote>

                  <div className="space-y-3 pt-2">
                    <p className="text-xs font-semibold tracking-[0.03em] text-[#6e7585]">
                      Primary Focus Areas
                    </p>
                    <ul className="grid grid-cols-1 gap-2.5 text-sm font-medium text-[#252932] sm:grid-cols-2">
                      {CEO_PROFILE.focusAreas.map((area, idx) => (
                        <li
                          key={area}
                          className="flex items-baseline gap-2.5 border-b border-[#090a0e]/[0.06] pb-2"
                        >
                          <span className="font-mono text-[11px] tabular-nums text-[#6e7585]">
                            0{idx + 1}.
                          </span>
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-[#090a0e]/[0.08] pt-6">
                  <Link
                    to="/technologies"
                    className="shimmer-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#090a0e] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e222b] whitespace-nowrap"
                  >
                    <span>View {PRODUCTS.length} Published Products</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[#090a0e]/15 bg-white px-6 py-2.5 text-xs font-semibold text-[#090a0e] transition-colors hover:bg-[#f3f5f8] whitespace-nowrap"
                  >
                    Corporate Inquiry
                  </Link>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
