import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { BrandLogo } from './BrandLogo';
import { EDITORIAL_EASE } from './MotionPrimitives';

/**
 * Architectural stacked translucent glass plane composition inspired by studio-grade
 * hardware/software monographs. Strictly monochrome silver, alabaster, frosted white,
 * and obsidian ink — zero fake stats, zero fake UI dashboards, pure interactive form.
 */
export function HeroGlassArchitecture() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smoothX = useSpring(mx, { stiffness: 90, damping: 22, mass: 0.8 });
  const smoothY = useSpring(my, { stiffness: 90, damping: 22, mass: 0.8 });

  const layer1X = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const layer1Y = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const layer2X = useTransform(smoothX, [-0.5, 0.5], [-26, 26]);
  const layer2Y = useTransform(smoothY, [-0.5, 0.5], [-18, 18]);
  const layer3X = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const layer3Y = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative flex aspect-[5/4] w-full items-center justify-center sm:aspect-[1/1] lg:aspect-[5/4.4]"
      aria-label="Layered monochrome glass architecture symbolizing AIRCIMPco pillars"
    >
      {/* Subtle architectural concentric orbital rings */}
      <div
        className="alabaster-orbital-ring pointer-events-none absolute h-[86%] w-[86%] opacity-90"
        aria-hidden="true"
      />
      <div
        className="alabaster-orbital-ring pointer-events-none absolute h-[62%] w-[62%] border-dashed opacity-70"
        aria-hidden="true"
      />

      {/* Precision soft platinum glow behind stacked planes */}
      <div
        className="pointer-events-none absolute h-[58%] w-[58%] rounded-full bg-gradient-to-tr from-[#cfd5e2]/70 via-[#e8ecf3]/60 to-white blur-3xl"
        aria-hidden="true"
      />

      {/* Plane 3 — Back Obsidian Precision Plate */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 28 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.34, ease: EDITORIAL_EASE }}
        style={{ x: layer3X, y: layer3Y }}
        className="absolute right-[6%] top-[14%] h-[54%] w-[54%] -rotate-[12deg] overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#23262f] via-[#111318] to-[#08090c] shadow-[0_36px_70px_-24px_rgba(9,10,14,0.48)]"
      >
        <div className="arch-grid-dark absolute inset-0 opacity-70" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-5 text-white/80">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.06em] text-zinc-400">
            <span>04</span>
            <span>MIGRATION</span>
          </div>
          <div className="space-y-1">
            <div className="h-[1px] w-10 bg-white/35" />
            <p className="text-[11px] font-medium text-zinc-300">Modern Infrastructure</p>
          </div>
        </div>
      </motion.div>

      {/* Plane 2 — Mid Frosted Platinum Glass Plane */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 22 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.24, ease: EDITORIAL_EASE }}
        style={{ x: layer1X, y: layer1Y }}
        className="absolute left-[10%] top-[24%] h-[58%] w-[58%] rotate-[-5deg] overflow-hidden rounded-2xl border border-white/85 bg-gradient-to-br from-white/75 via-[#e9edf4]/55 to-[#cfd5e1]/42 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_28px_60px_-26px_rgba(9,10,14,0.22)]"
      >
        <div className="dot-matrix-light absolute inset-0 opacity-55" />
        <svg
          viewBox="0 0 280 280"
          className="absolute inset-0 h-full w-full opacity-50"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="140" cy="140" r="78" stroke="#090a0e" strokeOpacity="0.14" strokeWidth="1" />
          <circle
            cx="140"
            cy="140"
            r="108"
            stroke="#090a0e"
            strokeOpacity="0.09"
            strokeDasharray="4 6"
            strokeWidth="1"
          />
          <line x1="20" y1="140" x2="260" y2="140" stroke="#090a0e" strokeOpacity="0.08" />
          <line x1="140" y1="20" x2="140" y2="260" stroke="#090a0e" strokeOpacity="0.08" />
        </svg>
        <div className="relative flex h-full flex-col justify-between p-5">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.06em] text-zinc-500">
            <span>02 — 03</span>
            <span>INTEGRATION</span>
          </div>
          <p className="text-[11px] font-medium text-zinc-700">Collaboration &amp; Systems</p>
        </div>
      </motion.div>

      {/* Plane 1 — Foreground Crystal Liquid Glass Plate featuring official Emblem */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.14, ease: EDITORIAL_EASE }}
        style={{ x: layer2X, y: layer2Y }}
        className="relative z-10 flex h-[60%] w-[68%] min-h-[200px] rotate-[3deg] flex-col justify-between overflow-hidden rounded-2xl border border-white/95 bg-gradient-to-br from-white/94 via-white/70 to-[#eef1f6]/60 p-5 sm:h-[58%] sm:w-[64%] sm:p-7 backdrop-blur-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,1),inset_0_-1px_0_rgba(9,10,14,0.06),0_36px_80px_-28px_rgba(9,10,14,0.24)]"
      >
        {/* Top optical refraction gleam */}
        <div
          className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-white/80 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.06em] text-zinc-500">
          <span>01</span>
          <span>AI RESEARCH</span>
        </div>

        <div className="relative z-10 my-auto flex flex-col items-center justify-center gap-2.5 py-2 sm:gap-3">
          <BrandLogo variant="mark" tone="dark" className="h-14 sm:h-20" />
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-[#090a0e]/30 to-transparent hairline-shimmer" />
          <span className="font-serif italic text-base text-[#252932] sm:text-lg">
            aircimp.co
          </span>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[10px] sm:text-[11px] text-zinc-600">
          <span className="font-semibold text-[#090a0e]">AIRCIMPco</span>
          <span className="font-mono text-[9px] sm:text-[10px] text-zinc-500">Studio Edition</span>
        </div>
      </motion.div>

      {/* Subtle corner crosshair coordinate marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-t border-l border-[#090a0e]/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-t border-r border-[#090a0e]/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b border-l border-[#090a0e]/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b border-r border-[#090a0e]/25"
      />
    </div>
  );
}
