import React, { useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Clock, Crown, Download, Flame, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { PlayerState } from '../types/game';
import { formatCompactMs, sortLeaderboard } from '../utils/scoring';
import { soundFx } from '../utils/soundFx';
import { ChibiAvatar, PodiumChibiCharacter } from './ChibiAvatars';

interface PodiumViewProps {
  players: PlayerState[];
  totalQuestions: number;
  onPlayAgain?: () => void;
  isSolo?: boolean;
}

export const PodiumView: React.FC<PodiumViewProps> = ({
  players,
  totalQuestions,
  onPlayAgain,
  isSolo = false,
}) => {
  const ranked = sortLeaderboard(players);
  const top3 = ranked.slice(0, 3);
  const first = top3[0];
  const second = top3[1];
  const third = top3[2];

  const launchChampionFireworks = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const luxuryColors = ['#FDE047', '#F59E0B', '#22C55E', '#38BDF8', '#FFFFFF'];

    // Center Champion burst right above #1
    confetti({
      particleCount: 85,
      spread: 95,
      startVelocity: 40,
      origin: { x: 0.5, y: 0.34 },
      colors: luxuryColors,
    });

    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 65,
        startVelocity: 36,
        origin: { x: 0.32, y: 0.45 },
        colors: luxuryColors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 65,
        startVelocity: 36,
        origin: { x: 0.68, y: 0.45 },
        colors: luxuryColors,
      });
    }, 260);
  }, []);

  useEffect(() => {
    soundFx.playVictory();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    launchChampionFireworks();

    const end = Date.now() + 4200;
    const colors = ['#FDE047', '#F59E0B', '#4ADE80', '#FFFFFF'];
    let rafId = 0;
    let tick = 0;

    const frame = () => {
      tick += 1;
      if (tick % 3 === 0) {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 58,
          origin: { x: 0.08, y: 0.65 },
          colors,
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 58,
          origin: { x: 0.92, y: 0.65 },
          colors,
        });
      }
      if (tick % 24 === 0) {
        confetti({
          particleCount: 32,
          spread: 85,
          startVelocity: 32,
          origin: { x: 0.5, y: 0.32 },
          colors,
        });
      }
      if (Date.now() < end) {
        rafId = requestAnimationFrame(frame);
      }
    };
    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [launchChampionFireworks]);

  const handleExportCsv = () => {
    const header = [
      'Hang',
      'Ten',
      'Vai_Tro',
      'Diem',
      'Tong_Thoi_Gian',
      'Tong_Thoi_Gian_ms',
      'Ky_Luc_Win_Streak',
      'Boss_Da_Diet',
      'Trang_Thai',
    ];
    const rows = ranked.map((p, idx) => [
      idx + 1,
      `"${p.name.replace(/"/g, '""')}"`,
      p.avatarId,
      p.score,
      formatCompactMs(p.totalTimeMs),
      p.totalTimeMs,
      p.maxStreak ?? 0,
      p.bossesDefeated ?? 0,
      p.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enfarm-ket-qua-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Luxury Ceremonial Victory Stage */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#F59E0B]/70 bg-gradient-to-br from-[#032518] via-[#064E3B] to-[#0A2E1A] p-6 md:p-10 text-center text-white shadow-2xl">
        {/* Ambient Golden Spotlight & Rays */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 28%, rgba(250, 204, 21, 0.26), transparent 58%), radial-gradient(circle at 18% 80%, rgba(16, 185, 129, 0.22), transparent 50%), radial-gradient(circle at 82% 80%, rgba(245, 158, 11, 0.18), transparent 50%)',
          }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] opacity-20 animate-spotlight-spin"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg 20deg, rgba(253,224,71,0.45) 25deg 35deg, transparent 40deg 80deg, rgba(253,224,71,0.35) 85deg 95deg, transparent 100deg 140deg, rgba(253,224,71,0.45) 145deg 155deg, transparent 160deg 200deg, rgba(253,224,71,0.35) 205deg 215deg, transparent 220deg 260deg, rgba(253,224,71,0.45) 265deg 275deg, transparent 280deg 320deg, rgba(253,224,71,0.35) 325deg 335deg, transparent 340deg 360deg)',
            borderRadius: '9999px',
          }}
        />

        {/* Header Celebration */}
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#F59E0B]/25 via-[#FDE047]/20 to-[#F59E0B]/25 border border-[#FDE047]/50 text-xs font-extrabold tracking-widest uppercase text-[#FEF08A]">
            <Crown className="w-4 h-4 text-[#FDE047]" />
            <span>Vinh Danh Bảng Vàng enfarm</span>
            <Crown className="w-4 h-4 text-[#FDE047]" />
          </div>

          <h2 className="font-display text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#FEF9C3] via-[#FDE047] to-[#F59E0B] drop-shadow-sm">
            Nhà Vô Địch Hành Trình Chốt Đơn!
          </h2>
          <p className="text-xs md:text-sm font-semibold text-[#D1FAE5]/85">
            Xếp hạng theo Tổng điểm cao nhất · Hòa điểm ưu tiên Tổng thời gian nhanh nhất (ms)
          </p>
        </div>

        {/* Top 3 Real Full-Body Chibi Podium: #2 - #1 - #3 */}
        <div className="relative z-10 mt-10 grid grid-cols-3 gap-2 sm:gap-5 md:gap-8 items-end max-w-4xl mx-auto">
          {/* 2nd Place - Cool Ace Pose */}
          <div className="flex flex-col items-center">
            {second ? (
              <>
                <div className="mb-1 flex flex-col items-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#CBD5E1] to-[#F8FAFC] text-[#0F172A] font-display text-[11px] font-extrabold shadow">
                    Á QUÂN #2
                  </span>
                  <div className="mt-1">
                    <PodiumChibiCharacter
                      avatarId={second.avatarId}
                      outfitId={second.outfitId}
                      rank={2}
                      size={132}
                    />
                  </div>
                </div>
                <div className="font-display font-extrabold text-sm md:text-lg text-white truncate max-w-full">
                  {second.name}
                </div>
                <div className="text-xs md:text-sm font-mono font-extrabold text-[#FFFFFF] tabular-nums">
                  {second.score} đ
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono font-bold text-[#E2E8F0] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#94A3B8]" />
                    {formatCompactMs(second.totalTimeMs)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#FDE047]">
                    <Flame className="w-3 h-3" />
                    Streak x{second.maxStreak ?? 0}
                  </span>
                </div>
                <div className="mt-3 w-full h-24 md:h-32 rounded-t-2xl bg-gradient-to-b from-[#F1F5F9] via-[#CBD5E1] to-[#64748B] border-t-4 border-white/90 shadow-lg flex flex-col items-center justify-center">
                  <span className="font-display text-3xl md:text-4xl font-extrabold text-[#1E293B]">
                    #2
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#334155]">
                    Bạc Vinh Quang
                  </span>
                </div>
              </>
            ) : (
              <div className="w-full h-24 rounded-t-2xl bg-white/5 border border-white/10" />
            )}
          </div>

          {/* 1st Place - Royal Champion Pose + Fireworks Spotlight */}
          <div className="flex flex-col items-center">
            {first ? (
              <>
                <div className="relative mb-1 flex flex-col items-center">
                  {/* Fireworks Halo Burst Behind Champion */}
                  <div className="pointer-events-none absolute top-4 w-44 h-44 rounded-full bg-gradient-to-tr from-[#F59E0B]/30 via-[#FDE047]/25 to-[#22C55E]/25 blur-2xl" />

                  <span className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FDE047] to-[#F59E0B] text-[#451A03] font-display text-xs md:text-sm font-extrabold shadow-lg">
                    <Trophy className="w-4 h-4" />
                    QUÁN QUÂN #1
                  </span>

                  <div className="relative z-10 mt-1">
                    <PodiumChibiCharacter
                      avatarId={first.avatarId}
                      outfitId={first.outfitId}
                      rank={1}
                      size={168}
                    />
                  </div>
                </div>

                <div className="font-display font-extrabold text-base md:text-2xl text-[#FEF08A] truncate max-w-full drop-shadow">
                  {first.name}
                </div>
                <div className="text-sm md:text-base font-mono font-extrabold text-white tabular-nums">
                  {first.score} đ
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-xs font-mono font-bold text-[#D1FAE5] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FEF08A]" />
                    {formatCompactMs(first.totalTimeMs)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#FDE047]">
                    <Flame className="w-3.5 h-3.5" />
                    Streak x{first.maxStreak ?? 0}
                  </span>
                </div>

                <div className="mt-3 w-full h-36 md:h-44 rounded-t-2xl bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#92400E] border-t-4 border-[#FEF9C3] shadow-2xl flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-streak-shimmer" />
                  <Trophy className="w-10 h-10 md:w-12 md:h-12 text-[#78350F] drop-shadow" />
                  <span className="font-display text-2xl md:text-3xl font-extrabold text-[#451A03] mt-1">
                    #1
                  </span>
                </div>
              </>
            ) : null}
          </div>

          {/* 3rd Place - Hero Power Pose */}
          <div className="flex flex-col items-center">
            {third ? (
              <>
                <div className="mb-1 flex flex-col items-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FDBA74] to-[#EA580C] text-white font-display text-[11px] font-extrabold shadow">
                    QUÝ QUÂN #3
                  </span>
                  <div className="mt-1">
                    <PodiumChibiCharacter
                      avatarId={third.avatarId}
                      outfitId={third.outfitId}
                      rank={3}
                      size={124}
                    />
                  </div>
                </div>
                <div className="font-display font-extrabold text-sm md:text-lg text-white truncate max-w-full">
                  {third.name}
                </div>
                <div className="text-xs md:text-sm font-mono font-extrabold text-white tabular-nums">
                  {third.score} đ
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono font-bold text-[#FED7AA] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#FDBA74]" />
                    {formatCompactMs(third.totalTimeMs)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#FDE047]">
                    <Flame className="w-3 h-3" />
                    Streak x{third.maxStreak ?? 0}
                  </span>
                </div>
                <div className="mt-3 w-full h-20 md:h-24 rounded-t-2xl bg-gradient-to-b from-[#FED7AA] via-[#D97706] to-[#78350F] border-t-4 border-[#FFEDD5]/90 shadow-lg flex flex-col items-center justify-center">
                  <span className="font-display text-2xl md:text-3xl font-extrabold text-[#451A03]">
                    #3
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#451A03]/85">
                    Đồng Bản Lĩnh
                  </span>
                </div>
              </>
            ) : (
              <div className="w-full h-20 rounded-t-2xl bg-white/5 border border-white/10" />
            )}
          </div>
        </div>

        {/* Celebratory Action Buttons */}
        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
          {first && (
            <button
              type="button"
              onClick={() => {
                soundFx.playVictory();
                launchChampionFireworks();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#F59E0B] via-[#FDE047] to-[#F59E0B] text-[#451A03] font-display text-sm font-extrabold hover:brightness-105 cursor-pointer shadow-lg"
            >
              <Sparkles className="w-4 h-4" />
              Tung pháo hoa tung hô {first.name}!
            </button>
          )}
          {!isSolo && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-sm text-sm font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Xuất bảng điểm CSV
            </button>
          )}
          {onPlayAgain && (
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#22C55E] to-[#10B981] text-white font-display text-sm font-extrabold hover:brightness-105 cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-4 h-4" />
              {isSolo ? 'Chơi thử lại từ đầu' : 'Mở ván mới'}
            </button>
          )}
        </div>
      </div>

      {/* Full Leaderboard Table */}
      <div className="bg-white border border-[#BBF7D0] rounded-3xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-[#DCFCE7] flex items-center justify-between bg-gradient-to-r from-[#F0FDF4] to-white">
          <h3 className="font-display text-lg font-extrabold text-[#142912]">
            Bảng xếp hạng chung cuộc ({ranked.length} người chơi)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F9FBF7] border-b border-[#E2EBD9] text-xs font-extrabold text-[#166534]">
                <th className="py-3 px-4">Hạng</th>
                <th className="py-3 px-4">Nhân sự</th>
                <th className="py-3 px-4">Tiến độ</th>
                <th className="py-3 px-4 text-center">Win Streak</th>
                <th className="py-3 px-4 text-right">Tổng thời gian</th>
                <th className="py-3 px-4 text-right">Tổng điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3E8] text-sm">
              {ranked.map((p, idx) => (
                <tr
                  key={p.id}
                  className={
                    p.status === 'disqualified'
                      ? 'bg-red-50/70'
                      : idx === 0
                      ? 'bg-[#FFFBEB]/70'
                      : ''
                  }
                >
                  <td className="py-3 px-4 font-mono font-bold tabular-nums text-[#166534]">
                    {p.status === 'disqualified' ? 'LOẠI' : `#${idx + 1}`}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <ChibiAvatar avatarId={p.avatarId} outfitId={p.outfitId} size={34} />
                      <div>
                        <div className="font-bold text-[#142912]">
                          {p.name}
                          {p.isBot && (
                            <span className="ml-1.5 text-xs text-[#6B7B65] font-normal">
                              (Bot)
                            </span>
                          )}
                        </div>
                        {p.status === 'disqualified' && (
                          <div className="text-xs text-red-600">{p.disqualifyReason}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#4B5E44]">
                    {p.answers.length}/{totalQuestions} câu
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-xs font-bold tabular-nums">
                    {(p.maxStreak ?? 0) >= 2 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FEF3C7] text-[#B45309]">
                        🔥 x{p.maxStreak}
                      </span>
                    ) : (
                      <span className="text-[#4B5E44]">x{p.maxStreak ?? 0}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    <div className="text-xs font-bold text-[#142912]">
                      {formatCompactMs(p.totalTimeMs)}
                    </div>
                    <div className="text-[11px] text-[#6B7B65]">
                      {p.totalTimeMs.toLocaleString('vi-VN')} ms
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-extrabold tabular-nums text-[#166534]">
                    {p.score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
