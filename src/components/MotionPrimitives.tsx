import React, { useCallback, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  blur?: boolean;
  yOffset?: number;
}

/**
 * Progressive blur-to-sharp entrance using compositor-friendly transforms & opacity.
 */
export function Reveal({
  children,
  className = '',
  delayMs = 0,
  blur = true,
  yOffset = 22,
}: RevealProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: yOffset,
        filter: blur ? 'blur(10px)' : 'blur(0px)',
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
      }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.78,
        delay: delayMs / 1000,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ImageMaskRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Architectural shutter mask reveal for visual plates, portraits, and showcase panels.
 */
export function ImageMaskReveal({
  children,
  className = '',
  delayMs = 0,
}: ImageMaskRevealProps) {
  return (
    <motion.div
      initial={{
        clipPath: 'inset(10% 0% 0% 0% round 12px)',
        opacity: 0,
        scale: 1.035,
      }}
      whileInView={{
        clipPath: 'inset(0% 0% 0% 0% round 12px)',
        opacity: 1,
        scale: 1,
      }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.85,
        delay: delayMs / 1000,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SuccessionLineProps {
  text: string;
  className?: string;
  wordClassName?: string;
  delayStart?: number;
  stagger?: number;
}

/**
 * Choreographed word-by-word succession animation for display headings.
 * Pass gradient/outline text classes via wordClassName so background-clip: text
 * renders cleanly on each animated word across Chromium and WebKit.
 */
export function SuccessionWords({
  text,
  className = '',
  wordClassName = '',
  delayStart = 0.08,
  stagger = 0.045,
}: SuccessionLineProps) {
  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom px-[0.04em] -mx-[0.04em] pb-[0.14em] -mb-[0.14em]"
        >
          <motion.span
            className={`inline-block ${wordClassName}`}
            initial={{ y: '105%', opacity: 0, filter: 'blur(6px)' }}
            animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
            transition={{
              duration: 0.72,
              delay: delayStart + index * stagger,
              ease: EDITORIAL_EASE,
            }}
          >
            {word}
            {index < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  tone?: 'light' | 'dark';
}

/**
 * Liquid glass card featuring pointer-tracked radial specular illumination.
 */
export function SpotlightCard({
  children,
  tone = 'light',
  className = '',
  onPointerMove,
  ...props
}: SpotlightCardProps) {
  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      event.currentTarget.style.setProperty('--mx', `${x}%`);
      event.currentTarget.style.setProperty('--my', `${y}%`);
      if (onPointerMove) onPointerMove(event);
    },
    [onPointerMove]
  );

  return (
    <div
      onPointerMove={handlePointerMove}
      className={`spotlight-card ${
        tone === 'dark' ? 'spotlight-card-dark' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

interface TiltPlateProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Subtle tactile 3D perspective tilt plate for flagship visual showcases.
 */
export function TiltPlate({ children, className = '', maxTilt = 5 }: TiltPlateProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothX = useSpring(rotateX, { stiffness: 180, damping: 24, mass: 0.6 });
  const smoothY = useSpring(rotateY, { stiffness: 180, damping: 24, mass: 0.6 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(-py * maxTilt * 2);
    rotateY.set(px * maxTilt * 2);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ perspective: 1100 }}
      className={className}
    >
      <motion.div
        style={{
          rotateX: smoothX,
          rotateY: smoothY,
          transformStyle: 'preserve-3d',
        }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked vertical parallax offset layer.
 */
export function ParallaxLayer({
  children,
  offset = 36,
  className = '',
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

/**
 * Spring-smoothed hairline top reading progress rail.
 */
export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[70] h-[2px] bg-transparent pointer-events-none"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full origin-left bg-gradient-to-r from-[#090a0e]/30 via-[#090a0e] to-[#525966]"
      />
    </div>
  );
}
