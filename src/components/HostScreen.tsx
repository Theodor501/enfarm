import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  Edit3,
  Flag,
  Flame,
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
import { QuestionItem, RoomState, SyncTransportMode } from '../types/game';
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

export const HostScreen: React.FC<HostScreenProps> = ({ onBackHome }) => {
  const syncRef = useRef<GameSyncClient | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [transport, setTransport] = useState<SyncTransportMode>('websocket');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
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

    const unsubRoom = client.onRoomState((nextRoom) => {
      setRoom(nextRoom);
    });
    const unsubTransport = client.onTransportChange((mode) => {
      setTransport(mode);
    });

    client.createHostRoom(customQuestions);

    return () => {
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
    return Object.values(room.players);
  }, [room]);

  const rankedPlayers = useMemo(() => sortLeaderboard(playersList), [playersList]);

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
    <div className="min-h-dvh bg-[#F9FBF7] text-[#1D2B19] flex flex-col">
      {/* Top Projector Bar */}
      <header className="bg-white border-b border-[#DCE7D2] px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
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
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 md:p-6 space-y-6">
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
              {/* Live Leaderboard */}
              <div className="lg:col-span-8 bg-white border border-[#DCE7D2] rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-[#E2EBD9] flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#1D2B19]">
                      Bảng xếp hạng trực tiếp (Live Leaderboard)
                    </h3>
                    <p className="text-xs text-[#4B5E44]">
                      Điểm cao nhất · Bằng điểm ưu tiên tổng thời gian trả lời nhanh nhất (ms)
                    </p>
                  </div>
                  <div className="font-mono text-xs font-semibold text-[#306B1B] tabular-nums">
                    Đã xong: {playersList.filter((p) => p.status === 'finished').length}/
                    {playersList.length}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F9FBF7] border-b border-[#E2EBD9] text-xs font-semibold text-[#4B5E44]">
                        <th className="py-3 px-4">Hạng</th>
                        <th className="py-3 px-4">Thành viên</th>
                        <th className="py-3 px-4">Trạm hiện tại</th>
                        <th className="py-3 px-4 text-right">Tổng thời gian</th>
                        <th className="py-3 px-4 text-right">Điểm</th>
                        <th className="py-3 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3E8] text-sm">
                      {rankedPlayers.map((p, idx) => {
                        const mapIdx = Math.min(
                          5,
                          Math.floor(
                            p.currentQuestionIndex /
                              Math.max(1, Math.ceil(room.questions.length / 6))
                          )
                        );
                        const station = MAP_STATIONS[mapIdx];
                        const isDisq = p.status === 'disqualified';

                        return (
                          <tr
                            key={p.id}
                            className={
                              isDisq
                                ? 'bg-red-50/80 text-red-900'
                                : idx < 3
                                ? 'bg-[#FFFDF5]'
                                : ''
                            }
                          >
                            <td className="py-3 px-4 font-mono font-bold tabular-nums">
                              {isDisq ? (
                                <span className="text-xs text-red-600 font-bold">LOẠI</span>
                              ) : (
                                <span
                                  className={
                                    idx === 0
                                      ? 'text-[#D97706]'
                                      : idx === 1
                                      ? 'text-slate-600'
                                      : idx === 2
                                      ? 'text-[#6B4F35]'
                                      : 'text-[#4B5E44]'
                                  }
                                >
                                  #{idx + 1}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                <ChibiAvatar avatarId={p.avatarId} outfitId={p.outfitId} size={36} />
                                <div>
                                  <div className="font-bold text-[#1D2B19] flex items-center gap-1.5">
                                    <span>{p.name}</span>
                                  </div>
                                  <div className="text-xs text-[#4B5E44] flex flex-wrap items-center gap-1.5">
                                    <span>
                                      Câu {Math.min(room.questions.length, p.answers.length)}/
                                      {room.questions.length}
                                    </span>
                                    {(p.streak ?? 0) >= 2 && (
                                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-mono font-bold text-[10px]">
                                        🔥 x{p.streak}
                                      </span>
                                    )}
                                    {(p.cheatWarnings ?? 0) > 0 && !isDisq && (
                                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-mono font-bold text-[10px]">
                                        ⚠️ {p.cheatWarnings}/2
                                      </span>
                                    )}
                                    {p.bossesDefeated > 0 && (
                                      <span>· Diệt {p.bossesDefeated} Boss</span>
                                    )}
                                    {p.status === 'finished' && <span>· Hoàn thành</span>}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#4B5E44]">
                              {isDisq ? (
                                <span className="text-red-600 font-medium">
                                  {p.disqualifyReason}
                                </span>
                              ) : (
                                <span>
                                  Map {station.index + 1}: {station.name}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#4B5E44]">
                              {formatCompactMs(p.totalTimeMs)}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-base font-extrabold tabular-nums text-[#306B1B]">
                              {p.score}
                            </td>
                            <td className="py-3 px-4 text-right">
                              {!isDisq && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    syncRef.current?.kickPlayer(room.pin, p.id)
                                  }
                                  className="text-xs text-red-600 hover:underline cursor-pointer font-medium"
                                >
                                  Loại
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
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
