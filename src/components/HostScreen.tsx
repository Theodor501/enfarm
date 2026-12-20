import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  Crown,
  Database,
  Edit3,
  Flag,
  Flame,
  Medal,
  Play,
  RotateCcw,
  ShieldAlert,
  Swords,
  UserX,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEFAULT_QUESTIONS, MAP_STATIONS } from '../data/questions';
import { GameSyncClient } from '../services/syncClient';
import { PlayerState, QuestionItem, RoomState, SyncTransportMode } from '../types/game';
import { formatCompactMs, sortLeaderboard } from '../utils/scoring';
import { soundFx } from '../utils/soundFx';
import { ChibiAvatar } from './ChibiAvatars';
import { FirebaseNoticeBanner } from './FirebaseNoticeBanner';
import { JourneyMap } from './JourneyMap';
import { PodiumView } from './PodiumView';
import { QuestionEditorModal } from './QuestionEditorModal';
import { SyncConfigModal } from './SyncConfigModal';

interface HostScreenProps {
  onBackHome: () => void;
}

// Lightweight inline SVG background accents: soft leaves + cute baby durians (zero blur GPU cost)
const HostOrchardDecor: React.FC = React.memo(() => (
  <div
    aria-hidden="true"
    className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
  >
    {/* Top-left leaf spray */}
    <svg
      viewBox="0 0 180 180"
      className="absolute -top-6 -left-6 w-44 h-44 md:w-56 md:h-56 opacity-45"
    >
      <path d="M12 10 Q75 18 112 72 Q62 88 18 42 Z" fill="#BBF7D0" />
      <path d="M12 10 Q60 44 106 68" stroke="#4ADE80" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M4 58 Q56 64 82 118 Q36 122 8 84 Z" fill="#86EFAC" />
      <path d="M4 58 Q42 84 78 114" stroke="#22C55E" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M58 -6 Q128 8 158 46 Q104 62 66 24 Z" fill="#DCFCE7" />
    </svg>

    {/* Top-right cute durian + leaves */}
    <svg
      viewBox="0 0 190 190"
      className="absolute top-12 -right-5 w-40 h-40 md:w-52 md:h-52 opacity-50"
    >
      <path d="M180 14 Q124 22 92 70 Q138 82 174 44 Z" fill="#BBF7D0" />
      <path d="M174 62 Q132 68 112 116 Q152 122 176 86 Z" fill="#86EFAC" />
      <g transform="translate(88 92) rotate(12)">
        <rect x="24" y="-8" width="6" height="14" rx="3" fill="#78350F" />
        <path
          d="M27 2 C45 2, 56 18, 52 38 C49 54, 38 62, 27 62 C16 62, 5 54, 2 38 C-2 18, 9 2, 27 2 Z"
          fill="#FDE68A"
          stroke="#CA8A04"
          strokeWidth="2.5"
        />
        {/* Cute spikes */}
        <path d="M8 14 L2 10 M46 14 L52 10 M4 32 L-3 32 M50 32 L57 32 M12 52 L6 57 M42 52 L48 57" stroke="#A16207" strokeWidth="2.5" strokeLinecap="round" />
        {/* Friendly face */}
        <circle cx="19" cy="31" r="2.6" fill="#451A03" />
        <circle cx="35" cy="31" r="2.6" fill="#451A03" />
        <path d="M22 38 Q27 43 32 38" stroke="#451A03" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <circle cx="13" cy="36" r="3" fill="#FDBA74" opacity="0.65" />
        <circle cx="41" cy="36" r="3" fill="#FDBA74" opacity="0.65" />
      </g>
    </svg>

    {/* Bottom-left cute baby durian & foliage */}
    <svg
      viewBox="0 0 210 180"
      className="absolute -bottom-4 -left-4 w-44 h-40 md:w-60 md:h-52 opacity-50"
    >
      <path d="M0 170 Q38 110 112 118 Q84 166 24 176 Z" fill="#BBF7D0" />
      <path d="M28 176 Q88 126 168 152 Q112 184 44 180 Z" fill="#86EFAC" />
      <g transform="translate(52 80) rotate(-10)">
        <rect x="24" y="-7" width="6" height="12" rx="3" fill="#78350F" />
        <path
          d="M27 2 C46 2, 57 19, 53 38 C50 53, 39 61, 27 61 C15 61, 4 53, 1 38 C-3 19, 8 2, 27 2 Z"
          fill="#FEF08A"
          stroke="#CA8A04"
          strokeWidth="2.5"
        />
        <path d="M9 13 L3 9 M45 13 L51 9 M4 32 L-3 32 M50 32 L57 32 M13 51 L7 56 M41 51 L47 56" stroke="#A16207" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="20" cy="30" r="2.5" fill="#451A03" />
        <circle cx="34" cy="30" r="2.5" fill="#451A03" />
        <path d="M23 37 Q27 42 31 37" stroke="#451A03" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>
    </svg>

    {/* Bottom-right floating leaves + mini durian */}
    <svg
      viewBox="0 0 200 170"
      className="absolute -bottom-3 -right-3 w-44 h-40 md:w-56 md:h-48 opacity-45"
    >
      <path d="M196 164 Q146 92 78 112 Q114 162 178 168 Z" fill="#BBF7D0" />
      <path d="M198 122 Q152 84 114 96 Q142 130 192 142 Z" fill="#DCFCE7" />
      <g transform="translate(116 68) rotate(14) scale(0.8)">
        <rect x="24" y="-7" width="6" height="12" rx="3" fill="#78350F" />
        <path
          d="M27 2 C46 2, 57 19, 53 38 C50 53, 39 61, 27 61 C15 61, 4 53, 1 38 C-3 19, 8 2, 27 2 Z"
          fill="#FDE68A"
          stroke="#65A30D"
          strokeWidth="2.6"
        />
        <path d="M9 14 L3 10 M45 14 L51 10 M4 32 L-3 32 M50 32 L57 32" stroke="#4D7C0F" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="20" cy="30" r="2.6" fill="#365314" />
        <circle cx="34" cy="30" r="2.6" fill="#365314" />
        <path d="M22 38 Q27 42 32 38" stroke="#365314" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>
    </svg>

    {/* Subtle drifting leaf accents */}
    <svg viewBox="0 0 40 24" className="hidden lg:block absolute top-1/3 left-3 w-8 h-5 opacity-35 -rotate-12">
      <path d="M2 12 Q18 0 38 12 Q18 24 2 12 Z" fill="#4ADE80" />
    </svg>
    <svg viewBox="0 0 40 24" className="hidden lg:block absolute top-2/3 right-4 w-7 h-4 opacity-35 rotate-25">
      <path d="M2 12 Q18 0 38 12 Q18 24 2 12 Z" fill="#22C55E" />
    </svg>
  </div>
));

