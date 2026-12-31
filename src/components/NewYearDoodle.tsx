import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Sparkles, X } from 'lucide-react';
import { EDITORIAL_EASE } from './MotionPrimitives';

type TimeMode = 'local' | 'bangladesh';

interface TimeSnapshot {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
  hour: number; // 0–23
  minute: number; // 0–59
  second: number; // 0–59
}

interface DoodleWindowState {
  active: boolean;
  phase: 'eve' | 'new-year' | 'ended';
  celebrationYear: number;
  countdownLabel: string;
  countdownValue: string;
  localTimeFormatted: string;
  timezoneLabel: string;
  isUserInBangladesh: boolean;
  effectiveTimeZone: string;
}

const BANGLADESH_TZ = 'Asia/Dhaka';

function getSystemTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || BANGLADESH_TZ;
  } catch {
    return BANGLADESH_TZ;
  }
}

function getTimeSnapshot(now: Date, timeZone: string): TimeSnapshot {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hourCycle: 'h23',
    });

    const parts = formatter.formatToParts(now);
    const read = (type: Intl.DateTimeFormatPartTypes) => {
      const value = Number(parts.find((p) => p.type === type)?.value ?? 0);
      return Number.isFinite(value) ? value : 0;
    };

    const rawHour = read('hour');
    return {
      year: read('year'),
      month: read('month'),
      day: read('day'),
      hour: rawHour === 24 ? 0 : rawHour,
      minute: read('minute'),
      second: read('second'),
    };
  } catch {
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      second: now.getSeconds(),
    };
  }
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function formatClock(snap: TimeSnapshot): string {
  const period = snap.hour >= 12 ? 'PM' : 'AM';
  const hour12 = snap.hour % 12 || 12;
  return `${hour12}:${pad2(snap.minute)}:${pad2(snap.second)} ${period}`;
}

function formatTimeZoneShort(tz: string): string {
  if (tz === BANGLADESH_TZ) return 'Bangladesh (BST)';
  const parts = tz.split('/');
  const city = (parts[parts.length - 1] || tz).replace(/_/g, ' ');
  return city;
}

function computeDoodleState(now: Date, mode: TimeMode, systemTz: string): DoodleWindowState {
  const isUserInBangladesh = systemTz === BANGLADESH_TZ;
  const effectiveTimeZone = mode === 'bangladesh' ? BANGLADESH_TZ : systemTz;
  const snap = getTimeSnapshot(now, effectiveTimeZone);
  const secondsIntoDay = snap.hour * 3600 + snap.minute * 60 + snap.second;

  // Active on Dec 31 (all day leading up to midnight) and Jan 1 strictly before 01:00 AM
  if (snap.month === 12 && snap.day === 31) {
    const remaining = Math.max(0, 86400 - secondsIntoDay);
    const h = Math.floor(remaining / 3600);
    const m = Math.floor((remaining % 3600) / 60);
    const s = remaining % 60;
    return {
      active: true,
      phase: 'eve',
      celebrationYear: snap.year + 1,
      countdownLabel: 'Midnight in',
      countdownValue: `${pad2(h)}:${pad2(m)}:${pad2(s)}`,
      localTimeFormatted: formatClock(snap),
      timezoneLabel: formatTimeZoneShort(effectiveTimeZone),
      isUserInBangladesh,
      effectiveTimeZone,
    };
  }

  if (snap.month === 1 && snap.day === 1 && snap.hour < 1) {
    const remaining = Math.max(0, 3600 - secondsIntoDay);
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    return {
      active: true,
      phase: 'new-year',
      celebrationYear: snap.year,
      countdownLabel: 'Until 1:00 AM',
      countdownValue: `${pad2(m)}:${pad2(s)}`,
      localTimeFormatted: formatClock(snap),
      timezoneLabel: formatTimeZoneShort(effectiveTimeZone),
      isUserInBangladesh,
      effectiveTimeZone,
    };
  }

  return {
    active: false,
    phase: 'ended',
    celebrationYear: snap.month === 12 ? snap.year + 1 : snap.year,
    countdownLabel: '',
    countdownValue: '',
    localTimeFormatted: formatClock(snap),
    timezoneLabel: formatTimeZoneShort(effectiveTimeZone),
    isUserInBangladesh,
    effectiveTimeZone,
  };
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  angle: number;
  distance: number;
  size: number;
  color: string;
}

const SPARK_COLORS = ['#d4af37', '#f5e1a4', '#090a0e', '#7e8694', '#e5e7eb', '#c9a24b'];

