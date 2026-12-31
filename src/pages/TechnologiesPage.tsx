import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  ProductCategoryKey,
  ProductItem,
} from '../data/siteConfig';
import { useCatalog } from '../context/CatalogContext';
import {
  EDITORIAL_EASE,
  ImageMaskReveal,
  SpotlightCard,
  SuccessionWords,
} from '../components/MotionPrimitives';
import { ProductVisualPlate } from '../components/ProductVisualPlate';
import { Link } from '../components/Router';

export function TechnologiesPage() {
  const { products } = useCatalog();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'index'>('grid');
  const [previewProduct, setPreviewProduct] = useState<ProductItem | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!previewProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewProduct(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewProduct]);

  const activeCategoryMeta = PRODUCT_CATEGORIES.find((c) => c.key === selectedCategory)!;

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'all' || product.categories.includes(selectedCategory);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.categoryLabel.toLowerCase().includes(q) ||
      product.displayDomain.toLowerCase().includes(q) ||
      product.summary.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <div className="bg-[#f7f8fa] text-[#090a0e]">
      <section className="hero-alabaster-atmosphere relative overflow-hidden border-b border-[#090a0e]/[0.08] px-6 pt-36 pb-14 md:pt-44 md:pb-16">
        <div className="arch-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1280px]">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#525966]">
              Technology &amp; Product Portfolio
            </p>
            <h1 className="text-[clamp(2.25rem,4.5vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#090a0e]">
              <SuccessionWords text="Our Technology" delayStart={0.05} />{' '}
              <span className="font-serif italic font-normal">
                <SuccessionWords
                  text="Ecosystem."
                  wordClassName="text-outline-silver"
                  delayStart={0.22}
                />
              </span>
            </h1>
            <p className="max-w-2xl text-[16px] leading-[1.72] text-[#454b57]">
              Explore live embedded landing pages across all published AIRCIMPco software platforms,
              or open any product in interactive fullscreen mode.
            </p>
          </div>

          <div className="mt-12 space-y-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                className="flex flex-wrap gap-1.5"
                role="tablist"
                aria-label="Product categories"
              >
                {PRODUCT_CATEGORIES.map((category) => {
                  const categoryKey = category.key;
                  const count =
                    categoryKey === 'all'
                      ? products.length
                      : products.filter((p) => p.categories.includes(categoryKey)).length;
                  const active = selectedCategory === categoryKey;

                  return (
                    <button
                      key={categoryKey}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(categoryKey)}
                      className={`relative inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#090a0e] text-white'
                          : 'border-[#090a0e]/10 bg-white/80 text-[#525966] hover:border-[#090a0e]/25 hover:text-[#090a0e]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="tech-cat-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-[11px] bg-[#090a0e]"
                        />
                      )}
                      <span className="relative z-10">{category.label}</span>
                      <span
                        className={`relative z-10 font-mono text-[11px] tabular-nums ${
                          active ? 'text-zinc-300' : 'text-[#7b8291]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="relative flex-1 sm:w-56">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6e7585]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter products..."
                    aria-label="Filter published products"
                    className="min-h-[40px] w-full rounded-xl border border-[#090a0e]/12 bg-white pl-9 pr-3 text-xs text-[#090a0e] placeholder:text-[#7b8291] transition-colors focus:border-[#090a0e]/45"
                  />
                </div>

                <div className="inline-flex rounded-xl border border-[#090a0e]/10 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-[#090a0e] text-white'
                        : 'text-[#525966] hover:text-[#090a0e]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('index')}
                    aria-label="Index table view"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      viewMode === 'index'
                        ? 'bg-[#090a0e] text-white'
                        : 'text-[#525966] hover:text-[#090a0e]'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <p className="text-xs text-[#525966]">{activeCategoryMeta.description}</p>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-[1280px]">
          <AnimatePresence mode="wait">
            {filteredProducts.length > 0 ? (
              viewMode === 'grid' ? (
                <motion.div
                  key="grid"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="grid grid-cols-1 gap-6 md:grid-cols-2"
                >
                  {filteredProducts.map((product, idx) => (
                    <ImageMaskReveal key={product.id} delayMs={Math.min(idx * 40, 240)}>
                      <SpotlightCard
                        tone="light"
                        className="border-glow-trace group flex h-full flex-col rounded-2xl border border-[#090a0e]/[0.1] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#090a0e]/24 hover:shadow-[0_26px_54px_-28px_rgba(9,10,14,0.22)]"
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewProduct(product)}
                          className="relative z-10 block w-full overflow-hidden border-b border-[#090a0e]/[0.08] text-left"
                        >
                          <ProductVisualPlate
                            product={product}
                            tone={idx % 2 === 1 ? 'dark' : 'light'}
                            className="aspect-[16/10]"
                          />
                        </button>

                        <div className="relative z-10 flex flex-1 flex-col justify-between p-6">
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-2 text-xs text-[#6e7585]">
                              <span className="font-mono tabular-nums font-medium text-[#090a0e]">
                                {product.index}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{product.categoryLabel}</span>
                            </div>
                            <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#090a0e]">
                              <Link
                                to={`/technologies/${product.slug}`}
                                className="transition-colors hover:text-[#525966]"
                              >
                                {product.name}
                              </Link>
                            </h2>
                            <p className="text-sm leading-relaxed text-[#525966]">
                              {product.summary}
                            </p>
                          </div>

                          <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#090a0e]/[0.07] pt-4 text-xs">
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                onClick={() => setPreviewProduct(product)}
                                className="font-medium text-[#525966] transition-colors hover:text-[#090a0e] whitespace-nowrap"
                              >
                                Interactive Preview
                              </button>
                              <Link
                                to={`/technologies/${product.slug}`}
                                className="font-medium text-[#525966] transition-colors hover:text-[#090a0e] whitespace-nowrap"
                              >
                                Details
                              </Link>
                            </div>
                            <a
                              href={product.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[#090a0e] transition-colors hover:text-[#525966] whitespace-nowrap"
                            >
                              <span>Visit</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      </SpotlightCard>
                    </ImageMaskReveal>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="index"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="overflow-hidden rounded-2xl border border-[#090a0e]/[0.09] bg-white shadow-[0_20px_50px_-34px_rgba(9,10,14,0.16)]"
                >
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead className="border-b border-[#090a0e]/[0.09] bg-[#f3f5f8] text-xs font-medium text-[#525966]">
                        <tr>
                          <th className="px-6 py-4 font-mono">#</th>
                          <th className="px-6 py-4">Product</th>
                          <th className="px-6 py-4">Category</th>
                          <th className="px-6 py-4">Published Domain</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#090a0e]/[0.07]">
                        {filteredProducts.map((product) => (
                          <tr
                            key={product.id}
                            className="transition-colors hover:bg-[#f7f8fa]"
                          >
                            <td className="px-6 py-4 font-mono text-xs tabular-nums text-[#525966]">
                              {product.index}
                            </td>
                            <td className="px-6 py-4 font-semibold text-[#090a0e]">
                              <Link
                                to={`/technologies/${product.slug}`}
                                className="hover:underline"
                              >
                                {product.name}
                              </Link>
                            </td>
                            <td className="px-6 py-4 text-xs text-[#525966]">
                              {product.categoryLabel}
                            </td>
                            <td className="px-6 py-4 font-mono text-xs text-[#252932]">
                              {product.displayDomain}
                            </td>
                            <td className="px-6 py-4 text-right text-xs whitespace-nowrap">
                              <div className="inline-flex items-center gap-4">
                                <button
                                  type="button"
                                  onClick={() => setPreviewProduct(product)}
                                  className="font-medium text-[#525966] hover:text-[#090a0e]"
                                >
                                  Preview
                                </button>
                                <a
                                  href={product.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-[#090a0e] hover:text-[#525966]"
                                >
                                  <span>Open</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#090a0e]/18 bg-white px-6 py-20 text-center"
              >
                <Layers className="mb-4 h-7 w-7 text-[#6e7585]" />
                <h2 className="text-lg font-semibold text-[#090a0e]">
                  No matching published products
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#525966]">
                  Try clearing your search query or switching to All Published.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="shimmer-btn mt-6 inline-flex min-h-[42px] items-center rounded-xl bg-[#090a0e] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e222b]"
                >
                  Reset Filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Interactive Live Preview Drawer */}
      <AnimatePresence>
        {previewProduct && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewProduct(null)}
              className="absolute inset-0 bg-[#090a0e]/40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
              className="relative z-10 flex h-full w-full max-w-2xl flex-col justify-between overflow-y-auto border-l border-[#090a0e]/10 bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="flex flex-1 flex-col space-y-5">
                <div className="flex items-center justify-between border-b border-[#090a0e]/[0.08] pb-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-[#6e7585]">
                      Live Preview {previewProduct.index}
                    </p>
                    <h2 className="truncate text-lg font-semibold text-[#090a0e]">
                      {previewProduct.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewProduct(null)}
                    aria-label="Close preview"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#090a0e]/12 text-[#090a0e] hover:bg-[#f3f5f8]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="min-h-[380px] flex-1 overflow-hidden rounded-2xl border border-[#090a0e]/12 shadow-sm">
                  <ProductVisualPlate
                    product={previewProduct}
                    interactive
                    className="h-full min-h-[380px]"
                  />
                </div>

                <div className="space-y-2 pt-2">
                  <p className="text-sm leading-relaxed text-[#454b57]">
                    {previewProduct.overview}
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-[#090a0e]/10 bg-[#f7f8fa] px-3.5 py-2.5">
                    <span className="truncate font-mono text-xs text-[#090a0e]">
                      {previewProduct.url}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(previewProduct.url)}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#525966] hover:text-[#090a0e]"
                    >
                      {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-[#090a0e]/[0.08] pt-5 sm:flex-row">
                <a
                  href={previewProduct.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shimmer-btn inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#090a0e] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e222b]"
                >
                  <span>Open Full Website</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  to={`/technologies/${previewProduct.slug}`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#090a0e]/15 bg-white px-5 py-2.5 text-xs font-semibold text-[#090a0e] hover:bg-[#f3f5f8]"
                >
                  <span>Dedicated Showcase Page</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