interface LeaderboardRowProps {
  player: PlayerState;
  rankIndex: number;
  totalQuestions: number;
  climbed: boolean;
  onKick: (playerId: string) => void;
  setRowRef: (playerId: string, node: HTMLDivElement | null) => void;
}

const LeaderboardRow = React.memo<LeaderboardRowProps>(
  ({ player: p, rankIndex: idx, totalQuestions, climbed, onKick, setRowRef }) => {
    const safeTotalQ = Math.max(1, totalQuestions);
    const mapIdx = Math.min(
      5,
      Math.floor(p.currentQuestionIndex / Math.max(1, Math.ceil(safeTotalQ / 6)))
    );
    const station = MAP_STATIONS[mapIdx] || MAP_STATIONS[0];
    const isDisq = p.status === 'disqualified';
    const isTop1 = !isDisq && idx === 0;
    const isTop2 = !isDisq && idx === 1;
    const isTop3 = !isDisq && idx === 2;
    const isTopThree = isTop1 || isTop2 || isTop3;

    const cardClass = isDisq
      ? 'bg-red-50/90 border border-red-300 text-red-900'
      : isTop1
      ? 'bg-gradient-to-r from-[#FEF3C7] via-[#FFFBEB] to-[#FDE68A]/75 border-2 border-[#F59E0B] shadow-[0_6px_18px_-6px_rgba(217,119,6,0.35)]'
      : isTop2
      ? 'bg-gradient-to-r from-[#F1F5F9] via-white to-[#E2E8F0]/75 border-2 border-[#94A3B8] shadow-[0_4px_14px_-6px_rgba(71,85,105,0.28)]'
      : isTop3
      ? 'bg-gradient-to-r from-[#FFEDD5] via-[#FFF7ED] to-[#FED7AA]/75 border-2 border-[#D97706]/80 shadow-[0_4px_14px_-6px_rgba(180,83,9,0.25)]'
      : climbed
      ? 'bg-[#ECFDF5] border border-[#4ADE80]'
      : 'bg-white border border-[#E2EBD9] hover:border-[#BBF7D0]';

    const avatarSize = isTop1 ? 46 : isTop2 ? 42 : isTop3 ? 40 : 34;

    return (
      <div
        ref={(node) => setRowRef(p.id, node)}
        className={`relative rounded-2xl px-3.5 sm:px-4 ${
          isTopThree ? 'py-3' : 'py-2.5'
        } flex items-center gap-3 ${cardClass} will-change-transform`}
      >
        {/* Rank Badge */}
        <div className="w-11 shrink-0 flex items-center justify-center">
          {isDisq ? (
            <span className="text-[10px] font-black text-red-600 bg-red-100 border border-red-300 px-1.5 py-0.5 rounded-md">
              LOẠI
            </span>
          ) : isTop1 ? (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white flex flex-col items-center justify-center shadow-sm">
              <Crown className="w-3.5 h-3.5 fill-current -mb-0.5" />
              <span className="font-mono text-[10px] font-black leading-none">#1</span>
            </div>
          ) : isTop2 ? (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#94A3B8] to-[#64748B] text-white flex flex-col items-center justify-center shadow-sm">
              <Medal className="w-3.5 h-3.5 -mb-0.5" />
              <span className="font-mono text-[10px] font-black leading-none">#2</span>
            </div>
          ) : isTop3 ? (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D97706] to-[#9A3412] text-white flex flex-col items-center justify-center shadow-sm">
              <Medal className="w-3.5 h-3.5 -mb-0.5" />
              <span className="font-mono text-[10px] font-black leading-none">#3</span>
            </div>
          ) : (
            <span className="font-mono text-sm font-bold text-[#4B5E44] tabular-nums">
              #{idx + 1}
            </span>
          )}
        </div>

        {/* Avatar & Name */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className={`shrink-0 ${isTop1 ? 'ring-2 ring-[#F59E0B] rounded-full' : isTop2 ? 'ring-2 ring-[#94A3B8] rounded-full' : isTop3 ? 'ring-2 ring-[#D97706]/80 rounded-full' : ''}`}>
            <ChibiAvatar avatarId={p.avatarId} outfitId={p.outfitId} size={avatarSize} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`truncate ${
                  isTop1
                    ? 'text-base sm:text-lg font-black text-[#78350F]'
                    : isTop2
                    ? 'text-[15px] sm:text-base font-black text-[#1E293B]'
                    : isTop3
                    ? 'text-[15px] sm:text-base font-black text-[#7C2D12]'
                    : 'text-sm font-bold text-[#1D2B19]'
                }`}
              >
                {p.name}
              </span>
              {climbed && !isDisq && (
                <span
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#DCFCE7] border border-[#22C55E] text-[#15803D] text-[10px] font-black shrink-0"
                  title="Vừa leo hạng!"
                >
                  <ArrowUp className="w-2.5 h-2.5" />
                  Lên
                </span>
              )}
            </div>
            <div className="text-[11px] sm:text-xs text-[#4B5E44] flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {isDisq ? (
                <span className="text-red-600 font-semibold truncate">
                  {p.disqualifyReason}
                </span>
              ) : (
                <>
                  <span className={isTopThree ? 'font-bold text-[#3F4E3A]' : ''}>
                    Câu {Math.min(totalQuestions, (p.answers || []).length)}/{totalQuestions}
                  </span>
                  <span className="hidden sm:inline text-[#6B7B65]">
                    · Map {station.index + 1}: {station.name}
                  </span>
                  {(p.streak ?? 0) >= 2 && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-mono font-bold text-[10px]">
                      🔥 x{p.streak}
                    </span>
                  )}
                  {(p.cheatWarnings ?? 0) > 0 && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-mono font-bold text-[10px]">
                      ⚠️ {p.cheatWarnings}/2
                    </span>
                  )}
                  {p.status === 'finished' && (
                    <span className="font-bold text-[#16A34A]">· Hoàn thành</span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Time & Score */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <div className="hidden md:block text-right font-mono text-xs tabular-nums text-[#4B5E44]">
            {formatCompactMs(p.totalTimeMs)}
          </div>
          <div className="text-right min-w-[60px]">
            <div
              className={`font-mono tabular-nums leading-none ${
                isTop1
                  ? 'text-xl sm:text-2xl font-black text-[#B45309]'
                  : isTop2
                  ? 'text-lg sm:text-xl font-black text-[#334155]'
                  : isTop3
                  ? 'text-lg sm:text-xl font-black text-[#9A3412]'
                  : 'text-base font-extrabold text-[#306B1B]'
              }`}
            >
              {p.score}
            </div>
            <div className="text-[10px] font-bold text-[#6B7B65] md:hidden mt-0.5 font-mono tabular-nums">
              {formatCompactMs(p.totalTimeMs)}
            </div>
          </div>
          {!isDisq && (
            <button
              type="button"
              onClick={() => onKick(p.id)}
              className="text-[11px] sm:text-xs text-red-600 hover:underline cursor-pointer font-semibold px-1.5 py-1"
            >
              Loại
            </button>
          )}
        </div>
      </div>
    );
  }
);

