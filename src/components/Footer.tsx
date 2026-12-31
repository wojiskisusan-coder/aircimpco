import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { CEO_PROFILE, NAV_ITEMS, SITE_CONFIG } from '../data/siteConfig';
import { useCatalog } from '../context/CatalogContext';
import { BrandLogo } from './BrandLogo';
import { Link } from './Router';

export function Footer() {
  const { products } = useCatalog();
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-[#090a0e]/[0.09] bg-white text-[#525966]">
      <div className="h-[1px] w-full hairline-shimmer bg-gradient-to-r from-transparent via-[#090a0e]/10 to-transparent" />
      <div className="mx-auto max-w-[1280px] px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-3 space-y-5">
            <Link to="/" className="inline-flex items-center" aria-label="AIRCIMPco Home">
              <BrandLogo variant="full" tone="dark" className="h-8 sm:h-9" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#525966]">
              {SITE_CONFIG.legalName} An independent technology organization focused on artificial
              intelligence, software development, and digital infrastructure.
            </p>
            <p className="font-serif italic text-xl text-[#090a0e]">
              &ldquo;{SITE_CONFIG.motto}&rdquo;
            </p>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold tracking-[0.03em] text-[#090a0e]">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-[#525966] transition-colors hover:text-[#090a0e]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/build-with-us"
                  className="text-[#525966] transition-colors hover:text-[#090a0e]"
                >
                  Build With Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Published Technologies Column — Spacious, crisp wrapping so names never mix or collide */}
          <div className="md:col-span-2 lg:col-span-5 space-y-4">
            <h3 className="text-xs font-semibold tracking-[0.03em] text-[#090a0e]">
              Published Technologies
            </h3>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 text-sm">
              {products.map((product) => (
                <li key={product.id} className="min-w-0">
                  <Link
                    to={`/technologies/${product.slug}`}
                    className="group flex items-baseline gap-2.5 text-[#525966] transition-colors hover:text-[#090a0e] min-w-0"
                  >
                    <span className="font-mono text-[11px] tabular-nums text-[#7b8291] shrink-0 transition-colors group-hover:text-[#090a0e]">
                      {product.index}
                    </span>
                    <span className="min-w-0 leading-snug break-words">{product.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Executive & Admin Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold tracking-[0.03em] text-[#090a0e]">Executive</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-[#090a0e]">{CEO_PROFILE.name}</p>
                <p className="text-xs text-[#6e7585]">{CEO_PROFILE.role}</p>
              </div>
              <Link
                to="/build-with-us"
                className="inline-flex items-center gap-1 font-medium text-[#090a0e] transition-colors hover:text-[#525966]"
              >
                <span>Start a project</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/contact"
                className="block text-[#525966] transition-colors hover:text-[#090a0e]"
              >
                Corporate Contact
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-[#6e7585] transition-colors hover:text-[#090a0e]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin Portal</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-[#090a0e]/[0.08] pt-8 text-xs text-[#6e7585] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {SITE_CONFIG.brandName}. All rights reserved.
          </p>
          <p className="max-w-xl sm:text-right">
            Live product previews connect directly to official AIRCIMPco deployments.
          </p>
        </div>
      </div>
    </footer>
  );
}