function makeBurst(seed: number): BurstParticle[] {
  const origins = [68, 160, 252];
  const originX = origins[seed % origins.length];
  const originY = 40;
  return Array.from({ length: 18 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 18 + ((seed * 13 + i * 7) % 10) * 0.04;
    const distance = 24 + ((seed * 19 + i * 17) % 30);
    return {
      id: seed * 100 + i,
      x: originX,
      y: originY,
      angle,
      distance,
      size: i % 3 === 0 ? 3.2 : 2.1,
      color: SPARK_COLORS[(seed + i) % SPARK_COLORS.length],
    };
  });
}

function NewYearDoodleArtwork({
  year,
  phase,
  burstSeed,
}: {
  year: number;
  phase: 'eve' | 'new-year';
  burstSeed: number;
}) {
  const digits = String(year);
  const particles = useMemo(() => (burstSeed > 0 ? makeBurst(burstSeed) : []), [burstSeed]);

  return (
    <div className="relative flex h-[76px] w-full max-w-[330px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#090a0e]/[0.08] bg-[#0b0d12] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:w-[300px]">
      {/* Subtle celestial horizon & champagne stardust aura */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 28%, rgba(235,205,126,0.22), transparent 46%), radial-gradient(circle at 80% 34%, rgba(226,232,240,0.18), transparent 48%), radial-gradient(circle at 50% 108%, rgba(255,255,255,0.12), transparent 55%)',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 320 82"
        className="relative z-10 h-full w-full overflow-visible"
        role="img"
        aria-label={`Happy New Year ${digits} animated doodle`}
      >
        <defs>
          <linearGradient id="ny-gold-silver" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f8f9fc" />
            <stop offset="48%" stopColor="#f0d994" />
            <stop offset="100%" stopColor="#d7dce6" />
          </linearGradient>
          <linearGradient id="ny-arc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(240,217,148,0.65)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Orbiting hand-drawn celebration ribbon arc */}
        <motion.path
          d="M 18 64 Q 160 10 302 64"
          fill="none"
          stroke="url(#ny-arc)"
          strokeWidth="1.25"
          strokeDasharray="4 6"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: EDITORIAL_EASE }}
        />

        {/* Ambient left firework burst */}
        <g transform="translate(46, 28)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
            <motion.line
              key={deg}
              x1="0"
              y1="0"
              x2="0"
              y2={idx % 2 === 0 ? -15 : -9}
              stroke={idx % 2 === 0 ? '#f0d994' : '#e5e7eb'}
              strokeWidth="1.3"
              strokeLinecap="round"
              transform={`rotate(${deg})`}
              initial={{ scaleY: 0, opacity: 0 }}
              animate={{
                scaleY: [0, 1, 0.3, 0],
                opacity: [0, 0.95, 0.45, 0],
              }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                repeatDelay: 1.2,
                delay: idx * 0.03,
                ease: 'easeOut',
              }}
            />
          ))}
        </g>

        {/* Ambient right four-point starlight firework */}
        <g transform="translate(274, 24)">
          <motion.path
            d="M 0 -13 Q 1.6 -1.6 13 0 Q 1.6 1.6 0 13 Q -1.6 1.6 -13 0 Q -1.6 -1.6 0 -13 Z"
            fill="#f5e1a4"
            initial={{ scale: 0.4, opacity: 0.4 }}
            animate={{
              scale: [0.55, 1.05, 0.55],
              rotate: [0, 18, 0],
              opacity: [0.45, 1, 0.45],
            }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="-14"
            cy="14"
            r="1.8"
            fill="#e2e8f0"
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }}
          />
        </g>

        {/* Hand-lettered twinkling dot accents */}
        {[
          { cx: 92, cy: 18, r: 1.6, d: 0.2 },
          { cx: 158, cy: 12, r: 2.0, d: 0.9 },
          { cx: 224, cy: 16, r: 1.5, d: 1.5 },
          { cx: 26, cy: 56, r: 1.4, d: 0.4 },
          { cx: 294, cy: 52, r: 1.7, d: 1.1 },
        ].map((star) => (
          <motion.circle
            key={`${star.cx}-${star.cy}`}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill="#f8f9fc"
            animate={{ opacity: [0.2, 0.95, 0.2], y: [0, -2.5, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: star.d, ease: 'easeInOut' }}
          />
        ))}

        {/* Small 4-point star emblem above the digits */}
        <motion.path
          d="M 160 15 Q 160.8 20.2 166 21 Q 160.8 21.8 160 27 Q 159.2 21.8 154 21 Q 159.2 20.2 160 15 Z"
          fill="#f0d994"
          animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Animated Year Wordmark — Doodle stroke-reveal + shimmer fill */}
        <motion.text
          x="160"
          y="58"
          textAnchor="middle"
          fill="url(#ny-gold-silver)"
          stroke="#f5e1a4"
          strokeWidth="0.6"
          className="font-serif italic"
          style={{
            fontSize: '42px',
            fontWeight: 500,
            letterSpacing: '0.12em',
          }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
        >
          {digits}
        </motion.text>

        {/* Subtle underline flourish */}
        <motion.path
          d={phase === 'new-year' ? 'M 94 67 Q 160 76 226 67' : 'M 106 67 Q 160 73 214 67'}
          fill="none"
          stroke="#f0d994"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, delay: 0.35, ease: EDITORIAL_EASE }}
        />

        {/* Interactive Click Firework Burst */}
        <AnimatePresence>
          {particles.map((p) => (
            <motion.circle
              key={p.id}
              cx={p.x}
              cy={p.y}
              r={p.size}
              fill={p.color}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{
                x: Math.cos(p.angle) * p.distance,
                y: Math.sin(p.angle) * p.distance,
                opacity: 0,
                scale: 0.2,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          ))}
        </AnimatePresence>
      </svg>
    </div>
  );
}