export const HostScreen: React.FC<HostScreenProps> = ({ onBackHome }) => {
  const syncRef = useRef<GameSyncClient | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [transport, setTransport] = useState<SyncTransportMode>('websocket');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [climbedIds, setClimbedIds] = useState<Set<string>>(new Set());

  const lastRoomEmitRef = useRef<number>(0);
  const pendingRoomRef = useRef<RoomState | null>(null);
  const throttleTimerRef = useRef<number | null>(null);
  const lastPhaseRef = useRef<string | null>(null);
  const rowNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevRowTopsRef = useRef<Map<string, number>>(new Map());
  const prevRanksRef = useRef<Map<string, number>>(new Map());
  const climbClearTimerRef = useRef<number | null>(null);

  const [customQuestions, setCustomQuestions] = useState<QuestionItem[]>(() => {
    try {
      const saved = localStorage.getItem('enfarm_custom_questions_v4');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_QUESTIONS;
  });

  useEffect(() => {
    const client = new GameSyncClient();
    syncRef.current = client;

    // Throttle UI updates during 'playing' to max ~2.5 updates/sec (400ms trailing)
    const THROTTLE_MS = 400;

    const flushRoom = (nextRoom: RoomState) => {
      lastRoomEmitRef.current = Date.now();
      lastPhaseRef.current = nextRoom.phase;
      pendingRoomRef.current = null;
      setRoom(nextRoom);
    };

    const unsubRoom = client.onRoomState((nextRoom) => {
      const phaseChanged = lastPhaseRef.current !== nextRoom.phase;
      if (nextRoom.phase !== 'playing' || phaseChanged) {
        if (throttleTimerRef.current) {
          window.clearTimeout(throttleTimerRef.current);
          throttleTimerRef.current = null;
        }
        flushRoom(nextRoom);
        return;
      }

      const elapsed = Date.now() - lastRoomEmitRef.current;
      if (elapsed >= THROTTLE_MS) {
        if (throttleTimerRef.current) {
          window.clearTimeout(throttleTimerRef.current);
          throttleTimerRef.current = null;
        }
        flushRoom(nextRoom);
      } else {
        pendingRoomRef.current = nextRoom;
        if (!throttleTimerRef.current) {
          throttleTimerRef.current = window.setTimeout(() => {
            throttleTimerRef.current = null;
            if (pendingRoomRef.current) {
              flushRoom(pendingRoomRef.current);
            }
          }, THROTTLE_MS - elapsed);
        }
      }
    });

    const unsubTransport = client.onTransportChange((mode) => {
      setTransport(mode);
    });

    client.createHostRoom(customQuestions);

    return () => {
      if (throttleTimerRef.current) window.clearTimeout(throttleTimerRef.current);
      if (climbClearTimerRef.current) window.clearTimeout(climbClearTimerRef.current);
      unsubRoom();
      unsubTransport();
      client.destroy();
    };
  }, []);

  const joinUrl = useMemo(() => {
    if (!room) return '';
    return `${window.location.origin}/?pin=${room.pin}`;
  }, [room?.pin]);

  useEffect(() => {
    if (!joinUrl) return;
    QRCode.toDataURL(joinUrl, {
      width: 340,
      margin: 2,
      color: {
        dark: '#1D2B19',
        light: '#FFFFFF',
      },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [joinUrl]);

  const playersList = useMemo(() => {
    if (!room) return [];
    return Object.values(room.players || {});
  }, [room]);

  const rankedPlayers = useMemo(() => sortLeaderboard(playersList), [playersList]);

  const setRowRef = useCallback((playerId: string, node: HTMLDivElement | null) => {
    if (node) {
      rowNodesRef.current.set(playerId, node);
    } else {
      rowNodesRef.current.delete(playerId);
    }
  }, []);

  const handleKickPlayer = useCallback(
    (playerId: string) => {
      if (!room) return;
      soundFx.playClick();
      syncRef.current?.kickPlayer(room.pin, playerId);
    },
    [room?.pin]
  );

  // Smooth FLIP rank-climbing animation using transform: translateY
  useLayoutEffect(() => {
    if (room?.phase !== 'playing') {
      prevRowTopsRef.current.clear();
      prevRanksRef.current.clear();
      return;
    }

    const nextTops = new Map<string, number>();
    const nextRanks = new Map<string, number>();
    const newlyClimbed = new Set<string>();

    rankedPlayers.forEach((p, idx) => {
      nextRanks.set(p.id, idx);
      const node = rowNodesRef.current.get(p.id);
      if (!node) return;
      const newTop = node.getBoundingClientRect().top;
      nextTops.set(p.id, newTop);

      const oldTop = prevRowTopsRef.current.get(p.id);
      const oldRank = prevRanksRef.current.get(p.id);
      if (oldRank !== undefined && idx < oldRank) {
        newlyClimbed.add(p.id);
      }

      if (oldTop !== undefined) {
        const deltaY = oldTop - newTop;
        if (Math.abs(deltaY) > 1) {
          node.style.transition = 'none';
          node.style.transform = `translateY(${deltaY}px)`;
          node.style.zIndex = deltaY > 0 ? '20' : '1';
          // Force reflow so browser registers starting transform
          void node.offsetHeight;
          window.requestAnimationFrame(() => {
            node.style.transition = 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)';
            node.style.transform = 'translateY(0px)';
          });
        }
      }
    });

    prevRowTopsRef.current = nextTops;
    prevRanksRef.current = nextRanks;

    if (newlyClimbed.size > 0) {
      setClimbedIds(newlyClimbed);
      if (climbClearTimerRef.current) window.clearTimeout(climbClearTimerRef.current);
      climbClearTimerRef.current = window.setTimeout(() => {
        setClimbedIds(new Set());
      }, 1500);
    }
  }, [rankedPlayers, room?.phase]);

  const handleCopyLink = async () => {
    if (!joinUrl) return;
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleSaveQuestions = (updated: QuestionItem[]) => {
    setCustomQuestions(updated);
    try {
      localStorage.setItem('enfarm_custom_questions_v4', JSON.stringify(updated));
    } catch {
      // ignore
    }
    if (room) {
      syncRef.current?.updateQuestions(room.pin, updated);
    }
  };

  const toggleMute = () => {
    soundFx.muted = !muted;
    setMuted(!muted);
  };

  const transportLabel =
    transport === 'firebase'
      ? 'Firebase RTDB'
      : transport === 'supabase'
      ? 'Supabase Sync'
      : transport === 'websocket'
      ? 'Máy chủ WebSocket'
      : 'BroadcastChannel (Local Tabs)';

  if (!room) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F9FBF7]">
        <div className="text-center space-y-2">
          <div className="text-lg font-bold text-[#306B1B]">Đang khởi tạo phòng Host...</div>
          <p className="text-xs text-[#4B5E44]">Đang tạo mã PIN 6 số và mã QR</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-[#F4FBF0] via-[#F9FBF7] to-[#EEF7E9] text-[#1D2B19] flex flex-col relative overflow-x-clip">
      <HostOrchardDecor />

      {/* Top Projector Bar */}
      <header className="relative z-10 bg-white/95 border-b border-[#DCE7D2] px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="p-2 rounded-lg border border-[#E2EBD9] hover:bg-[#F1F6EC] text-[#4B5E44] cursor-pointer"
            title="Về trang chủ"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="font-display font-extrabold text-lg text-[#306B1B] leading-tight">
              enfarm: Hành Trình Chốt Đơn
            </div>
            <div className="text-xs text-[#4B5E44] flex items-center gap-2">
              <span>Màn hình Host</span>
              <span aria-hidden="true">·</span>
              <span>{transportLabel}</span>
            </div>
          </div>
        </div>

        {/* Center PIN Pill */}
        <div className="flex items-center gap-3 bg-[#F1F6EC] border border-[#CFE0C1] rounded-xl px-4 py-1.5">
          <span className="text-xs font-semibold text-[#4B5E44]">Mã phòng PIN:</span>
          <span className="font-mono text-2xl font-extrabold tracking-widest text-[#306B1B] tabular-nums">
            {room.pin}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            className="p-2.5 rounded-lg border border-[#D5E1CA] bg-white text-[#4B5E44] hover:bg-[#F1F6EC] cursor-pointer"
            title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowSyncModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D5E1CA] bg-white text-xs font-semibold text-[#1D2B19] hover:bg-[#F1F6EC] cursor-pointer whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5 text-[#306B1B]" />
            Đồng bộ
          </button>

          {room.phase === 'lobby' && (
            <button
              type="button"
              onClick={() => setShowEditor(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D5E1CA] bg-white text-xs font-semibold text-[#1D2B19] hover:bg-[#F1F6EC] cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#306B1B]" />
              Biên tập câu hỏi ({room.questions.length})
            </button>
          )}

          {room.phase === 'playing' && (
            <button
              type="button"
              onClick={() => syncRef.current?.endGame(room.pin)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] cursor-pointer whitespace-nowrap"
            >
              <Flag className="w-3.5 h-3.5" />
              Kết thúc & Vinh danh
            </button>
          )}

          {room.phase !== 'lobby' && (
            <button
              type="button"
              onClick={() => syncRef.current?.resetRoom(room.pin)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D5E1CA] bg-white text-xs font-semibold text-[#4B5E44] hover:bg-[#F1F6EC] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Tạo lại phòng
            </button>
          )}
        </div>
      </header>

      <FirebaseNoticeBanner onOpenConfig={() => setShowSyncModal(true)} />

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto p-4 md:p-6 space-y-6">
        {/* ================= LOBBY PHASE ================= */}
        {room.phase === 'lobby' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* QR & PIN Panel */}
            <div className="lg:col-span-5 bg-white border border-[#DCE7D2] rounded-2xl p-6 flex flex-col items-center justify-between text-center">
              <div className="w-full">
                <h2 className="text-xl font-extrabold text-[#1D2B19]">
                  Quét mã QR để tham gia ngay
                </h2>
                <p className="text-xs text-[#4B5E44] mt-1">
                  Mã PIN tự động điền sẵn khi quét bằng camera điện thoại
                </p>
              </div>

              <div className="my-5 p-4 bg-white border-2 border-[#306B1B] rounded-2xl shadow-sm">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`Mã QR phòng ${room.pin}`}
                    className="w-60 h-60 md:w-72 md:h-72 object-contain"
                  />
                ) : (
                  <div className="w-60 h-60 flex items-center justify-center text-xs text-[#4B5E44]">
                    Đang tạo mã QR...
                  </div>
                )}
              </div>

              <div className="w-full space-y-3">
                <div className="bg-[#F9FBF7] border border-[#E2EBD9] rounded-xl p-3">
                  <div className="text-xs text-[#4B5E44]">Hoặc nhập mã PIN tại đường dẫn:</div>
                  <div className="font-mono text-3xl font-extrabold text-[#306B1B] tracking-[0.2em] my-1 tabular-nums">
                    {room.pin}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      readOnly
                      value={joinUrl}
                      className="flex-1 text-xs font-mono bg-white border border-[#D5E1CA] rounded-lg px-2.5 py-2 text-[#4B5E44]"
                    />
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#F1F6EC] border border-[#CFE0C1] text-xs font-semibold text-[#306B1B] hover:bg-[#E2EBD9] cursor-pointer whitespace-nowrap"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Đã chép' : 'Sao chép'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Waiting Players Roster + Start Button */}
            <div className="lg:col-span-7 bg-white border border-[#DCE7D2] rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2EBD9]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF6EA] text-[#306B1B] flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#1D2B19]">
                        Sảnh chờ nhân sự enfarm
                      </h2>
                      <p className="text-xs text-[#4B5E44]">
                        Chỉ khi Host bấm Bắt đầu thì người chơi mới được vào thi
                      </p>
                    </div>
                  </div>
                  <div className="font-mono text-lg font-bold text-[#306B1B] tabular-nums">
                    {playersList.length} người đã vào
                  </div>
                </div>

                {playersList.length === 0 ? (
                  <div className="py-16 text-center space-y-2">
                    <p className="text-base font-semibold text-[#4B5E44]">
                      Chưa có thành viên nào tham gia phòng...
                    </p>
                    <p className="text-xs text-[#6B7B65]">
                      Mời mọi người quét mã QR bên trái hoặc mở tab mới với đường dẫn để tham gia
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {playersList.map((p) => (
                      <div
                        key={p.id}
                        className={`rounded-xl border p-3 flex items-center gap-2.5 ${
                          p.status === 'disqualified'
                            ? 'bg-red-50 border-red-300'
                            : 'bg-[#F9FBF7] border-[#E2EBD9]'
                        }`}
                      >
                        <ChibiAvatar avatarId={p.avatarId} outfitId={p.outfitId} size={42} />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-[#1D2B19] truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-[#4B5E44] truncate">
                            Sẵn sàng
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            syncRef.current?.kickPlayer(room.pin, p.id);
                          }}
                          title={`Loại ${p.name} khỏi phòng chờ`}
                          aria-label={`Loại ${p.name} khỏi phòng chờ`}
                          className="shrink-0 inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-300 text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Loại</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-5 mt-5 border-t border-[#E2EBD9] flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#4B5E44]">
                  Bộ đề hiện tại: <strong>{room.questions.length} câu hỏi</strong> qua 6 Trạm (Sale & Marketing enfarm)
                </div>
                <button
                  type="button"
                  disabled={playersList.filter((p) => p.status !== 'disqualified').length === 0}
                  onClick={() => {
                    soundFx.playClick();
                    syncRef.current?.startGame(room.pin);
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#306B1B] text-white font-display font-bold text-base hover:bg-[#255414] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-sm"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Bắt đầu game ngay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= PLAYING PHASE ================= */}
        {room.phase === 'playing' && (
          <>
            <JourneyMap
              players={playersList}
              totalQuestions={room.questions.length}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Live Leaderboard with Smooth Rank-Climb FLIP Motion & Bold Top 3 */}
              <div className="lg:col-span-8 bg-white/95 border border-[#DCE7D2] rounded-2xl overflow-hidden shadow-xs">
                <div className="px-5 py-4 border-b border-[#E2EBD9] flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#F4FBF0] via-white to-[#FFFBEB]/60">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#1D2B19] flex items-center gap-2">
                      <span>Bảng xếp hạng trực tiếp</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">
                        Top 3 nổi bật
                      </span>
                    </h3>
                    <p className="text-xs text-[#4B5E44]">
                      Điểm cao nhất · Bằng điểm ưu tiên tổng thời gian trả lời nhanh nhất
                    </p>
                  </div>
                  <div className="font-mono text-xs font-bold text-[#306B1B] tabular-nums bg-[#EEF6EA] border border-[#CFE0C1] px-2.5 py-1 rounded-lg">
                    Đã xong: {playersList.filter((p) => p.status === 'finished').length}/
                    {playersList.length}
                  </div>
                </div>

                <div className="p-3 sm:p-4 space-y-2.5 max-h-[680px] overflow-y-auto relative">
                  {rankedPlayers.length === 0 ? (
                    <div className="py-12 text-center text-sm text-[#4B5E44]">
                      Chưa có người chơi trong phòng.
                    </div>
                  ) : (
                    rankedPlayers.map((p, idx) => (
                      <LeaderboardRow
                        key={p.id}
                        player={p}
                        rankIndex={idx}
                        totalQuestions={room.questions.length}
                        climbed={climbedIds.has(p.id)}
                        onKick={handleKickPlayer}
                        setRowRef={setRowRef}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Right Column: Anti-Cheat Monitor + Win Streak & Boss Highlights */}
              <div className="lg:col-span-4 space-y-6">
                {/* Anti-Cheat Monitor (> 10s Tab Switch) */}
                <div className="bg-white border border-[#DCE7D2] rounded-2xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E2EBD9] flex items-center justify-between bg-gradient-to-r from-[#FEF2F2] to-white">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-red-600" />
                      <h3 className="text-sm font-extrabold text-[#1D2B19]">
                        Chống gian lận (Rời tab &gt; 10s)
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-bold text-red-600 tabular-nums">
                      {room.cheatLogs.length} vi phạm
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2 max-h-[240px] overflow-y-auto">
                    {room.cheatLogs.length === 0 ? (
                      <div className="py-5 text-center text-xs text-[#4B5E44]">
                        Chưa ghi nhận trường hợp rời màn hình quá 10 giây.
                      </div>
                    ) : (
                      room.cheatLogs.map((log) => (
                        <div
                          key={log.id}
                          className={`rounded-xl px-3 py-2 border text-xs flex items-start gap-2.5 ${
                            log.severity === 'critical'
                              ? 'bg-red-50 border-red-300 text-red-900'
                              : 'bg-amber-50 border-amber-300 text-amber-900'
                          }`}
                        >
                          <ChibiAvatar
                            avatarId={log.avatarId}
                            outfitId={log.outfitId}
                            size={28}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold truncate">{log.playerName}</span>
                              <span className="font-mono text-[10px] opacity-75 shrink-0 tabular-nums">
                                {new Date(log.timestamp).toLocaleTimeString('vi-VN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit',
                                })}
                              </span>
                            </div>
                            <div className="text-[11px] font-medium mt-0.5 leading-snug">
                              {log.message}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Live Win Streak & Boss Highlights */}
                <div className="bg-white border border-[#DCE7D2] rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E2EBD9] flex items-center justify-between bg-gradient-to-r from-[#FFFBEB] to-white">
                    <div className="flex items-center gap-2">
                      <Flame className="w-5 h-5 text-[#D97706]" />
                      <h3 className="text-base font-extrabold text-[#1D2B19]">
                        Kỷ lục Win Streak &amp; Diệt Boss
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#B45309] tabular-nums">
                      {playersList.reduce((sum, p) => sum + (p.bossesDefeated || 0), 0)} Boss
                    </span>
                  </div>

                  <div className="p-4 space-y-2.5 max-h-[340px] overflow-y-auto">
                    {playersList.length === 0 ? (
                      <div className="py-10 text-center text-xs text-[#4B5E44]">
                        Chưa có người chơi trong phòng.
                      </div>
                    ) : (
                      [...playersList]
                        .sort(
                          (a, b) =>
                            (b.maxStreak ?? 0) - (a.maxStreak ?? 0) ||
                            b.bossesDefeated - a.bossesDefeated ||
                            b.score - a.score
                        )
                        .slice(0, 8)
                        .map((p, idx) => (
                          <div
                            key={p.id}
                            className="rounded-xl px-3 py-2.5 border border-[#E2EBD9] bg-[#F9FBF7] flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="font-mono font-bold text-[#4B5E44] w-5 shrink-0 tabular-nums">
                                #{idx + 1}
                              </span>
                              <ChibiAvatar avatarId={p.avatarId} outfitId={p.outfitId} size={30} />
                              <div className="min-w-0">
                                <div className="font-bold text-[#1D2B19] truncate">{p.name}</div>
                                <div className="text-[11px] text-[#4B5E44] font-mono tabular-nums">
                                  {formatCompactMs(p.totalTimeMs)}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 font-mono font-bold tabular-nums">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309]">
                                <Flame className="w-3 h-3" />
                                x{p.maxStreak ?? 0}
                              </span>
                              {p.bossesDefeated > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#DCFCE7] text-[#166534]">
                                  <Swords className="w-3 h-3" />
                                  {p.bossesDefeated}
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ================= FINISHED PHASE ================= */}
        {room.phase === 'finished' && (
          <PodiumView
            players={playersList}
            totalQuestions={room.questions.length}
            onPlayAgain={() => syncRef.current?.resetRoom(room.pin)}
          />
        )}
      </main>

      {showEditor && (
        <QuestionEditorModal
          questions={room.questions}
          onSave={handleSaveQuestions}
          onClose={() => setShowEditor(false)}
        />
      )}

      {showSyncModal && (
        <SyncConfigModal
          onClose={() => setShowSyncModal(false)}
          onSaved={() => syncRef.current?.connect()}
        />
      )}
    </div>
  );
};
