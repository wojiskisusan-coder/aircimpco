import { useEffect, useState } from 'react';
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

  const isActive = (target: string) => {
    if (target === '/') return path === '/';
    return path === target || path.startsWith(`${target}/`);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
        <div
          className={`pointer-events-auto mx-auto flex h-[62px] max-w-[1280px] items-center justify-between gap-6 rounded-2xl px-4 sm:px-6 transition-all duration-300 ${
            scrolled
              ? 'liquid-glass-nav-light'
              : 'border border-[#090a0e]/[0.07] bg-white/75 backdrop-blur-xl shadow-[0_8px_32px_-20px_rgba(9,10,14,0.14)]'
          }`}
        >
          {/* Zone 1: Razor-Sharp Official Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center whitespace-nowrap py-1 focus-visible:rounded-md"
            aria-label="AIRCIMPco Home"
          >
            <BrandLogo variant="full" tone="dark" className="h-[28px] sm:h-[32px]" />
          </Link>

          {/* Zone 2: Clean 5-Link Single-Line Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 text-[13px] font-medium tracking-[0.005em]"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative rounded-lg px-4 py-2 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    active ? 'text-[#090a0e]' : 'text-[#525966] hover:text-[#090a0e]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-surface"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-[#090a0e]/[0.06]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Primary CTA + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/build-with-us"
              className="hidden sm:inline-flex shimmer-btn items-center justify-center rounded-xl bg-[#090a0e] px-5 py-2.5 text-[12px] font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_8px_20px_-8px_rgba(9,10,14,0.45)] transition-colors duration-200 hover:bg-[#1e222b]"
            >
              Build With Us
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#090a0e]/10 bg-white text-[#090a0e] transition-colors hover:bg-[#f3f5f8] lg:hidden"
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
              className="absolute inset-0 bg-[#090a0e]/28 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.nav
              id="mobile-navigation"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="absolute top-[82px] left-4 right-4 rounded-2xl liquid-glass-nav-light p-5"
            >
              <div className="flex flex-col divide-y divide-[#090a0e]/[0.07]">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex min-h-[46px] items-center justify-between text-sm font-medium transition-colors ${
                        active ? 'text-[#090a0e]' : 'text-[#525966] hover:text-[#090a0e]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span className="font-mono text-[11px] text-[#525966]">Active</span>
                      )}
                    </Link>
                  );
                })}
                <div className="pt-4">
                  <Link
                    to="/build-with-us"
                    className="shimmer-btn flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#090a0e] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e222b]"
                  >
                    Build With Us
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
