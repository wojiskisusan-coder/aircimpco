import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Monitor,
  Tablet,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { Reveal, SuccessionWords } from '../components/MotionPrimitives';
import { ProductVisualPlate } from '../components/ProductVisualPlate';
import { Link } from '../components/Router';
import { NotFoundPage } from './NotFoundPage';

interface ProductDetailPageProps {
  slug: string;
}

export function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const { products } = useCatalog();
  const [copied, setCopied] = useState(false);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet'>('desktop');

  const index = products.findIndex((p) => p.slug === slug);
  if (index === -1) {
    return <NotFoundPage />;
  }

  const product = products[index];
  const prevProduct = products[(index - 1 + products.length) % products.length];
  const nextProduct = products[(index + 1) % products.length];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(product.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-[#f7f8fa] text-[#090a0e]">
      <section className="hero-alabaster-atmosphere relative overflow-hidden px-6 pt-36 pb-16 md:pt-44 md:pb-24">
        <div className="arch-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1280px]">
          <Reveal>
            <Link
              to="/technologies"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#525966] transition-colors hover:text-[#090a0e]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Technology Ecosystem</span>
            </Link>
          </Reveal>

          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <div className="flex items-center gap-2 text-xs text-[#525966]">
                <span className="font-mono tabular-nums font-medium text-[#090a0e]">
                  {product.index}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.categoryLabel}</span>
              </div>

              <h1 className="text-[clamp(2rem,4vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.028em] text-[#090a0e]">
                <SuccessionWords text={product.name} delayStart={0.06} />
              </h1>

              <p className="max-w-2xl text-[16px] leading-[1.72] text-[#454b57]">
                {product.overview}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shimmer-btn inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#090a0e] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_-14px_rgba(9,10,14,0.5)] transition-colors hover:bg-[#1e222b] whitespace-nowrap"
              >
                <span>Open Full Website</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#090a0e]/15 bg-white px-5 py-2.5 text-sm font-medium text-[#090a0e] transition-colors hover:bg-[#eef0f4] whitespace-nowrap"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'URL Copied' : 'Copy URL'}</span>
              </button>
            </div>
          </div>

          {/* Full-Width Live Interactive Product Landing Page Frame */}
          <Reveal delayMs={100} className="mt-12">
            <div className="liquid-glass-light border-glow-trace overflow-hidden rounded-3xl p-4 sm:p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2 font-mono text-xs text-[#252932]">
                  <Globe className="h-3.5 w-3.5 text-[#525966]" />
                  <span>{product.displayDomain}</span>
                </div>

                {product.embeddable && (
                  <div className="inline-flex rounded-xl border border-[#090a0e]/10 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setViewportMode('desktop')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        viewportMode === 'desktop'
                          ? 'bg-[#090a0e] text-white'
                          : 'text-[#525966] hover:text-[#090a0e]'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewportMode('tablet')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        viewportMode === 'tablet'
                          ? 'bg-[#090a0e] text-white'
                          : 'text-[#525966] hover:text-[#090a0e]'
                      }`}
                    >
                      <Tablet className="h-3.5 w-3.5" />
                      <span>Tablet</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#090a0e]/12 bg-[#eef0f4] shadow-[0_20px_50px_-28px_rgba(9,10,14,0.22)]">
                <ProductVisualPlate
                  product={product}
                  interactive={product.embeddable}
                  viewportMode={viewportMode}
                  className="h-[580px] sm:h-[680px]"
                />
              </div>

              <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-[#090a0e]/[0.08] px-1 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-[#6e7585]">Platform</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#090a0e]">{product.platform}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6e7585]">Focus Areas</dt>
                  <dd className="mt-1 text-sm text-[#252932]">
                    {product.architectureFocus.join(' · ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6e7585]">Availability</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#525966]">
                    {product.statusNote}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>

          {/* Previous / Next Traversal */}
          <div className="mt-14 grid grid-cols-1 gap-4 border-t border-[#090a0e]/10 pt-10 sm:grid-cols-2">
            <Link
              to={`/technologies/${prevProduct.slug}`}
              className="group flex flex-col gap-1 rounded-2xl border border-[#090a0e]/[0.09] bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-[#090a0e]/25 hover:shadow-md"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-[#6e7585]">
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>Previous Product</span>
              </span>
              <span className="text-base font-semibold text-[#090a0e]">{prevProduct.name}</span>
            </Link>

            <Link
              to={`/technologies/${nextProduct.slug}`}
              className="group flex flex-col gap-1 rounded-2xl border border-[#090a0e]/[0.09] bg-white p-6 text-left transition-all hover:-translate-y-0.5 hover:border-[#090a0e]/25 hover:shadow-md sm:items-end sm:text-right"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-[#6e7585]">
                <span>Next Product</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="text-base font-semibold text-[#090a0e]">{nextProduct.name}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
