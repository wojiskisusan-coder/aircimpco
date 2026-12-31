import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Lock, MousePointerClick } from 'lucide-react';
import { ProductItem } from '../data/siteConfig';
import { useCatalog } from '../context/CatalogContext';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { ProductVisualPlate } from './ProductVisualPlate';
import { Link } from './Router';

const FEATURED_SLUGS = [
  'opencimpco-api-gateway',
  'cortex-chats',
  'cortex-agent-development-platform',
  'opencimpco-ai-builder',
];

/**
 * Scroll-linked Vertical Reel Transition (VRT) showcasing the ACTUAL live embedded
 * landing pages of four flagship AIRCIMPco deployments with optional interactive browse mode.
 */
export function VerticalReelShowcase() {
  const { products } = useCatalog();
  const featuredMatches: ProductItem[] = FEATURED_SLUGS.map((slug) =>
    products.find((p) => p.slug === slug)
  ).filter(Boolean) as ProductItem[];
  const reelProducts: ProductItem[] =
    featuredMatches.length > 0 ? featuredMatches : products.slice(0, 4);

  const [activeIndex, setActiveIndex] = useState(0);
  const [interactive, setInteractive] = useState(false);
  const trackRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sectionRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start center', 'end center'],
  });
  const railHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  useEffect(() => {
    setInteractive(false);
  }, [activeIndex]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-reel-index');
            if (idxAttr !== null) {
              setActiveIndex(Number(idxAttr));
            }
          }
        }
      },
      { rootMargin: '-36% 0px -36% 0px', threshold: 0.1 }
    );

    trackRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  const activeProduct = reelProducts[activeIndex] ?? reelProducts[0];

  const handleSelect = (idx: number) => {
    setActiveIndex(idx);
    const target = trackRefs.current[idx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative border-b border-[#090a0e]/[0.08] bg-[#f7f8fa] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="mb-14 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
              Live Product Showcase Reel
            </p>
            <h2 className="text-[clamp(2rem,3.6vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#090a0e]">
              Real Deployments in{' '}
              <span className="font-serif italic font-normal text-platinum-gradient">
                Vertical Reel.
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#525966]">
            Scroll to step through live embedded landing pages from four flagship platforms, or
            enable interactive mode to browse directly inside the frame.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left Vertical Chapter Track */}
          <div className="relative lg:col-span-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-0 hidden w-[2px] bg-[#090a0e]/[0.08] lg:block"
            >
              <motion.div
                style={{ height: railHeight }}
                className="w-full bg-[#090a0e] origin-top"
              />
            </div>

            <div className="space-y-4 lg:space-y-0 lg:pl-7">
              {reelProducts.map((product, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={product.id}
                    ref={(el) => {
                      trackRefs.current[idx] = el;
                    }}
                    data-reel-index={idx}
                    className={`border-b border-[#090a0e]/[0.08] py-6 transition-opacity duration-300 lg:py-12 ${
                      isActive ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(idx)}
                      className="w-full text-left space-y-2.5"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#525966]">
                        <span className="font-mono tabular-nums font-medium text-[#090a0e]">
                          {product.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{product.categoryLabel}</span>
                      </div>
                      <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[#090a0e] sm:text-[24px]">
                        {product.name}
                      </h3>
                      <p className="text-sm leading-[1.68] text-[#525966]">{product.summary}</p>
                    </button>

                    <div className="mt-4 flex flex-wrap items-center gap-5 text-xs">
                      <Link
                        to={`/technologies/${product.slug}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#090a0e] transition-colors hover:text-[#525966]"
                      >
                        <span>Open Full Showcase</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <a
                        href={product.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#525966] transition-colors hover:text-[#090a0e]"
                      >
                        <span>Launch</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sticky Live Embedded Viewport Stage */}
          <div className="lg:col-span-8 lg:sticky lg:top-24">
            <div className="liquid-glass-light border-glow-trace overflow-hidden rounded-3xl p-4 sm:p-5">
              {/* Switcher Toolbar */}
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1">
                  {reelProducts.map((p, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelect(idx)}
                        aria-label={`Preview ${p.name}`}
                        className={`relative rounded-lg px-2.5 py-1.5 font-mono text-[11px] tabular-nums transition-colors ${
                          active ? 'text-white' : 'text-[#525966] hover:text-[#090a0e]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="reel-chapter-pill"
                            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#090a0e]"
                          />
                        )}
                        <span className="relative z-10">{p.index}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInteractive((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      interactive
                        ? 'border-[#090a0e] bg-[#090a0e] text-white'
                        : 'border-[#090a0e]/12 bg-white text-[#090a0e] hover:bg-[#f3f5f8]'
                    }`}
                  >
                    {interactive ? (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Exit Live Mode</span>
                      </>
                    ) : (
                      <>
                        <MousePointerClick className="h-3 w-3" />
                        <span>Interact Live</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Embedded Viewport */}
              <div className="relative overflow-hidden rounded-2xl border border-[#090a0e]/10 bg-white shadow-[0_14px_36px_-22px_rgba(9,10,14,0.2)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProduct.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                  >
                    <ProductVisualPlate
                      product={activeProduct}
                      interactive={interactive}
                      className="aspect-[16/10]"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Reel Meta Footer */}
              <div className="mt-4 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#090a0e]">
                    {activeProduct.name}
                  </p>
                  <p className="truncate text-xs text-[#525966]">
                    {activeProduct.architectureFocus.join(' · ')}
                  </p>
                </div>
                <a
                  href={activeProduct.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shimmer-btn inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#090a0e] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e222b] whitespace-nowrap"
                >
                  <span>Visit Full Website</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
