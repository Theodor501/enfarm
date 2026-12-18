import React from 'react';
import { MAP_STATIONS } from '../data/questions';
import { PlayerState } from '../types/game';
import { ChibiAvatar } from './ChibiAvatars';

interface JourneyMapProps {
  players: PlayerState[];
  totalQuestions: number;
  highlightPlayerId?: string;
  compact?: boolean;
}

const StationLandmark: React.FC<{ index: number; active: boolean }> = ({ index, active }) => {
  const stroke = active ? '#306B1B' : '#6B4F35';
  switch (index) {
    case 0: // Văn phòng
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8">
          <rect x="10" y="10" width="28" height="32" rx="3" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <rect x="15" y="15" width="6" height="6" rx="1" fill="#BAE6FD" />
          <rect x="27" y="15" width="6" height="6" rx="1" fill="#BAE6FD" />
          <rect x="15" y="25" width="6" height="6" rx="1" fill="#BAE6FD" />
          <rect x="27" y="25" width="6" height="6" rx="1" fill="#BAE6FD" />
          <rect x="20" y="34" width="8" height="8" fill="#306B1B" />
        </svg>
      );
    case 1: // Studio & Cánh đồng
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8">
          <path d="M6 38 Q24 26 42 38 Z" fill="#86EFAC" stroke="#306B1B" strokeWidth="2" />
          <rect x="14" y="14" width="18" height="14" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
          <polygon points="32,18 40,14 40,28 32,24" fill="#F59E0B" stroke="#92400E" strokeWidth="1.8" />
          <circle cx="23" cy="21" r="3.5" fill="#306B1B" />
        </svg>
      );
    case 2: // Vườn mẫu
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8">
          <rect x="21" y="26" width="6" height="14" rx="2" fill="#6B4F35" />
          <circle cx="24" cy="20" r="12" fill="#4ADE80" stroke="#306B1B" strokeWidth="2.2" />
          <circle cx="19" cy="18" r="2.5" fill="#F59E0B" />
          <circle cx="28" cy="22" r="2.5" fill="#F59E0B" />
          <rect x="33" y="26" width="4" height="14" rx="1" fill="#1F2937" />
          <circle cx="35" cy="25" r="3" fill="#F59E0B" />
        </svg>
      );
    case 3: // Kho & Văn phòng
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8">
          <polygon points="6,20 24,8 42,20" fill="#F59E0B" stroke="#6B4F35" strokeWidth="2.2" />
          <rect x="10" y="20" width="28" height="20" rx="2" fill="#FFFBEB" stroke="#6B4F35" strokeWidth="2.2" />
          <rect x="18" y="26" width="12" height="14" rx="1.5" fill="#D97706" />
          <path d="M21 33 L23 35 L27 30" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 4: // Nông trại
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8">
          <path d="M6 39 C14 31, 34 31, 42 39" fill="#BBF7D0" stroke="#306B1B" strokeWidth="2" />
          <polygon points="10,22 24,11 38,22" fill="#306B1B" />
          <rect x="13" y="22" width="22" height="15" rx="2" fill="#FFFFFF" stroke="#306B1B" strokeWidth="2" />
          <path d="M21 29 C21 26.5 24 26.5 24 29 C24 26.5 27 26.5 27 29 C27 32 24 34 24 34 C24 34 21 32 21 29 Z" fill="#E11D48" />
        </svg>
      );
    default: // Siêu Nông Trại
      return (
        <svg viewBox="0 0 48 48" className="w-8 h-8">
          <circle cx="24" cy="24" r="17" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
          <path d="M17 16 H31 V23 C31 28 24 31 24 31 C24 31 17 28 17 23 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="1.8" />
          <rect x="22" y="31" width="4" height="5" fill="#92400E" />
          <rect x="18" y="36" width="12" height="3" rx="1.5" fill="#92400E" />
        </svg>
      );
  }
};

