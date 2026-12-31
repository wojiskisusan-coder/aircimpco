import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  CEO_PROFILE,
  CORPORATE_PILLARS,
  PRODUCT_CATEGORIES,
  ProductCategoryKey,
  SITE_CONFIG,
} from '../data/siteConfig';
import { useCatalog } from '../context/CatalogContext';
import { BrandLogo } from '../components/BrandLogo';
import { HeroGlassArchitecture } from '../components/HeroGlassArchitecture';
import {
  EDITORIAL_EASE,
  ImageMaskReveal,
  ParallaxLayer,
  Reveal,
  SpotlightCard,
  SuccessionWords,
} from '../components/MotionPrimitives';
import { NewYearDoodle } from '../components/NewYearDoodle';
import { ProductVisualPlate } from '../components/ProductVisualPlate';
import { Link } from '../components/Router';
import { VerticalReelShowcase } from '../components/VerticalReelShowcase';

export function HomePage() {
  const { products } = useCatalog();
  const [activeCategory, setActiveCategory] = useState<ProductCategoryKey>('all');

  const filteredProducts =
    activeCategory === 'all'
      ? products
      : products.filter((p) => p.categories.includes(activeCategory));

  return (
    <div className="bg-[#f7f8fa] text-[#090a0e]">
      {/* 1. HERO — Light Studio with Interactive 3D Layered Glass Planes */}
      <section className="hero-alabaster-atmosphere relative overflow-hidden pt-28 pb-16 sm:pt-32 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-between lg:pt-36 lg:pb-12">
        <div className="arch-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />

        <NewYearDoodle />

        <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7 space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
              className="flex items-center gap-3.5"
            >
              <BrandLogo variant="mark" tone="dark" className="h-10 shrink-0" />
              <p className="max-w-md text-xs font-medium leading-snug text-[#525966]">
                {SITE_CONFIG.legalName}
              </p>
            </motion.div>

            <h1 className="max-w-[740px] text-[clamp(2.35rem,4.7vw,4.1rem)] font-semibold leading-[1.08] tracking-[-0.032em] text-[#090a0e]">
              <SuccessionWords text="Innovating Future of" delayStart={0.1} stagger={0.05} />{' '}
              <span className="font-serif italic font-medium tracking-[-0.01em]">
                <SuccessionWords
                  text="Software Development"
                  wordClassName="text-outline-silver"
                  delayStart={0.28}
                  stagger={0.06}
                />
              </span>{' '}
              <SuccessionWords text="by Artificial Intelligence." delayStart={0.44} stagger={0.05} />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.72, delay: 0.56, ease: EDITORIAL_EASE }}
              className="max-w-[590px] text-[15px] leading-[1.72] text-[#454b57] sm:text-[17px]"
            >
              {SITE_CONFIG.heroSupport}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.68, ease: EDITORIAL_EASE }}
              className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:items-center sm:gap-4"
            >
              <Link
                to="/technologies"
                className="shimmer-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#090a0e] px-7 py-3 text-[13px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(9,10,14,0.55)] transition-colors duration-200 hover:bg-[#1e222b] whitespace-nowrap"
              >
                <span>Explore Our Technologies</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="liquid-glass-light inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-7 py-3 text-[13px] font-semibold text-[#090a0e] transition-colors duration-200 hover:bg-white whitespace-nowrap"
              >
                <span>Discover AIRCIMPco</span>
              </Link>
            </motion.div>
          </div>

          <div className="lg:col-span-5">
            <ParallaxLayer offset={16}>
              <HeroGlassArchitecture />
            </ParallaxLayer>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.82 }}
          className="relative z-10 mx-auto mt-14 w-full max-w-[1280px] px-6 lg:mt-16"
        >
          <div className="flex flex-col items-start justify-between gap-4 border-t border-[#090a0e]/[0.09] pt-5 text-xs text-[#525966] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono tabular-nums font-medium text-[#090a0e]">
                {String(products.length).padStart(2, '0')} Published Technologies
              </span>
              <span aria-hidden="true" className="text-[#090a0e]/25">
                ·
              </span>
              <span>Live Embedded Web Previews</span>
              <span aria-hidden="true" className="text-[#090a0e]/25">
                ·
              </span>
              <span>Led by {CEO_PROFILE.name}, CEO</span>
            </div>
            <a
              href="#manifesto"
              className="inline-flex items-center gap-2 font-medium text-[#090a0e] transition-colors hover:text-[#525966] whitespace-nowrap"
            >
              <span>Scroll to explore</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* 2. HIGH-CONTRAST OBSIDIAN MANIFESTO INTERLUDE */}
      <section
        id="manifesto"
        className="dark-surface relative overflow-hidden bg-[#090a0e] py-28 text-white md:py-36"
      >
        <div className="obsidian-horizon-arc" aria-hidden="true" />
        <div className="arch-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-6">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <BrandLogo variant="mark" tone="light" className="h-12 opacity-95" />
              <p className="text-xs font-medium tracking-[0.04em] text-zinc-400">
                Corporate Motto &amp; Philosophy
              </p>
              <h2 className="font-serif italic text-[clamp(2.5rem,5vw,4.35rem)] leading-[1.06] tracking-[-0.015em] text-outline-light">
                &ldquo;{SITE_CONFIG.motto}&rdquo;
              </h2>
            </Reveal>

            <Reveal delayMs={120} className="lg:col-span-6 space-y-7">
              <h3 className="text-[clamp(1.65rem,2.6vw,2.35rem)] font-semibold leading-[1.18] tracking-[-0.02em] text-white">
                Beyond Software. Building Intelligent Possibilities.
              </h3>
              <p className="text-[15px] leading-[1.8] text-zinc-300 sm:text-[17px]">
                AIRCIMPco works across artificial intelligence research, software engineering,
                infrastructure integration, and system modernization. Every product in our ecosystem
                is available to preview live and explore directly below.
              </p>
              <div className="h-px w-full bg-white/10 hairline-shimmer hairline-shimmer-light" />
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <Link
                  to="/about"
                  className="shimmer-btn shimmer-btn-light inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-6 py-2.5 text-xs font-semibold text-[#090a0e] transition-colors hover:bg-zinc-200 whitespace-nowrap"
                >
                  <span>Read Corporate Overview</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/technologies"
                  className="text-xs font-medium text-zinc-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white whitespace-nowrap"
                >
                  Explore all {products.length} technologies
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. VERTICAL REEL — Real Live Embedded Product Landing Pages */}
      <VerticalReelShowcase />

      {/* 4. FULL TECHNOLOGY ECOSYSTEM — Live Embedded Previews Across All 8 Products */}
      <section className="relative bg-white py-24 md:py-32">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="flex flex-col gap-8 border-b border-[#090a0e]/[0.09] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
                Technology &amp; Product Portfolio
              </p>
              <h2 className="text-[clamp(2rem,3.4vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#090a0e]">
                Our Technology{' '}
                <span className="font-serif italic font-normal text-platinum-gradient">
                  Ecosystem.
                </span>
              </h2>
              <p className="text-[15px] leading-relaxed text-[#525966]">
                Browse live embedded landing pages across our AI infrastructure, agent harnesses,
                communication tools, and web applications.
              </p>
            </Reveal>

            <Reveal
              delayMs={90}
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[#090a0e]/[0.09] bg-[#f3f5f8] p-1"
            >
              {PRODUCT_CATEGORIES.map((tab) => {
                const selected = activeCategory === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveCategory(tab.key)}
                    className={`relative min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      selected ? 'text-white' : 'text-[#525966] hover:text-[#090a0e]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="home-category-active"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#090a0e] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
            {filteredProducts.map((product, index) => {
              const isFeaturedPair = activeCategory === 'all' && (index === 0 || index === 1);
              const colSpan =
                activeCategory === 'all'
                  ? isFeaturedPair
                    ? 'lg:col-span-6'
                    : 'lg:col-span-4'
                  : filteredProducts.length === 4
                    ? 'lg:col-span-6'
                    : 'lg:col-span-4';

              return (
                <div key={product.id} className={colSpan}>
                  <ImageMaskReveal delayMs={Math.min(index * 40, 240)} className="h-full">
                    <SpotlightCard
                      tone="light"
                      className="border-glow-trace group flex h-full flex-col rounded-2xl border border-[#090a0e]/[0.1] bg-[#fafbfc] transition-all duration-300 hover:-translate-y-1 hover:border-[#090a0e]/25 hover:bg-white hover:shadow-[0_24px_48px_-26px_rgba(9,10,14,0.2)]"
                    >
                      <Link
                        to={`/technologies/${product.slug}`}
                        className="relative z-10 block overflow-hidden border-b border-[#090a0e]/[0.08]"
                      >
                        <ProductVisualPlate
                          product={product}
                          tone={isFeaturedPair && index === 1 ? 'dark' : 'light'}
                          className={
                            isFeaturedPair || filteredProducts.length === 4
                              ? 'aspect-[16/10]'
                              : 'aspect-[4/3]'
                          }
                          compact={!(isFeaturedPair || filteredProducts.length === 4)}
                        />
                      </Link>

                      <div className="relative z-10 flex flex-1 flex-col justify-between p-6">
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2 text-xs text-[#6e7585]">
                            <span className="font-mono tabular-nums font-medium text-[#090a0e]">
                              {product.index}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{product.categoryLabel}</span>
                          </div>
                          <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#090a0e]">
                            <Link
                              to={`/technologies/${product.slug}`}
                              className="transition-colors hover:text-[#525966]"
                            >
                              {product.name}
                            </Link>
                          </h3>
                          <p className="text-sm leading-relaxed text-[#525966]">
                            {product.summary}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#090a0e]/[0.07] pt-4 text-xs">
                          <Link
                            to={`/technologies/${product.slug}`}
                            className="font-medium text-[#525966] transition-colors hover:text-[#090a0e] whitespace-nowrap"
                          >
                            Interactive View
                          </Link>
                          <a
                            href={product.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#090a0e] transition-colors hover:text-[#525966] whitespace-nowrap"
                          >
                            <span>Visit Product</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </SpotlightCard>
                  </ImageMaskReveal>
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#090a0e]/[0.08] pt-8 sm:flex-row sm:items-center">
            <p className="text-xs text-[#525966]">
              Showing {filteredProducts.length} of {products.length} published deployments.
            </p>
            <Link
              to="/technologies"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#090a0e] transition-colors hover:text-[#525966] whitespace-nowrap"
            >
              <span>Open full technology directory</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. CORE DISCIPLINES — Sticky Editorial Rhythm */}
      <section className="border-t border-[#090a0e]/[0.08] bg-[#f3f5f8] py-24 md:py-32">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-32 space-y-5">
              <Reveal>
                <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
                  Engineering Disciplines
                </p>
                <h2 className="mt-3 text-[clamp(1.95rem,3.3vw,2.9rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#090a0e]">
                  Structured Around{' '}
                  <span className="font-serif italic font-normal text-platinum-gradient">
                    Clarity &amp; Durability.
                  </span>
                </h2>
                <p className="mt-4 text-sm leading-[1.75] text-[#525966] sm:text-[15px]">
                  Every initiative inside AIRCIMPco maps to four core pillars represented in our
                  charter: research, collaboration, integration, and migration.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#090a0e]/10 border-t border-b border-[#090a0e]/10">
              {CORPORATE_PILLARS.map((pillar, idx) => (
                <Reveal
                  key={pillar.number}
                  delayMs={idx * 70}
                  className="grid grid-cols-1 gap-3 py-8 sm:grid-cols-12 sm:gap-6 items-baseline"
                >
                  <span className="sm:col-span-2 font-mono text-xs tabular-nums font-medium text-[#525966]">
                    {pillar.number}.
                  </span>
                  <div className="sm:col-span-10 space-y-2">
                    <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#090a0e]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-[1.72] text-[#454b57]">{pillar.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. EXECUTIVE LEADERSHIP — Dedicated CEO Portrait Feature (Mahmud Nil, Monochrome) */}
      <section className="border-t border-[#090a0e]/[0.08] bg-[#f7f8fa] py-24 md:py-32">
        <div className="mx-auto max-w-[1280px] px-6">
          <Reveal>
            <SpotlightCard
              tone="light"
              className="border-glow-trace grid grid-cols-1 overflow-hidden rounded-3xl border border-[#090a0e]/[0.09] bg-white shadow-[0_28px_64px_-34px_rgba(9,10,14,0.2)] lg:grid-cols-12 items-stretch"
            >
              <div className="relative z-10 lg:col-span-5 bg-[#121316]">
                <picture className="block h-full w-full">
                  <source srcSet={CEO_PROFILE.portraitUrl} type="image/webp" />
                  <img
                    src={CEO_PROFILE.portraitFallbackUrl}
                    alt={`${CEO_PROFILE.name}, ${CEO_PROFILE.role} of AIRCIMPco`}
                    className="h-full min-h-[360px] w-full object-cover object-top grayscale contrast-[1.06]"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </picture>
              </div>

              <div className="relative z-10 flex flex-col justify-between p-8 sm:p-12 lg:col-span-7">
                <div className="space-y-6">
                  <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
                    {CEO_PROFILE.department}
                  </p>
                  <div>
                    <h2 className="text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#090a0e]">
                      {CEO_PROFILE.name}
                    </h2>
                    <p className="mt-2 font-serif italic text-xl text-[#525966]">
                      {CEO_PROFILE.role}, {SITE_CONFIG.brandName}
                    </p>
                  </div>
                  <p className="max-w-xl text-[15px] leading-[1.78] text-[#454b57] sm:text-[16px]">
                    {CEO_PROFILE.biography}
                  </p>
                  <blockquote className="border-t border-[#090a0e]/[0.09] pt-6 font-serif italic text-xl leading-snug text-[#090a0e]">
                    &ldquo;{CEO_PROFILE.statement}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/leadership"
                    className="shimmer-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#090a0e] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e222b] whitespace-nowrap"
                  >
                    <span>Executive Profile</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/contact"
                    className="text-xs font-semibold text-[#525966] underline decoration-[#090a0e]/20 underline-offset-4 transition-colors hover:text-[#090a0e]"
                  >
                    Direct Correspondence
                  </Link>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>

      {/* 7. CLOSING CONVERSION BAND — Build With AIRCIMPco */}
      <section className="border-t border-[#090a0e]/[0.08] bg-white py-24 md:py-28">
        <div className="mx-auto max-w-[1280px] px-6">
          <Reveal>
            <div className="dark-surface relative overflow-hidden rounded-3xl bg-[#090a0e] px-8 py-16 text-white sm:px-14 sm:py-20 shadow-[0_36px_80px_-30px_rgba(9,10,14,0.48)]">
              <div className="obsidian-horizon-arc" aria-hidden="true" />
              <div className="arch-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl space-y-4">
                  <p className="text-xs font-medium tracking-[0.04em] text-zinc-400">
                    Build With AIRCIMPco
                  </p>
                  <h2 className="text-[clamp(2rem,3.6vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-white">
                    Have an Idea?{' '}
                    <span className="font-serif italic font-normal text-silver-gradient">
                      Let&rsquo;s Engineer It.
                    </span>
                  </h2>
                  <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-[16px]">
                    Start a structured inquiry across web engineering, AI integration, autonomous
                    agents, API infrastructure, or custom automation.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    to="/build-with-us"
                    className="shimmer-btn shimmer-btn-light inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-[#090a0e] transition-colors hover:bg-zinc-200 whitespace-nowrap"
                  >
                    <span>Discuss Your Project</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[48px] items-center rounded-xl border border-white/20 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                  >
                    Contact
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
