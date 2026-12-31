import { SITE_CONFIG } from '../data/siteConfig';

interface BrandLogoProps {
  variant?: 'full' | 'mark';
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Renders pre-filtered pixel-exact PNG assets via srcSet so browsers never apply
 * harsh multi-pass downscaling or GPU transform blur at navbar/footer/hero sizes.
 */
export function BrandLogo({ variant = 'full', tone = 'dark', className = 'h-8' }: BrandLogoProps) {
  if (variant === 'mark') {
    const sm = tone === 'dark' ? SITE_CONFIG.logo.markDarkSm : SITE_CONFIG.logo.markLightSm;
    const md = tone === 'dark' ? SITE_CONFIG.logo.markDarkMd : SITE_CONFIG.logo.markLightMd;
    return (
      <img
        src={sm}
        srcSet={`${sm} 1x, ${md} 2x`}
        alt="AIRCIMPco official emblem"
        width={128}
        height={128}
        className={`brand-logo-crisp w-auto object-contain select-none ${className}`}
        draggable={false}
        referrerPolicy="no-referrer"
      />
    );
  }

  const sm = tone === 'dark' ? SITE_CONFIG.logo.darkSm : SITE_CONFIG.logo.lightSm;
  const md = tone === 'dark' ? SITE_CONFIG.logo.darkMd : SITE_CONFIG.logo.lightMd;
  const lg = tone === 'dark' ? SITE_CONFIG.logo.darkLg : SITE_CONFIG.logo.lightLg;

  return (
    <img
      src={md}
      srcSet={`${sm} 305w, ${md} 611w, ${lg} 1222w`}
      sizes="(max-width: 640px) 150px, 240px"
      alt="AIRCIMPco official logo"
      width={305}
      height={64}
      className={`brand-logo-crisp w-auto object-contain select-none ${className}`}
      draggable={false}
      referrerPolicy="no-referrer"
    />
  );
}