export const JourneyMap: React.FC<JourneyMapProps> = ({
  players,
  totalQuestions,
  highlightPlayerId,
  compact = false,
}) => {
  const getStationIndex = (player: PlayerState): number => {
    if (player.currentQuestionIndex >= totalQuestions) return 5;
    const perMap = Math.max(1, Math.ceil(totalQuestions / 6));
    return Math.min(5, Math.floor(player.currentQuestionIndex / perMap));
  };

  if (compact) {
    const me = players.find((p) => p.id === highlightPlayerId);
    const myStation = me ? getStationIndex(me) : 0;

    return (
      <div className="bg-white border border-[#E2EBD9] rounded-2xl p-3">
        <div className="flex items-center justify-between gap-1 relative">
          <div className="absolute left-4 right-4 top-4 h-1 bg-[#E2EBD9] rounded-full z-0" />
          <div
            className="absolute left-4 top-4 h-1 bg-[#306B1B] rounded-full z-0 transition-all duration-300"
            style={{ width: `${(myStation / 5) * 90}%` }}
          />
          {MAP_STATIONS.map((st, idx) => {
            const isCurrent = idx === myStation;
            const isPassed = idx < myStation || (me?.status === 'finished');
            return (
              <div key={st.index} className="relative z-10 flex flex-col items-center w-12">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-transform ${
                    isCurrent
                      ? 'bg-[#306B1B] border-[#F59E0B] text-white scale-110 shadow-sm'
                      : isPassed
                      ? 'bg-[#EEF6EA] border-[#306B1B] text-[#306B1B]'
                      : 'bg-[#F9FBF7] border-[#D5E1CA] text-[#6B7B65]'
                  }`}
                >
                  {isCurrent && me ? (
                    <ChibiAvatar avatarId={me.avatarId} outfitId={me.outfitId} size={26} />
                  ) : (
                    <span className="text-xs font-mono font-bold">{idx + 1}</span>
                  )}
                </div>
                <span
                  className={`mt-1 text-[10px] text-center leading-tight line-clamp-1 ${
                    isCurrent ? 'font-bold text-[#306B1B]' : 'text-[#6B7B65]'
                  }`}
                >
                  {st.name.replace('Trạm ', '')}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Full Projector / Desktop 6-Station Map
  const playersByStation: Record<number, PlayerState[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
  };

  for (const p of players) {
    if (p.status === 'disqualified') continue;
    const idx = getStationIndex(p);
    playersByStation[idx].push(p);
  }

  return (
    <div className="bg-white border border-[#DCE7D2] rounded-2xl p-5 relative overflow-hidden">
      {/* Subtle meadow ground */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 pointer-events-none opacity-45"
        style={{
          background: 'linear-gradient(180deg, rgba(249,251,247,0) 0%, #E7F2DF 100%)',
        }}
      />

      <div className="flex items-center justify-between mb-4 relative z-10">
        <div>
          <h3 className="text-lg font-bold text-[#1D2B19]">
            Bản đồ hành trình 6 Trạm enfarm
          </h3>
          <p className="text-xs text-[#4B5E44]">
            Vị trí thực tế của các thành viên từ Văn phòng đến Siêu Nông Trại
          </p>
        </div>
        <div className="text-xs font-mono text-[#306B1B] tabular-nums">
          {players.filter((p) => p.status !== 'disqualified').length} chiến binh đang đua
        </div>
      </div>

      {/* 6 Stations Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 relative z-10">
        {MAP_STATIONS.map((station) => {
          const stationedPlayers = playersByStation[station.index] || [];
          const hasPlayers = stationedPlayers.length > 0;
          const visibleAvatars = stationedPlayers.slice(0, 6);
          const extraCount = stationedPlayers.length - visibleAvatars.length;

          return (
            <div
              key={station.index}
              className={`rounded-xl border p-3 flex flex-col justify-between min-h-[178px] transition-colors ${
                hasPlayers
                  ? 'bg-[#F9FBF7] border-[#306B1B]/40'
                  : 'bg-[#F9FBF7]/60 border-[#E2EBD9]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs font-bold text-[#306B1B] tabular-nums">
                    0{station.index + 1}
                  </span>
                  <span className="text-[11px] text-[#6B4F35] font-medium truncate">
                    {station.location}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-10 h-10 rounded-lg bg-white border border-[#E2EBD9] flex items-center justify-center shrink-0">
                    <StationLandmark index={station.index} active={hasPlayers} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#1D2B19] leading-tight">
                      {station.name}
                    </h4>
                  </div>
                </div>
                <p className="text-[11px] text-[#4B5E44] leading-snug line-clamp-2">
                  {station.focus}
                </p>
              </div>

              {/* Active Chibi Avatars at this station */}
              <div className="mt-3 pt-2 border-t border-[#E2EBD9]/80 min-h-[54px] flex flex-wrap items-center gap-1">
                {stationedPlayers.length === 0 ? (
                  <span className="text-[11px] text-[#8A9983] italic">Chưa có người tới</span>
                ) : (
                  <>
                    {visibleAvatars.map((p) => (
                      <div
                        key={p.id}
                        title={`${p.name} (${p.score} điểm)`}
                        className="relative group animate-chibi-hop"
                      >
                        <ChibiAvatar avatarId={p.avatarId} outfitId={p.outfitId} size={34} />
                        {p.status === 'finished' && (
                          <span
                            className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#F59E0B] text-white text-[9px] font-bold flex items-center justify-center"
                            title="Đã về đích"
                          >
                            ✓
                          </span>
                        )}
                      </div>
                    ))}
                    {extraCount > 0 && (
                      <span className="text-xs font-mono font-bold text-[#306B1B] px-1.5">
                        +{extraCount}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
