import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { Link } from '../components/Router';

export function NotFoundPage() {
  return (
    <div className="hero-alabaster-atmosphere flex min-h-[82svh] flex-col items-center justify-center px-6 py-32 text-center text-[#090a0e]">
      <BrandLogo variant="mark" tone="dark" className="mb-8 h-14 opacity-70" />
      <p className="font-mono text-xs tabular-nums text-[#6e7585]">404</p>
      <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.025em] text-[#090a0e]">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#525966]">
        The requested route does not exist within AIRCIMPco’s corporate directory. Return to the
        homepage or browse our published technologies.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="shimmer-btn inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#090a0e] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e222b]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return Home</span>
        </Link>
        <Link
          to="/technologies"
          className="inline-flex min-h-[42px] items-center rounded-xl border border-[#090a0e]/15 bg-white px-5 py-2 text-xs font-semibold text-[#090a0e] transition-colors hover:bg-[#eef0f4]"
        >
          Explore Technologies
        </Link>
      </div>
    </div>
  );
}
