import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/siteConfig';
import { BrandLogo } from './BrandLogo';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { Link, useRouter } from './Router';

export function Navbar() {
  const { path } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const navShellRef = useRef<HTMLDivElement | null>(null);
  const mobileDrawerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const updateOpticalCoords = useCallback(
    (el: HTMLElement | null, clientX: number, clientY: number) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      const clampedX = Math.max(0, Math.min(100, x));
      const clampedY = Math.max(0, Math.min(100, y));
      const angle =
        (Math.atan2(clientY - (rect.top + rect.height / 2), clientX - (rect.left + rect.width / 2)) *
          180) /
          Math.PI +
        180;
      el.style.setProperty('--gx', `${clampedX.toFixed(2)}%`);
      el.style.setProperty('--gy', `${clampedY.toFixed(2)}%`);
      el.style.setProperty('--gangle', `${angle.toFixed(1)}deg`);
      el.style.setProperty('--g-active', '1');
    },
    []
  );

  const resetOpticalCoords = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    el.style.setProperty('--g-active', '0');
  }, []);

  const handleDesktopPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      updateOpticalCoords(navShellRef.current, e.clientX, e.clientY);
    },
    [updateOpticalCoords]
  );

  const handleDesktopPointerLeave = useCallback(() => {
    resetOpticalCoords(navShellRef.current);
    setHoveredPath(null);
  }, [resetOpticalCoords]);

  const handleDrawerPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      updateOpticalCoords(mobileDrawerRef.current, e.clientX, e.clientY);
    },
    [updateOpticalCoords]
  );

  const isActive = (target: string) => {
    if (target === '/') return path === '/';
    return path === target || path.startsWith(`${target}/`);
  };

  return (
    <>
      {/* Hidden SVG Optical Refraction Filter — warps only the backdrop lens layer, never logo/text */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id="liquid-glass-refract"
            x="-12%"
            y="-35%"
            width="124%"
            height="170%"
            filterUnits="objectBoundingBox"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.011 0.032"
              numOctaves="2"
              seed="7"
              result="waveNoise"
            />
            <feGaussianBlur in="waveNoise" stdDeviation="2.6" result="smoothWave" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smoothWave"
              scale="20"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <header className="pointer-events-none fixed top-0 left-0 right-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          ref={navShellRef}
          onPointerMove={handleDesktopPointerMove}
          onPointerLeave={handleDesktopPointerLeave}
          className={`liquid-glass-nav-shell pointer-events-auto mx-auto flex h-[64px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 ${
            scrolled ? 'is-scrolled' : ''
          }`}
        >
          {/* Optical Glass Stack (strictly behind logo & links so typography remains 100% crisp) */}
          <span className="liquid-glass-lens" aria-hidden="true" />
          <span className="liquid-glass-distortion" aria-hidden="true" />
          <span className="liquid-glass-mirror" aria-hidden="true" />
          <span className="liquid-glass-shine" aria-hidden="true" />
          <span className="liquid-glass-specular" aria-hidden="true" />
          <span className="liquid-glass-rim" aria-hidden="true" />
          <span className="liquid-glass-outer-edge" aria-hidden="true" />

          {/* Zone 1: Razor-Sharp Official Logo (zero filter/transform distortion) */}
          <Link
            to="/"
            className="relative z-10 flex shrink-0 items-center whitespace-nowrap py-1 focus-visible:rounded-full"
            aria-label="AIRCIMPco Home"
          >
            <BrandLogo variant="full" tone="dark" className="h-[28px] sm:h-[32px]" />
          </Link>

          {/* Zone 2: Clean 5-Link Navigation inside Liquid Droplet Rail */}
          <nav
            aria-label="Primary navigation"
            className="relative z-10 hidden items-center gap-1 rounded-full border border-[#090a0e]/[0.055] bg-[#090a0e]/[0.025] p-1 text-[13px] font-medium tracking-[0.005em] shadow-[inset_0_1px_2px_rgba(9,10,14,0.04)] lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.path);
              const hovered = hoveredPath === item.path && !active;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onMouseEnter={() => setHoveredPath(item.path)}
                  className={`relative rounded-full px-4 py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-offset-0 ${
                    active ? 'text-[#090a0e] font-semibold' : 'text-[#454b57] hover:text-[#090a0e]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-surface"
                      transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.7 }}
                      className="liquid-glass-droplet absolute inset-0 -z-10 rounded-full"
                    />
                  )}
                  {hovered && (
                    <motion.span
                      layoutId="nav-hover-lens"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Obsidian Liquid Glass CTA + Mobile Trigger */}
          <div className="relative z-10 flex shrink-0 items-center gap-2.5 sm:gap-3">
            <Link
              to="/build-with-us"
              className="liquid-glass-cta shimmer-btn hidden items-center justify-center rounded-full px-5 py-2.5 text-[12px] font-semibold text-white whitespace-nowrap shrink-0 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] sm:inline-flex"
            >
              <span className="relative z-10">Build With Us</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="liquid-glass-droplet inline-flex h-10 w-10 items-center justify-center rounded-full text-[#090a0e] transition-transform duration-200 active:scale-95 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-[#090a0e]/24 backdrop-blur-md"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.nav
              ref={mobileDrawerRef}
              onPointerMove={handleDrawerPointerMove}
              onPointerLeave={() => resetOpticalCoords(mobileDrawerRef.current)}
              id="mobile-navigation"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="liquid-glass-nav-shell is-scrolled absolute top-[86px] left-4 right-4 !rounded-3xl p-4"
            >
              <span className="liquid-glass-lens" aria-hidden="true" />
              <span className="liquid-glass-distortion" aria-hidden="true" />
              <span className="liquid-glass-mirror" aria-hidden="true" />
              <span className="liquid-glass-shine" aria-hidden="true" />
              <span className="liquid-glass-specular" aria-hidden="true" />
              <span className="liquid-glass-rim" aria-hidden="true" />
              <span className="liquid-glass-outer-edge" aria-hidden="true" />

              <div className="relative z-10 flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex min-h-[46px] items-center justify-between rounded-2xl px-4 text-sm font-medium transition-colors ${
                        active
                          ? 'liquid-glass-droplet font-semibold text-[#090a0e]'
                          : 'text-[#454b57] hover:bg-white/45 hover:text-[#090a0e]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#525966]">
                          Active
                        </span>
                      )}
                    </Link>
                  );
                })}
                <div className="pt-3">
                  <Link
                    to="/build-with-us"
                    className="liquid-glass-cta shimmer-btn flex min-h-[48px] w-full items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.99]"
                  >
                    <span className="relative z-10">Build With Us</span>
                  </Link>
                </div>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
