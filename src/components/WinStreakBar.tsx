import React, { useEffect, useRef, useState } from 'react';
import { Flame } from 'lucide-react';
import { calculateStreakBonus } from '../utils/scoring';

interface WinStreakBarProps {
  streak: number;
  maxStreak?: number;
  lastBonusEarned?: number;
}

// Track previous fill ratio so smooth acceleration persists even if parent ever re-mounts
const PROGRESS_STEPS = 6;

export const WinStreakBar: React.FC<WinStreakBarProps> = ({
  streak,
  lastBonusEarned = 0,
}) => {
  const safeStreak = Math.max(0, streak);
  const currentBonus = calculateStreakBonus(safeStreak);
  const shownBonus = lastBonusEarned > 0 ? lastBonusEarned : safeStreak >= 2 ? currentBonus : 0;
  const targetRatio =
    safeStreak > 0 ? Math.min(1, Math.max(0.16, safeStreak / PROGRESS_STEPS)) : 0;

  const fillElRef = useRef<HTMLDivElement | null>(null);
  const glowElRef = useRef<HTMLDivElement | null>(null);
  const currentRatioRef = useRef<number>(targetRatio);
  const rafRef = useRef<number | null>(null);
  const prevStreakRef = useRef<number>(safeStreak);
  const [burstActive, setBurstActive] = useState<boolean>(false);

  // Silky 60/120fps GPU scaleX animation: starts gently slow, then smoothly accelerates into the target
  useEffect(() => {
    const applyScale = (ratio: number) => {
      if (fillElRef.current) {
        fillElRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (glowElRef.current) {
        glowElRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const from = currentRatioRef.current;
    const to = targetRatio;

    if (prefersReduced || Math.abs(to - from) < 0.002) {
      currentRatioRef.current = to;
      applyScale(to);
      return;
    }

    // Slow start -> smooth acceleration (ease-in) when climbing; quick smooth ease-out when resetting to 0
    const isIncreasing = to > from;
    const durationMs = isIncreasing ? 880 : 420;
    let startTime = 0;

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = isIncreasing ? Math.pow(t, 2.35) : 1 - Math.pow(1 - t, 3);
      const next = from + (to - from) * eased;
      currentRatioRef.current = next;
      applyScale(next);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        currentRatioRef.current = to;
        applyScale(to);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [targetRatio]);

  useEffect(() => {
    if (safeStreak > prevStreakRef.current) {
      setBurstActive(true);
      const t = window.setTimeout(() => setBurstActive(false), 920);
      prevStreakRef.current = safeStreak;
      return () => window.clearTimeout(t);
    }
    prevStreakRef.current = safeStreak;
    return undefined;
  }, [safeStreak]);

  const level = Math.min(6, safeStreak);

  // Entire bar progressively ignites into a roaring flame as consecutive answers increase
  const tier =
    safeStreak >= 5
      ? {
          container:
            'border-[#F97316] bg-gradient-to-r from-[#FFF7ED] via-[#FFEDD5] to-[#FEF3C7] shadow-[0_0_22px_rgba(249,115,22,0.38)]',
          flameWrap:
            'bg-gradient-to-br from-[#B91C1C] via-[#EA580C] to-[#FACC15] text-white shadow-[0_0_24px_rgba(239,68,68,0.85)]',
          fireStyle:
            'linear-gradient(90deg, #B91C1C 0%, #EA580C 24%, #F97316 48%, #FACC15 72%, #EF4444 100%)',
          fireAnim: 'animate-fire-bar-flow-fast',
          glowColor: 'bg-gradient-to-r from-[#EF4444]/65 via-[#F97316]/75 to-[#FACC15]/70',
          streakPill:
            'bg-gradient-to-r from-[#DC2626] via-[#EA580C] to-[#F59E0B] text-white shadow-sm',
          flameScale: 1.16,
          barHeight: 'h-4 sm:h-4.5',
        }
      : safeStreak >= 3
      ? {
          container:
            'border-[#FB923C] bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#FFEDD5] shadow-[0_0_16px_rgba(249,115,22,0.28)]',
          flameWrap:
            'bg-gradient-to-br from-[#EA580C] via-[#F97316] to-[#FACC15] text-white shadow-[0_0_18px_rgba(249,115,22,0.72)]',
          fireStyle:
            'linear-gradient(90deg, #EA580C 0%, #F97316 32%, #FBBF24 62%, #F59E0B 82%, #EA580C 100%)',
          fireAnim: 'animate-fire-bar-flow-fast',
          glowColor: 'bg-gradient-to-r from-[#F97316]/55 via-[#FBBF24]/65 to-[#F59E0B]/55',
          streakPill:
            'bg-gradient-to-r from-[#F97316] to-[#EAB308] text-white shadow-sm',
          flameScale: 1.11,
          barHeight: 'h-3.5 sm:h-4',
        }
      : safeStreak >= 1
      ? {
          container:
            'border-[#86EFAC] bg-gradient-to-r from-[#F0FDF4] via-[#ECFDF5] to-[#FEF9C3]/75 shadow-[0_0_12px_rgba(34,197,94,0.22)]',
          flameWrap:
            'bg-gradient-to-br from-[#16A34A] via-[#84CC16] to-[#F59E0B] text-white shadow-[0_0_12px_rgba(245,158,11,0.45)]',
          fireStyle:
            'linear-gradient(90deg, #16A34A 0%, #22C55E 35%, #A3E635 68%, #FACC15 100%)',
          fireAnim: 'animate-fire-bar-flow',
          glowColor: 'bg-gradient-to-r from-[#22C55E]/40 via-[#A3E635]/45 to-[#FACC15]/45',
          streakPill:
            'bg-gradient-to-r from-[#15803D] to-[#22C55E] text-white shadow-sm',
          flameScale: safeStreak === 1 ? 1.03 : 1.07,
          barHeight: 'h-3.5 sm:h-4',
        }
      : {
          container: 'border-[#D1FAE5] bg-white/95',
          flameWrap: 'bg-[#E2E8F0] text-[#94A3B8]',
          fireStyle: 'linear-gradient(90deg, #86EFAC 0%, #22C55E 100%)',
          fireAnim: '',
          glowColor: 'opacity-0',
          streakPill: 'bg-[#F1F5F9] text-[#64748B]',
          flameScale: 1,
          barHeight: 'h-3.5 sm:h-4',
        };

  return (
    <div
      className={`relative rounded-2xl border-2 px-3 py-2 flex items-center gap-2.5 sm:gap-3 transition-[background-color,border-color,box-shadow] duration-500 ${tier.container}`}
      aria-label={`Chuỗi thắng x${safeStreak}`}
    >
      {/* Left Main Flame Icon (smoothly glows brighter & larger per streak) */}
      <div className="relative shrink-0">
        {level >= 1 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-1.5 w-2 h-2 rounded-full bg-[#FACC15] animate-ember-rise"
          />
        )}
        {level >= 3 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#FB923C] animate-ember-rise-alt"
            style={{ animationDelay: '0.3s' }}
          />
        )}

        <div
          className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-[transform,background,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${tier.flameWrap} ${
            safeStreak >= 2 ? 'animate-flame-pulse' : ''
          }`}
          style={{
            transform: `scale(${burstActive ? tier.flameScale + 0.12 : tier.flameScale})`,
          }}
        >
          <Flame
            className={`w-5 h-5 sm:w-5.5 sm:h-5.5 ${
              safeStreak > 0 ? 'fill-current drop-shadow-[0_0_6px_rgba(255,255,255,0.85)]' : ''
            }`}
          />
        </div>
      </div>

      {/* Seamless Burning Progress Bar — Pure GPU scaleX (no tip icon, whole bar ignites!) */}
      <div className={`relative flex-1 ${tier.barHeight} rounded-full bg-black/8 overflow-visible`}>
        {/* Soft burning aura glowing outward behind the filled bar (locked to same RAF loop) */}
        <div
          ref={glowElRef}
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-y-1 inset-x-0 rounded-full origin-left will-change-transform ${
            safeStreak > 0 ? 'animate-fire-heat-glow' : 'opacity-0'
          } ${tier.glowColor}`}
        />

        {/* Inner clipped track with flowing fire gradient */}
        <div className="relative w-full h-full rounded-full overflow-hidden">
          <div
            ref={fillElRef}
            className={`relative w-full h-full rounded-full origin-left will-change-transform ${tier.fireAnim}`}
            style={{
              backgroundImage: tier.fireStyle,
            }}
          >
            {safeStreak > 0 && (
              <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-streak-shimmer" />
            )}
          </div>
        </div>

        {/* Rising flame sparks along the lit portion of the bar as streak climbs */}
        {level >= 2 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 left-[18%] w-1.5 h-1.5 rounded-full bg-[#FDE047] animate-ember-rise"
          />
        )}
        {level >= 3 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-[40%] w-2 h-2 rounded-full bg-[#FB923C] animate-ember-rise-alt"
            style={{ animationDelay: '0.28s' }}
          />
        )}
        {level >= 4 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 left-[60%] w-1.5 h-1.5 rounded-full bg-[#FACC15] animate-ember-rise"
            style={{ animationDelay: '0.52s' }}
          />
        )}
        {level >= 5 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-[78%] w-2 h-2 rounded-full bg-[#EF4444] animate-ember-rise-alt"
            style={{ animationDelay: '0.18s' }}
          />
        )}
        {level >= 6 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-[90%] w-2 h-2 rounded-full bg-[#FEF08A] animate-ember-rise"
            style={{ animationDelay: '0.42s' }}
          />
        )}
      </div>

      {/* Streak & Bonus Point Pills (pure numbers, no "đ") */}
      <div className="flex items-center gap-1.5 shrink-0">
        {shownBonus > 0 && (
          <span
            className={`inline-flex items-center px-2 py-1 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#FB923C] to-[#EF4444] text-white font-mono text-xs font-black tabular-nums shadow-sm transition-transform duration-300 ${
              burstActive || lastBonusEarned > 0 ? 'scale-105' : 'scale-100'
            }`}
          >
            +{shownBonus}
          </span>
        )}
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-xl font-mono text-xs sm:text-sm font-black tabular-nums transition-transform duration-300 ${tier.streakPill} ${
            burstActive ? 'scale-110' : 'scale-100'
          }`}
        >
          x{safeStreak}
        </span>
      </div>
    </div>
  );
};
