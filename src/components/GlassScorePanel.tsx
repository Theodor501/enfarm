import React, { useEffect, useState } from 'react';
import { Flame, ShieldAlert, Sparkles, Trophy } from 'lucide-react';
import { formatCompactMs } from '../utils/scoring';

interface GlassScorePanelProps {
  totalScore: number;
  pointsEarned: number;
  timeTakenMs: number;
  cheated: boolean;
  streakAfter?: number;
  streakBonus?: number;
  bossDefeated?: boolean;
}

export const GlassScorePanel: React.FC<GlassScorePanelProps> = ({
  totalScore,
  pointsEarned,
  timeTakenMs,
  cheated,
  streakAfter = 0,
  streakBonus = 0,
  bossDefeated = false,
}) => {
  const startScore = Math.max(0, totalScore - Math.max(0, pointsEarned));
  const [displayedScore, setDisplayedScore] = useState<number>(
    pointsEarned > 0 ? startScore : totalScore
  );
  const [displayedEarned, setDisplayedEarned] = useState<number>(0);
  const [counting, setCounting] = useState<boolean>(pointsEarned > 0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || pointsEarned <= 0) {
      setDisplayedScore(totalScore);
      setDisplayedEarned(pointsEarned);
      setCounting(false);
      return;
    }

    const fromScore = Math.max(0, totalScore - pointsEarned);
    const durationMs = 950;
    let rafId = 0;
    let startTime = 0;

    setCounting(true);
    setDisplayedScore(fromScore);
    setDisplayedEarned(0);

    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min(1, (ts - startTime) / durationMs);
      // Smooth ease-out quintic curve
      const eased = 1 - Math.pow(1 - progress, 4);

      setDisplayedScore(Math.round(fromScore + (totalScore - fromScore) * eased));
      setDisplayedEarned(Math.round(pointsEarned * eased));

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayedScore(totalScore);
        setDisplayedEarned(pointsEarned);
        setCounting(false);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [totalScore, pointsEarned]);

  const isPositive = !cheated && pointsEarned > 0;

  return (
    <div
      className={`relative overflow-hidden rounded-3xl p-[1.5px] shadow-lg ${
        cheated
          ? 'bg-gradient-to-br from-red-300/80 via-rose-200/70 to-amber-200/60'
          : bossDefeated
          ? 'bg-gradient-to-br from-[#FDE047] via-[#F59E0B] to-[#22C55E]'
          : isPositive
          ? 'bg-gradient-to-br from-[#86EFAC] via-[#34D399] to-[#FDE047]/80'
          : 'bg-gradient-to-br from-[#CBD5E1] via-[#E2E8F0] to-[#BBF7D0]'
      }`}
    >
      {/* Ambient Color Orbs Behind Frosted Glass */}
      <div
        className={`relative overflow-hidden rounded-[22px] px-4 py-5 sm:px-6 sm:py-6 ${
          cheated
            ? 'bg-gradient-to-br from-[#FEF2F2] via-[#FFF1F2] to-[#FEF3C7]/60'
            : bossDefeated
            ? 'bg-gradient-to-br from-[#FFFBEB] via-[#ECFDF5] to-[#FEF3C7]'
            : isPositive
            ? 'bg-gradient-to-br from-[#ECFDF5] via-[#DCFCE7] to-[#FEF9C3]/65'
            : 'bg-gradient-to-br from-[#F8FAFC] via-[#F1F5F9] to-[#ECFDF5]'
        }`}
      >
        <div
          aria-hidden="true"
          className={`hidden sm:block pointer-events-none absolute -top-10 -left-10 w-36 h-36 rounded-full blur-2xl opacity-75 ${
            cheated ? 'bg-red-300/60' : isPositive ? 'bg-emerald-300/70' : 'bg-slate-300/50'
          }`}
        />
        <div
          aria-hidden="true"
          className={`hidden sm:block pointer-events-none absolute -bottom-10 -right-8 w-40 h-40 rounded-full blur-2xl opacity-75 ${
            cheated ? 'bg-amber-300/50' : isPositive ? 'bg-amber-300/60' : 'bg-emerald-200/50'
          }`}
        />

        {/* Frosted Glass Panel (lightweight translucent gradient on mobile, full blur on sm+) */}
        <div className="relative bg-white/88 sm:bg-white/55 sm:backdrop-blur-xl border border-white/90 rounded-2xl px-4 py-5 sm:px-6 sm:py-6 text-center shadow-[0_12px_32px_-8px_rgba(20,83,45,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] overflow-hidden">
          {/* Subtle Specular Glass Sheen */}
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-streak-shimmer"
          />

          {/* Top Status Pill + Time */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold sm:backdrop-blur-md border shadow-xs ${
                cheated
                  ? 'bg-red-500/15 border-red-400/50 text-red-700'
                  : isPositive
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-[#15803D]'
                  : 'bg-slate-500/10 border-slate-400/35 text-slate-700'
              }`}
            >
              {cheated ? (
                <ShieldAlert className="w-3.5 h-3.5" />
              ) : isPositive ? (
                <Sparkles className="w-3.5 h-3.5" />
              ) : (
                <Trophy className="w-3.5 h-3.5" />
              )}
              <span>
                {cheated
                  ? 'Vi phạm rời màn hình > 10s'
                  : isPositive
                  ? `+${displayedEarned} điểm`
                  : '0 điểm — Chưa chính xác'}
              </span>
            </span>

            <span className="font-mono text-xs font-bold text-[#334155]/85 tabular-nums bg-white/80 sm:bg-white/60 border border-white/80 px-2.5 py-1 rounded-full">
              {formatCompactMs(timeTakenMs)}
            </span>
          </div>

          {/* Smooth Count-Up Gradient Text Hero Score */}
          <div className="relative z-10 space-y-1">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#4B5E44]/85">
              Tổng điểm của bạn
            </div>
            <div
              className={`font-display text-5xl sm:text-6xl font-black tracking-tight tabular-nums leading-none py-1 transition-transform duration-300 ${
                counting ? 'scale-105' : 'scale-100'
              } bg-clip-text text-transparent ${
                cheated
                  ? 'bg-gradient-to-b from-red-600 via-rose-500 to-red-800 sm:drop-shadow-[0_4px_12px_rgba(220,38,38,0.2)]'
                  : isPositive
                  ? 'bg-gradient-to-b from-[#047857] via-[#16A34A] to-[#0F766E] sm:drop-shadow-[0_6px_16px_rgba(22,163,74,0.28)]'
                  : 'bg-gradient-to-b from-slate-600 via-slate-700 to-slate-900 sm:drop-shadow-[0_4px_10px_rgba(15,23,42,0.12)]'
              }`}
            >
              {displayedScore.toLocaleString('vi-VN')}
            </div>

            {streakBonus > 0 && !cheated && (
              <div className="pt-1.5 flex items-center justify-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#FEF3C7]/95 to-[#FDE68A]/95 border border-[#F59E0B]/50 text-[#92400E] font-mono text-xs font-extrabold shadow-xs">
                  <Flame className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>
                    +{streakBonus} Win Streak x{streakAfter}
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