export function NewYearDoodle() {
  const systemTz = useMemo(() => getSystemTimeZone(), []);
  const [mode, setMode] = useState<TimeMode>('local');
  const [now, setNow] = useState<Date>(() => new Date());
  const [dismissed, setDismissed] = useState(false);
  const [burstSeed, setBurstSeed] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const state = useMemo(() => computeDoodleState(now, mode, systemTz), [now, mode, systemTz]);

  const handleCelebrate = useCallback(() => {
    setBurstSeed((prev) => prev + 1);
  }, []);

  const toggleTimeMode = useCallback(() => {
    setMode((prev) => (prev === 'local' ? 'bangladesh' : 'local'));
  }, []);

  const headline = `Happy New Year ${state.celebrationYear}`;

  const subline =
    state.phase === 'new-year'
      ? `Celebration doodle live until 1:00 AM in ${state.timezoneLabel}.`
      : `Counting down to midnight in ${state.timezoneLabel} — active until 1:00 AM.`;

  return (
    <AnimatePresence>
      {!dismissed && state.active && (
        <motion.aside
          key="new-year-doodle"
          role="region"
          aria-label={`Happy New Year ${state.celebrationYear} Doodle`}
          initial={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          className="relative z-20 mx-auto mb-8 w-full max-w-[1280px] px-6 lg:mb-10"
        >
        <div className="liquid-glass-light border-glow-trace group relative flex flex-col gap-4 overflow-hidden rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          {/* Interactive Doodle Plate */}
          <button
            type="button"
            onClick={handleCelebrate}
            title="Click to launch a celebratory spark burst"
            className="w-full cursor-pointer text-left transition-transform duration-300 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#090a0e] sm:w-auto rounded-xl"
          >
            <NewYearDoodleArtwork
              year={state.celebrationYear}
              phase={state.phase === 'new-year' ? 'new-year' : 'eve'}
              burstSeed={burstSeed}
            />
          </button>

          {/* Editorial Greeting Copy & Live Countdown */}
          <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:pl-2">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.06em] text-[#525966] uppercase">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#9c7a1f]" />
                <span>
                  {state.phase === 'new-year'
                    ? 'Seasonal Doodle · Now Live'
                    : 'New Year’s Eve Doodle'}
                </span>
              </div>
              <p className="font-serif text-[22px] font-medium leading-tight tracking-[-0.015em] text-[#090a0e] sm:text-[24px]">
                {headline}
                <span className="ml-2 font-sans text-xs font-medium text-[#6e7585]">
                  from AIRCIMPco
                </span>
              </p>
              <p className="text-xs leading-relaxed text-[#525966]">{subline}</p>
            </div>

            {/* Live Clock, Timezone Toggle & Dismiss */}
            <div className="flex flex-wrap items-center gap-3 sm:shrink-0 sm:flex-nowrap">
              <div className="rounded-xl border border-[#090a0e]/[0.09] bg-white/80 px-3.5 py-2 text-left sm:text-right">
                <p className="text-[10px] font-medium uppercase tracking-[0.05em] text-[#6e7585]">
                  {state.countdownLabel}
                </p>
                <p className="font-mono text-sm font-semibold tabular-nums text-[#090a0e]">
                  {state.countdownValue}
                </p>
                <p className="font-mono text-[10px] tabular-nums text-[#6e7585]">
                  {state.localTimeFormatted}
                </p>
              </div>

              {!state.isUserInBangladesh && (
                <button
                  type="button"
                  onClick={toggleTimeMode}
                  aria-label="Toggle between local time and Bangladesh Standard Time"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#090a0e]/12 bg-white px-3 py-2 text-[11px] font-semibold text-[#090a0e] transition-colors hover:bg-[#f3f5f8] whitespace-nowrap"
                >
                  <Globe className="h-3.5 w-3.5 text-[#525966]" />
                  <span>{mode === 'local' ? 'View BD Time' : 'View Local'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss Happy New Year doodle"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#090a0e]/10 bg-white/80 text-[#525966] transition-colors hover:bg-white hover:text-[#090a0e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
