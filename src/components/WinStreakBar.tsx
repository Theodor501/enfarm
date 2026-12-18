import React from 'react';
import { Flame, Sparkles, Zap } from 'lucide-react';
import { calculateStreakBonus } from '../utils/scoring';

interface WinStreakBarProps {
  streak: number;
  maxStreak: number;
  lastBonusEarned?: number;
}

export const WinStreakBar: React.FC<WinStreakBarProps> = ({
  streak,
  maxStreak,
  lastBonusEarned = 0,
}) => {
  const safeStreak = Math.max(0, streak);
  const nextBonus = calculateStreakBonus(safeStreak + 1);
  const currentBonus = calculateStreakBonus(safeStreak);
  const progressSteps = 6;
  const fillPercent = Math.min(100, Math.round((safeStreak / progressSteps) * 100));

  const tier =
    safeStreak >= 5
      ? {
          label: 'SIÊU CHUỖI ENFARM!',
          border: 'border-[#F59E0B]',
          bg: 'from-[#FFFBEB] via-[#FEF3C7] to-[#FFEDD5]',
          barGradient: 'from-[#EF4444] via-[#F59E0B] to-[#FACC15]',
          badgeBg: 'from-[#EA580C] to-[#F59E0B]',
          textColor: 'text-[#9A3412]',
        }
      : safeStreak >= 3
      ? {
          label: 'CHÁY RỰC CHỐT ĐƠN!',
          border: 'border-[#FB923C]',
          bg: 'from-[#FFF7ED] to-[#FEF3C7]',
          barGradient: 'from-[#F97316] via-[#F59E0B] to-[#4ADE80]',
          badgeBg: 'from-[#F97316] to-[#EAB308]',
          textColor: 'text-[#9A3412]',
        }
      : safeStreak >= 1
      ? {
          label: safeStreak === 1 ? 'KHỞI ĐỘNG CHUỖI ĐÚNG' : 'ĐANG VÀO PHONG ĐỘ!',
          border: 'border-[#4ADE80]',
          bg: 'from-[#F0FDF4] to-[#DCFCE7]',
          barGradient: 'from-[#166534] via-[#22C55E] to-[#4ADE80]',
          badgeBg: 'from-[#166534] to-[#22C55E]',
          textColor: 'text-[#166534]',
        }
      : {
          label: 'WIN STREAK',
          border: 'border-[#D1FAE5]',
          bg: 'from-white to-[#F4FBF2]',
          barGradient: 'from-[#86EFAC] to-[#22C55E]',
          badgeBg: 'from-[#64748B] to-[#475569]',
          textColor: 'text-[#4B5E44]',
        };

  return (
    <div
      key={`streak-${safeStreak}`}
      className={`rounded-2xl border-2 ${tier.border} bg-gradient-to-r ${tier.bg} px-3 py-1.5 sm:px-3.5 sm:py-2.5 shadow-sm transition-all ${
        safeStreak > 0 ? 'animate-streak-pop' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br ${tier.badgeBg} text-white flex items-center justify-center shadow-sm shrink-0 ${
              safeStreak >= 2 ? 'animate-flame-pulse' : ''
            }`}
          >
            {safeStreak >= 4 ? (
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
            ) : (
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={`font-display text-xs sm:text-sm font-extrabold truncate ${tier.textColor}`}>
                {tier.label}
              </span>
              <span className="font-mono text-[11px] sm:text-xs font-extrabold px-1.5 sm:px-2 py-0.5 rounded-lg bg-white/90 border border-black/10 text-[#142912] tabular-nums shrink-0">
                x{safeStreak}
              </span>
            </div>
            <div className="text-[10px] sm:text-[11px] font-bold text-[#4B5E44] truncate">
              {safeStreak >= 2 ? (
                <span>
                  Đang cộng <strong className="text-[#D97706]">+{currentBonus}đ</strong> · Tiếp:{' '}
                  <strong className="text-[#166534]">+{nextBonus}đ</strong>
                </span>
              ) : safeStreak === 1 ? (
                <span>
                  Đúng tiếp kích hoạt thưởng <strong className="text-[#166534]">+{nextBonus}đ</strong>
                </span>
              ) : (
                <span>Đúng liên tiếp cộng thưởng (+20đ → +120đ/câu)</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {lastBonusEarned > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-white font-mono text-[11px] sm:text-xs font-extrabold shadow-sm animate-bounce">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              +{lastBonusEarned}đ
            </span>
          )}
          {maxStreak >= 2 && (
            <span className="text-[10px] sm:text-[11px] font-mono font-bold text-[#4B5E44] bg-white/80 px-1.5 sm:px-2 py-0.5 rounded-lg border border-black/5 tabular-nums">
              Kỷ lục: x{maxStreak}
            </span>
          )}
        </div>
      </div>

      {/* Animated Progress Bar + Step Milestones */}
      <div className="relative h-2.5 sm:h-3.5 w-full rounded-full bg-white/90 border border-black/10 overflow-hidden">
        <div
          className={`relative h-full rounded-full bg-gradient-to-r ${tier.barGradient} transition-all duration-500 ease-out overflow-hidden`}
          style={{ width: `${Math.max(safeStreak > 0 ? 14 : 0, fillPercent)}%` }}
        >
          {safeStreak > 0 && (
            <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-streak-shimmer" />
          )}
        </div>

        {/* Step Dividers (1..6) */}
        <div className="absolute inset-0 grid grid-cols-6 pointer-events-none">
          {Array.from({ length: progressSteps }).map((_, idx) => {
            const stepNum = idx + 1;
            const reached = safeStreak >= stepNum;
            return (
              <div
                key={stepNum}
                className="border-r last:border-r-0 border-black/10 flex items-center justify-end pr-1.5"
              >
                <span
                  className={`font-mono text-[9px] font-extrabold ${
                    reached ? 'text-white drop-shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  {stepNum === 6 ? '6+' : stepNum}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
