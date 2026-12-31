import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCw } from 'lucide-react';
import { ProductItem } from '../data/siteConfig';

interface ProductVisualPlateProps {
  product: ProductItem;
  className?: string;
  compact?: boolean;
  tone?: 'light' | 'dark';
  interactive?: boolean;
  showChrome?: boolean;
  viewportMode?: 'desktop' | 'tablet';
}

/**
 * Renders the REAL live landing page of an AIRCIMPco product inside a crisp
 * monochrome studio browser frame using a ResizeObserver-scaled iframe viewport.
 * Falls back gracefully to a sleek architectural blueprint plate if the host
 * is currently unavailable or still loading.
 */
export function ProductVisualPlate({
  product,
  className = '',
  compact = false,
  tone = 'light',
  interactive = false,
  showChrome = true,
  viewportMode = 'desktop',
}: ProductVisualPlateProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.35);
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const virtualWidth = viewportMode === 'tablet' ? 768 : 1280;
  const virtualHeight = viewportMode === 'tablet' ? 1024 : 800;

  useEffect(() => {
    setLoaded(false);
  }, [product.url, reloadKey]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / virtualWidth);
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [virtualWidth]);

  if (product.screenshotUrl) {
    return (
      <div className={`relative overflow-hidden bg-[#eef0f4] ${className}`}>
        <img
          src={product.screenshotUrl}
          alt={`${product.name} screenshot`}
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  const isDark = tone === 'dark';

  return (
    <div
      className={`relative flex flex-col overflow-hidden ${
        isDark ? 'bg-[#0d0f14] text-white' : 'bg-[#f4f6f9] text-[#090a0e]'
      } ${className}`}
    >
      {/* Minimal Studio Browser Frame Header */}
      {showChrome && (
        <div
          className={`flex h-8 shrink-0 items-center justify-between gap-2 border-b px-3 text-[10px] font-mono ${
            isDark
              ? 'border-white/10 bg-[#14171f] text-zinc-400'
              : 'border-[#090a0e]/[0.08] bg-white text-[#525966]'
          }`}
        >
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className={`h-2 w-2 rounded-full ${isDark ? 'bg-white/20' : 'bg-[#090a0e]/15'}`} />
            <span className={`h-2 w-2 rounded-full ${isDark ? 'bg-white/14' : 'bg-[#090a0e]/10'}`} />
            <span className={`h-2 w-2 rounded-full ${isDark ? 'bg-white/10' : 'bg-[#090a0e]/8'}`} />
          </div>

          <span className="min-w-0 flex-1 truncate text-center tracking-tight">
            {product.displayDomain}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            {product.embeddable && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setReloadKey((k) => k + 1);
                }}
                aria-label={`Reload ${product.name} preview`}
                title="Reload live preview"
                className={`inline-flex h-5 w-5 items-center justify-center rounded transition-colors ${
                  isDark ? 'hover:bg-white/10 hover:text-white' : 'hover:bg-[#090a0e]/8 hover:text-[#090a0e]'
                }`}
              >
                <RotateCw className="h-2.5 w-2.5" />
              </button>
            )}
            <a
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Open ${product.name} in new tab`}
              title="Open live website"
              className={`inline-flex h-5 w-5 items-center justify-center rounded transition-colors ${
                isDark ? 'hover:bg-white/10 hover:text-white' : 'hover:bg-[#090a0e]/8 hover:text-[#090a0e]'
              }`}
            >
              <ArrowUpRight className="h-2.5 w-2.5" />
            </a>
          </div>
        </div>
      )}

      {/* Viewport Canvas */}
      <div
        ref={containerRef}
        className={`relative flex-1 w-full overflow-hidden ${
          isDark
            ? 'bg-gradient-to-br from-[#161922] via-[#0d0f14] to-[#08090c]'
            : 'bg-gradient-to-br from-[#ffffff] via-[#f2f4f8] to-[#e6eaf1]'
        }`}
      >
        {/* Architectural backdrop visible while loading or when a site cannot be framed */}
        <div
          className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-500 ${
            compact ? 'p-4' : 'p-6'
          } ${product.embeddable && loaded ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
          <svg
            viewBox="0 0 400 240"
            fill="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-50"
            aria-hidden="true"
          >
            <defs>
              <pattern id={`fb-grid-${product.id}-${tone}`} width="28" height="28" patternUnits="userSpaceOnUse">
                <path
                  d="M 28 0 L 0 0 0 28"
                  stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(9,10,14,0.055)'}
                  strokeWidth="0.7"
                />
              </pattern>
            </defs>
            <rect width="400" height="240" fill={`url(#fb-grid-${product.id}-${tone})`} />
            <circle
              cx="200"
              cy="120"
              r="58"
              stroke={isDark ? 'rgba(255,255,255,0.16)' : 'rgba(9,10,14,0.14)'}
              strokeDasharray="3 5"
            />
            <circle
              cx="200"
              cy="120"
              r="32"
              stroke={isDark ? 'rgba(255,255,255,0.22)' : 'rgba(9,10,14,0.2)'}
            />
          </svg>

          <div
            className={`relative z-10 flex items-center justify-between font-mono text-[11px] tabular-nums ${
              isDark ? 'text-zinc-400' : 'text-[#525966]'
            }`}
          >
            <span>{product.index}</span>
            <span>{product.embeddable ? 'Loading live site...' : 'External Deployment'}</span>
          </div>

          <div className="relative z-10 space-y-1.5">
            <p
              className={`text-sm font-semibold tracking-tight ${
                isDark ? 'text-white' : 'text-[#090a0e]'
              }`}
            >
              {product.name}
            </p>
            <p className={`text-[11px] leading-relaxed ${isDark ? 'text-zinc-400' : 'text-[#525966]'}`}>
              {product.embeddable
                ? `Connecting to ${product.displayDomain}`
                : product.embedNote || 'Open the live link directly to view this deployment.'}
            </p>
          </div>
        </div>

        {/* Live Embedded Landing Page */}
        {product.embeddable && (
          <iframe
            key={`${product.id}-${reloadKey}`}
            src={product.url}
            title={`${product.name} live landing page`}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            referrerPolicy="no-referrer-when-downgrade"
            onLoad={() => setLoaded(true)}
            style={
              interactive
                ? {
                    width: viewportMode === 'tablet' ? '768px' : '100%',
                    height: '100%',
                    border: '0',
                    margin: '0 auto',
                    display: 'block',
                  }
                : {
                    width: `${virtualWidth}px`,
                    height: `${virtualHeight}px`,
                    border: '0',
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    pointerEvents: 'none',
                  }
            }
            className={`relative z-10 bg-white transition-opacity duration-500 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>
    </div>
  );
}
