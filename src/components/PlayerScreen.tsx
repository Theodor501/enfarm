import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Crown,
  Lightbulb,
  Lock,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Shirt,
  Sparkles,
  WifiOff,
  Zap,
} from 'lucide-react';
import { OUTFITS } from '../data/outfits';
import { AVATARS, DEFAULT_QUESTIONS, MAP_STATIONS } from '../data/questions';
import { GameSyncClient } from '../services/syncClient';
import {
  AvatarId,
  OutfitId,
  PlayerAnswerRecord,
  PlayerState,
  PowerUpType,
  QuestionItem,
  RoomState,
} from '../types/game';
import {
  clearTabSessionPlayerId,
  getOrCreateDeviceIdentity,
  getTabSessionPlayerId,
  saveTabSessionPlayerId,
} from '../utils/antiCheat';
import {
  calculateQuestionScore,
  calculateStreakBonus,
  formatCompactMs,
  shuffleOptions,
  sortLeaderboard,
} from '../utils/scoring';
import { soundFx } from '../utils/soundFx';
import {
  clearPlayerSession,
  loadPlayerSession,
  savePlayerSession,
} from '../utils/sessionStorage';
import { ChibiAvatar, ChibiBossIcon, FullBodyRunnerChibi } from './ChibiAvatars';
import { BattleArena, BattleOutcome } from './DurianEnemies';
import { FirebaseNoticeBanner } from './FirebaseNoticeBanner';
import { GlassScorePanel } from './GlassScorePanel';
import { PodiumView } from './PodiumView';
import { WaitingOrchardScene } from './WaitingOrchardScene';
import { WinStreakBar } from './WinStreakBar';

interface PlayerScreenProps {
  initialPin?: string;
  initialName?: string;
  initialAvatar?: AvatarId;
  initialOutfit?: OutfitId;
  mode: 'player' | 'solo';
  onNameChange?: (name: string) => void;
  onBackHome: () => void;
}

const BOT_PROFILES: Array<{ name: string; avatarId: AvatarId; outfitId: OutfitId; skill: number }> = [
  { name: 'Minh · Kỹ sư', avatarId: 'agronomist', outfitId: 'field_jacket', skill: 0.85 },
  { name: 'Lan · Sales', avatarId: 'sales', outfitId: 'executive_vest', skill: 0.82 },
  { name: 'Huy · Marketing', avatarId: 'marketer', outfitId: 'enfarm_polo', skill: 0.78 },
  { name: 'Tùng · Nhà vườn', avatarId: 'farmer', outfitId: 'field_jacket', skill: 0.74 },
  { name: 'Hà · QC', avatarId: 'qc', outfitId: 'agri_armor', skill: 0.88 },
  { name: 'Trang · CSKH', avatarId: 'cskh', outfitId: 'enfarm_polo', skill: 0.8 },
];

const POWERUP_LABELS: Record<'fifty_fifty' | 'hint' | 'score_boost', string> = {
  fifty_fifty: '50 / 50',
  hint: 'Gợi ý Chuyên gia',
  score_boost: 'Nhân 1.5 Điểm',
};

const CrackOverlaySvg: React.FC = () => (
  <svg
    viewBox="0 0 240 60"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
    aria-hidden="true"
  >
    <polyline
      points="18,0 34,22 26,38 46,60"
      fill="none"
      stroke="#4B5563"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <polyline
      points="34,22 58,28 72,18"
      fill="none"
      stroke="#4B5563"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <polyline
      points="195,0 182,25 196,42 178,60"
      fill="none"
      stroke="#4B5563"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <polyline
      points="182,25 156,31"
      fill="none"
      stroke="#4B5563"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const PlayerScreen: React.FC<PlayerScreenProps> = ({
  initialPin = '',
  initialName = '',
  initialAvatar = 'sales',
  initialOutfit = 'enfarm_polo',
  mode,
  onNameChange,
  onBackHome,
}) => {
  const isSolo = mode === 'solo';
  const syncRef = useRef<GameSyncClient | null>(null);

  const [pinInput, setPinInput] = useState(initialPin);
  const [nameInput, setNameInput] = useState(() =>
    initialName.trim() ? initialName.trim() : isSolo ? 'Người chơi thử' : ''
  );

  useEffect(() => {
    if (initialPin) {
      setPinInput(initialPin);
    }
  }, [initialPin]);

  useEffect(() => {
    if (initialName.trim()) {
      setNameInput(initialName.trim());
    }
  }, [initialName]);
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>(initialAvatar);
  const [selectedOutfit, setSelectedOutfit] = useState<OutfitId>(initialOutfit);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);

  const [selectedOpts, setSelectedOpts] = useState<string[]>([]);
  const [timeLeftSec, setTimeLeftSec] = useState<number>(30);
  const [revealState, setRevealState] = useState<{
    question: QuestionItem;
    selectedIds: string[];
    isCorrect: boolean;
    record: PlayerAnswerRecord;
  } | null>(null);
  const [lastFeedback, setLastFeedback] = useState<{
    question: QuestionItem;
    record: PlayerAnswerRecord;
  } | null>(null);

  const [eliminatedOptionIds, setEliminatedOptionIds] = useState<string[]>([]);
  const [showHintBox, setShowHintBox] = useState(false);
  const [activeScorePowerUp, setActiveScorePowerUp] = useState<'score_boost' | undefined>(
    undefined
  );
  const [bonusToast, setBonusToast] = useState<string | null>(null);
  const [cheatBanner, setCheatBanner] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isReconnecting, setIsReconnecting] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [finishedLeaderboard, setFinishedLeaderboard] = useState<PlayerState[] | null>(null);

  const questionStartPerfRef = useRef<number>(0);
  const questionEndTimeRef = useRef<number>(0);
  const soloBotTimerRef = useRef<number | null>(null);
  const revealTimeoutRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const joinedRoomPinRef = useRef<string | null>(null);
  const voluntaryLeaveRef = useRef<boolean>(false);
  const awayStartedAtRef = useRef<number | null>(null);
  const awayTimerRef = useRef<number | null>(null);
  const penalizedQuestionsRef = useRef<Set<string>>(new Set());
  const localFloorIndexRef = useRef<number>(0);
  const localAnsweredIdsRef = useRef<Set<string>>(new Set());
  const localPendingAnswersRef = useRef<Map<string, PlayerAnswerRecord>>(new Map());
  const isSubmittingRef = useRef<boolean>(false);
  const hasAnsweredCurrentRef = useRef<boolean>(false);
  const reconnectAttemptedRef = useRef<boolean>(false);
  const leaderboardFetchedRef = useRef<boolean>(false);
  const myPlayerIdRef = useRef<string | null>(myPlayerId);
  myPlayerIdRef.current = myPlayerId;

  useEffect(() => {
    if (isSolo) return;
    const client = new GameSyncClient();
    syncRef.current = client;

    const unsubConn = client.onConnectionChange((connected) => {
      setIsConnected(connected);
    });

    const unsubRoom = client.onRoomState((nextRoom) => {
      if (nextRoom.phase === 'lobby') {
        localFloorIndexRef.current = 0;
        localAnsweredIdsRef.current.clear();
        localPendingAnswersRef.current.clear();
        penalizedQuestionsRef.current.clear();
        setRoom(nextRoom);
        setJoining(false);
        return;
      }

      const pid = myPlayerIdRef.current;
      const serverMe = pid ? nextRoom.players[pid] : undefined;
      if (!pid || !serverMe) {
        setRoom(nextRoom);
        setJoining(false);
        return;
      }

      // Prune pending optimistic answers once confirmed by server
      const serverAnswerIds = new Set(serverMe.answers.map((a) => a.questionId));
      for (const qId of Array.from(localPendingAnswersRef.current.keys())) {
        if (serverAnswerIds.has(qId)) {
          localPendingAnswersRef.current.delete(qId);
        }
      }

      const pendingList = Array.from(localPendingAnswersRef.current.values());
      const mergedAnswers =
        pendingList.length > 0 ? [...serverMe.answers, ...pendingList] : serverMe.answers;
      const pendingScoreDelta = pendingList.reduce((sum, a) => sum + (a.pointsEarned || 0), 0);
      const pendingTimeDelta = pendingList.reduce((sum, a) => sum + (a.timeTakenMs || 0), 0);
      const pendingBossDelta = pendingList.reduce(
        (sum, a) => sum + (a.bossDefeated ? 1 : 0),
        0
      );

      const lastPending = pendingList.length > 0 ? pendingList[pendingList.length - 1] : null;
      const mergedIndex = Math.min(
        nextRoom.questions.length,
        Math.max(
          serverMe.currentQuestionIndex,
          mergedAnswers.length,
          localFloorIndexRef.current
        )
      );

      const mergedStreak = lastPending
        ? lastPending.streakAfter ?? 0
        : serverMe.streak ?? 0;
      const mergedMaxStreak = Math.max(
        serverMe.maxStreak ?? 0,
        mergedStreak,
        ...pendingList.map((a) => a.streakAfter ?? 0)
      );

      const mergedPowerUps = { ...serverMe.powerUps };
      for (const p of pendingList) {
        if (p.bossDefeated && p.bossRandomReward) {
          mergedPowerUps.bonus_points += 1;
          mergedPowerUps[p.bossRandomReward] += 1;
        }
      }

      const mergedStatus: PlayerState['status'] =
        serverMe.status === 'disqualified'
          ? 'disqualified'
          : mergedIndex >= nextRoom.questions.length && nextRoom.questions.length > 0
          ? 'finished'
          : serverMe.status;

      setRoom({
        ...nextRoom,
        players: {
          ...nextRoom.players,
          [pid]: {
            ...serverMe,
            score: serverMe.score + pendingScoreDelta,
            totalTimeMs: serverMe.totalTimeMs + pendingTimeDelta,
            bossesDefeated: serverMe.bossesDefeated + pendingBossDelta,
            answers: mergedAnswers,
            currentQuestionIndex: mergedIndex,
            streak: mergedStreak,
            maxStreak: mergedMaxStreak,
            powerUps: mergedPowerUps,
            status: mergedStatus,
          },
        },
      });
      setJoining(false);
    });

    const unsubErr = client.onError((err) => {
      setJoinError(err.message);
      setMyPlayerId(null);
      setJoining(false);
      setIsReconnecting(false);
      if (
        err.code === 'ROOM_NOT_FOUND' ||
        err.code === 'GAME_FINISHED' ||
        err.code === 'DEVICE_DUPLICATE'
      ) {
        clearPlayerSession();
      }
    });

    // Auto-reconnect from localStorage session (F5 or brief network drop)
    if (!reconnectAttemptedRef.current) {
      reconnectAttemptedRef.current = true;
      const saved = loadPlayerSession(initialPin || undefined);
      if (saved && saved.status !== 'disqualified') {
        setIsReconnecting(true);
        setJoining(true);
        setPinInput(saved.roomPin);
        setNameInput(saved.name);
        setSelectedAvatar(saved.avatarId);
        setSelectedOutfit(saved.outfitId);
        setMyPlayerId(saved.playerId);
        myPlayerIdRef.current = saved.playerId;

        localFloorIndexRef.current = Math.max(
          saved.currentQuestionIndex,
          saved.answers.length
        );
        localAnsweredIdsRef.current = new Set(saved.answers.map((a) => a.questionId));
        saveTabSessionPlayerId(saved.roomPin, saved.playerId);

        void (async () => {
          try {
            const { deviceId, fpHash } = await getOrCreateDeviceIdentity();
            await client.joinAsPlayer({
              pin: saved.roomPin,
              playerId: saved.playerId,
              name: saved.name,
              avatarId: saved.avatarId,
              outfitId: saved.outfitId,
              deviceId: saved.deviceId || deviceId,
              fpHash: saved.fpHash || fpHash,
            });
          } catch {
            setJoining(false);
            setIsReconnecting(false);
          } finally {
            setIsReconnecting(false);
          }
        })();
      }
    }

    return () => {
      unsubConn();
      unsubRoom();
      unsubErr();
      client.destroy();
    };
  }, [isSolo, initialPin]);

  useEffect(() => {
    return () => {
      if (revealTimeoutRef.current) window.clearTimeout(revealTimeoutRef.current);
      if (countdownIntervalRef.current) window.clearInterval(countdownIntervalRef.current);
      if (soloBotTimerRef.current) window.clearInterval(soloBotTimerRef.current);
      if (awayTimerRef.current) window.clearTimeout(awayTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isSolo || !room || room.phase !== 'playing') return;

    soloBotTimerRef.current = window.setInterval(() => {
      setRoom((prev) => {
        if (!prev || prev.phase !== 'playing') return prev;
        const nextPlayers: Record<string, PlayerState> = { ...prev.players };
        let changed = false;

        for (const [id, p] of Object.entries(nextPlayers)) {
          if (!p.isBot || p.status !== 'playing') continue;
          if (Math.random() < 0.3 && p.currentQuestionIndex < prev.questions.length) {
            const q = prev.questions[p.currentQuestionIndex];
            const botSkill = BOT_PROFILES.find((b) => b.name === p.name)?.skill ?? 0.78;
            const correct = Math.random() < botSkill;
            const pointsEarned = correct
              ? q.points
              : q.type === 'multi' && Math.random() < 0.5
              ? Math.round(q.points * 0.5)
              : 0;
            const timeTakenMs = Math.round(3500 + Math.random() * 14500);

            const nextBotStreak = correct ? (p.streak ?? 0) + 1 : 0;
            const botStreakBonus = correct ? calculateStreakBonus(nextBotStreak) : 0;
            const totalBotEarned = pointsEarned + botStreakBonus;
            const rec: PlayerAnswerRecord = {
              questionId: q.id,
              selectedOptionIds: correct ? q.correctOptionIds : [],
              pointsEarned: totalBotEarned,
              maxPoints: q.points,
              timeTakenMs,
              isCorrect: correct,
              cheated: false,
              streakAfter: nextBotStreak,
              streakBonus: botStreakBonus,
            };

            const nextIdx = p.currentQuestionIndex + 1;
            nextPlayers[id] = {
              ...p,
              score: p.score + totalBotEarned,
              totalTimeMs: p.totalTimeMs + timeTakenMs,
              currentQuestionIndex: nextIdx,
              status: nextIdx >= prev.questions.length ? 'finished' : 'playing',
              answers: [...p.answers, rec],
              streak: nextBotStreak,
              maxStreak: Math.max(p.maxStreak ?? 0, nextBotStreak),
            };
            changed = true;
          }
        }

        return changed ? { ...prev, players: nextPlayers } : prev;
      });
    }, 1800);

    return () => {
      if (soloBotTimerRef.current) window.clearInterval(soloBotTimerRef.current);
    };
  }, [isSolo, room?.phase]);

  const me: PlayerState | null = useMemo(() => {
    if (!room || !myPlayerId) return null;
    return room.players[myPlayerId] || null;
  }, [room, myPlayerId]);

  useEffect(() => {
    if (isSolo || !room || !myPlayerId) return;
    if (room.players[myPlayerId]) {
      joinedRoomPinRef.current = room.pin;
      voluntaryLeaveRef.current = false;
      return;
    }

    if (joinedRoomPinRef.current === room.pin) {
      joinedRoomPinRef.current = null;
      clearTabSessionPlayerId(room.pin);
      clearPlayerSession();
      syncRef.current?.detachRoomListener();
      setMyPlayerId(null);
      setRoom(null);
      if (!voluntaryLeaveRef.current) {
        setJoinError(
          'Bạn đã được Host mời rời khỏi phòng chờ. Vui lòng kiểm tra lại tên hoặc đổi nhân vật rồi vào lại.'
        );
      }
      voluntaryLeaveRef.current = false;
    }
  }, [isSolo, room, myPlayerId]);

  // Persist active player session in localStorage for seamless F5 / disconnect recovery
  useEffect(() => {
    if (isSolo || !room || !me) return;
    if (me.status === 'disqualified') {
      clearPlayerSession();
      return;
    }
    savePlayerSession({
      roomPin: room.pin,
      playerId: me.id,
      name: me.name,
      avatarId: me.avatarId,
      outfitId: me.outfitId,
      deviceId: me.deviceId,
      fpHash: me.fpHash,
      currentQuestionIndex: me.currentQuestionIndex,
      score: me.score,
      totalTimeMs: me.totalTimeMs,
      streak: me.streak ?? 0,
      maxStreak: me.maxStreak ?? 0,
      bossesDefeated: me.bossesDefeated ?? 0,
      cheatWarnings: me.cheatWarnings ?? 0,
      status: me.status,
      powerUps: me.powerUps ?? {
        fifty_fifty: 1,
        hint: 1,
        score_boost: 1,
        bonus_points: 0,
      },
      answers: me.answers || [],
      updatedAt: Date.now(),
    });
  }, [
    isSolo,
    room?.pin,
    me?.id,
    me?.name,
    me?.avatarId,
    me?.outfitId,
    me?.currentQuestionIndex,
    me?.score,
    me?.totalTimeMs,
    me?.streak,
    me?.maxStreak,
    me?.bossesDefeated,
    me?.cheatWarnings,
    me?.status,
    me?.answers?.length,
  ]);

  const currentQuestion: QuestionItem | null = useMemo(() => {
    if (!room || !me || room.phase !== 'playing') return null;
    if (me.status !== 'playing') return null;
    if (lastFeedback || revealState) return null;
    if (!Array.isArray(room.questions) || room.questions.length === 0) return null;
    const answeredIds = new Set<string>([
      ...me.answers.map((a) => a.questionId),
      ...Array.from(localAnsweredIdsRef.current),
    ]);
    const startIdx = Math.max(0, Math.max(me.currentQuestionIndex, localFloorIndexRef.current));
    for (let i = startIdx; i < room.questions.length; i++) {
      const candidate = room.questions[i];
      if (candidate && !answeredIds.has(candidate.id)) {
        return candidate;
      }
    }
    return null;
  }, [room, me, lastFeedback, revealState]);

  const isPlayerFinishedView = Boolean(
    room &&
      me &&
      (room.phase === 'finished' ||
        me.status === 'finished' ||
        (room.phase === 'playing' &&
          !revealState &&
          !lastFeedback &&
          me.status === 'playing' &&
          !currentQuestion))
  );

  // One-shot leaderboard fetch ONLY when player has finished or room ended (Listener Isolation)
  useEffect(() => {
    if (isSolo || !room || !isPlayerFinishedView || leaderboardFetchedRef.current) return;
    leaderboardFetchedRef.current = true;
    void (async () => {
      try {
        const list = await syncRef.current?.fetchLeaderboard(room.pin);
        if (Array.isArray(list) && list.length > 0) {
          setFinishedLeaderboard(list);
        }
      } catch {
        // Fallback to local player state
      }
    })();
  }, [isSolo, room?.pin, isPlayerFinishedView]);

  useEffect(() => {
    if (room?.phase === 'lobby') {
      leaderboardFetchedRef.current = false;
      setFinishedLeaderboard(null);
    }
  }, [room?.phase]);

  const rankedPlayers = useMemo(() => {
    if (!room) return [];
    const source =
      !isSolo && isPlayerFinishedView && finishedLeaderboard && finishedLeaderboard.length > 0
        ? finishedLeaderboard
        : Object.values(room.players);
    return sortLeaderboard(source);
  }, [room, isSolo, isPlayerFinishedView, finishedLeaderboard]);

  const myRank = useMemo(() => {
    if (!me) return 0;
    const idx = rankedPlayers.findIndex((p) => p.id === me.id);
    return idx >= 0 ? idx + 1 : 1;
  }, [rankedPlayers, me]);

  const activeQuestionForOptions = revealState?.question || currentQuestion;

  const shuffledOptions = useMemo(() => {
    if (!activeQuestionForOptions) return [];
    return shuffleOptions(activeQuestionForOptions.options);
  }, [activeQuestionForOptions?.id]);

  useEffect(() => {
    if (!currentQuestion) return;
    isSubmittingRef.current = false;
    hasAnsweredCurrentRef.current = false;
    setIsSubmitting(false);
    setSelectedOpts([]);
    setEliminatedOptionIds([]);
    setShowHintBox(false);
    setActiveScorePowerUp(undefined);
    setBonusToast(null);
    const limitSec = Math.max(5, Number(currentQuestion.timeLimitSec || 30));
    setTimeLeftSec(limitSec);
    questionStartPerfRef.current = performance.now();
    questionEndTimeRef.current = Date.now() + limitSec * 1000;
  }, [currentQuestion?.id]);

  const handleJoinMultiplayer = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pinInput.trim();
    const cleanName = nameInput.trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      setJoinError('Mã PIN phòng phải gồm đúng 6 chữ số.');
      return;
    }
    if (!cleanName) {
      setJoinError('Vui lòng nhập tên của bạn.');
      return;
    }
    setJoinError(null);
    setJoining(true);
    soundFx.playClick();

    const { deviceId, fpHash } = await getOrCreateDeviceIdentity();
    let playerId = getTabSessionPlayerId(cleanPin);
    if (!playerId) {
      playerId = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      saveTabSessionPlayerId(cleanPin, playerId);
    }

    setMyPlayerId(playerId);
    voluntaryLeaveRef.current = false;
    await syncRef.current?.joinAsPlayer({
      pin: cleanPin,
      playerId,
      name: cleanName,
      avatarId: selectedAvatar,
      outfitId: selectedOutfit,
      deviceId,
      fpHash,
    });
  };

  const handleLeaveLobbyToChangeCharacter = async () => {
    soundFx.playClick();
    voluntaryLeaveRef.current = true;
    joinedRoomPinRef.current = null;
    clearPlayerSession();
    if (room && me) {
      clearTabSessionPlayerId(room.pin);
      try {
        await syncRef.current?.leaveLobby({
          pin: room.pin,
          playerId: me.id,
          deviceId: me.deviceId,
        });
      } catch {
        // ignore network error while leaving
      }
    }
    setMyPlayerId(null);
    setRoom(null);
    setJoinError(null);
  };

  const handleExitToHome = () => {
    if (!isSolo) {
      clearPlayerSession();
    }
    onBackHome();
  };

  const startSoloGame = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim() || 'Người chơi thử';
    soundFx.playClick();

    let savedQuestions = DEFAULT_QUESTIONS;
    try {
      const raw = localStorage.getItem('enfarm_custom_questions_v4');
      if (raw) savedQuestions = JSON.parse(raw);
    } catch {
      // ignore
    }

    const soloId = 'solo-me';
    const players: Record<string, PlayerState> = {
      [soloId]: {
        id: soloId,
        name: cleanName,
        avatarId: selectedAvatar,
        outfitId: selectedOutfit,
        deviceId: 'solo-device',
        fpHash: 'solo-fp',
        score: 0,
        totalTimeMs: 0,
        currentQuestionIndex: 0,
        status: 'playing',
        cheatWarnings: 0,
        joinedAt: Date.now(),
        lastActiveAt: Date.now(),
        answers: [],
        powerUps: { fifty_fifty: 1, hint: 1, score_boost: 1, bonus_points: 0 },
        bossesDefeated: 0,
        streak: 0,
        maxStreak: 0,
      },
    };

    BOT_PROFILES.forEach((bot, idx) => {
      const id = `bot-${idx}`;
      players[id] = {
        id,
        name: bot.name,
        avatarId: bot.avatarId,
        outfitId: bot.outfitId,
        deviceId: `bot-dev-${idx}`,
        fpHash: `bot-fp-${idx}`,
        score: 0,
        totalTimeMs: 0,
        currentQuestionIndex: 0,
        status: 'playing',
        cheatWarnings: 0,
        joinedAt: Date.now() + idx + 1,
        lastActiveAt: Date.now(),
        answers: [],
        powerUps: { fifty_fifty: 1, hint: 1, score_boost: 1, bonus_points: 0 },
        bossesDefeated: 0,
        streak: 0,
        maxStreak: 0,
        isBot: true,
      };
    });

    penalizedQuestionsRef.current.clear();
    localFloorIndexRef.current = 0;
    localAnsweredIdsRef.current.clear();
    localPendingAnswersRef.current.clear();
    setCheatBanner(null);
    setMyPlayerId(soloId);
    setRoom({
      pin: 'SOLO00',
      phase: 'playing',
      createdAt: Date.now(),
      startedAt: Date.now(),
      questions: savedQuestions,
      players,
      cheatLogs: [],
    });
  };

  const handleUsePowerUp = (type: PowerUpType) => {
    if (!room || !me || !currentQuestion) return;
    const charges = me.powerUps?.[type] ?? 0;
    if (charges <= 0) return;

    if (type === 'fifty_fifty') {
      if (eliminatedOptionIds.length > 0) return;
      const wrongOpts = shuffledOptions.filter(
        (o) => !currentQuestion.correctOptionIds.includes(o.id)
      );
      const countToRemove = currentQuestion.type === 'multi' ? 1 : Math.min(2, wrongOpts.length);
      const removed = wrongOpts.slice(0, countToRemove).map((o) => o.id);
      if (removed.length === 0) return;
      setEliminatedOptionIds(removed);
      setSelectedOpts((prev) => prev.filter((id) => !removed.includes(id)));
    } else if (type === 'hint') {
      if (showHintBox) return;
      setShowHintBox(true);
    } else if (type === 'score_boost') {
      if (activeScorePowerUp) return;
      setActiveScorePowerUp('score_boost');
    } else if (type === 'bonus_points') {
      setBonusToast('+100 điểm thưởng đã được cộng vào điểm của bạn!');
      soundFx.playCorrect(false);
    }

    if (type !== 'bonus_points') {
      soundFx.playClick();
    }

    if (isSolo) {
      setRoom((prev) => {
        if (!prev) return prev;
        const cur = prev.players[me.id];
        if (!cur) return prev;
        return {
          ...prev,
          players: {
            ...prev.players,
            [me.id]: {
              ...cur,
              score: type === 'bonus_points' ? cur.score + 100 : cur.score,
              powerUps: {
                ...cur.powerUps,
                [type]: Math.max(0, (cur.powerUps[type] ?? 0) - 1),
              },
            },
          },
        };
      });
    } else {
      syncRef.current?.usePowerUp({
        pin: room.pin,
        playerId: me.id,
        powerUp: type,
      });
    }
  };

  const fireOptionConfetti = (buttonEl?: HTMLElement | null) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isMobile = window.innerWidth < 640;
    let originX = 0.5;
    let originY = 0.65;
    if (buttonEl) {
      const rect = buttonEl.getBoundingClientRect();
      originX = (rect.left + rect.width / 2) / window.innerWidth;
      originY = (rect.top + rect.height / 2) / window.innerHeight;
    }

    confetti({
      particleCount: isMobile ? 16 : 36,
      spread: isMobile ? 52 : 65,
      startVelocity: isMobile ? 22 : 28,
      ticks: isMobile ? 60 : 85,
      origin: { x: originX, y: originY },
      colors: ['#22C55E', '#4ADE80', '#FDE047', '#38BDF8', '#FFFFFF'],
    });
  };

  const submitAnswer = useCallback(
    (optionIds: string[], forcedCheated = false, triggerEl?: HTMLElement | null) => {
      if (
        !room ||
        !me ||
        !currentQuestion ||
        revealState ||
        isSubmittingRef.current ||
        hasAnsweredCurrentRef.current
      ) {
        return;
      }
      isSubmittingRef.current = true;
      hasAnsweredCurrentRef.current = true;
      setIsSubmitting(true);

      if (countdownIntervalRef.current) {
        window.clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }

      const elapsedMs = Math.max(
        100,
        Math.round(performance.now() - questionStartPerfRef.current)
      );
      const base = forcedCheated
        ? { pointsEarned: 0, isCorrect: false }
        : calculateQuestionScore(currentQuestion, optionIds);

      let finalPoints = base.pointsEarned;
      if (!forcedCheated && finalPoints > 0 && activeScorePowerUp === 'score_boost') {
        finalPoints = Math.round(finalPoints * 1.5);
      }

      const prevStreak = me.streak ?? 0;
      const nextStreak = !forcedCheated && base.isCorrect ? prevStreak + 1 : 0;
      const streakBonus = !forcedCheated && base.isCorrect ? calculateStreakBonus(nextStreak) : 0;
      finalPoints += streakBonus;

      const bossDefeated =
        currentQuestion.type === 'boss' && base.isCorrect && !forcedCheated;

      let bossRandomReward: 'fifty_fifty' | 'hint' | 'score_boost' | undefined;
      if (bossDefeated) {
        const pool: Array<'fifty_fifty' | 'hint' | 'score_boost'> = [
          'fifty_fifty',
          'hint',
          'score_boost',
        ];
        bossRandomReward = pool[Math.floor(Math.random() * pool.length)];
      }

      if (!forcedCheated) {
        if (finalPoints > 0) {
          soundFx.playCorrect(currentQuestion.type === 'boss');
          fireOptionConfetti(triggerEl);
        } else {
          soundFx.playWrong();
        }
      }

      const record: PlayerAnswerRecord = {
        questionId: currentQuestion.id,
        selectedOptionIds: optionIds,
        pointsEarned: finalPoints,
        maxPoints: currentQuestion.points,
        timeTakenMs: elapsedMs,
        isCorrect: base.isCorrect,
        cheated: forcedCheated,
        usedPowerUp: activeScorePowerUp,
        bossDefeated,
        bossRandomReward,
        streakAfter: nextStreak,
        streakBonus,
      };

      const isGoodOutcome = !forcedCheated && finalPoints > 0;
      const currentQIdx = room.questions.findIndex((q) => q.id === currentQuestion.id);
      const nextFloor = Math.min(
        room.questions.length,
        Math.max(localFloorIndexRef.current, (currentQIdx >= 0 ? currentQIdx : me.currentQuestionIndex) + 1)
      );

      localFloorIndexRef.current = nextFloor;
      localAnsweredIdsRef.current.add(currentQuestion.id);
      if (!isSolo) {
        localPendingAnswersRef.current.set(currentQuestion.id, record);
      }

      // Optimistic immediate state update for BOTH Solo & Multiplayer so UI never lags or loops
      setRoom((prev) => {
        if (!prev) return prev;
        const cur = prev.players[me.id];
        if (!cur) return prev;
        if (cur.answers.some((a) => a.questionId === currentQuestion.id)) {
          const repairedIdx = Math.min(
            prev.questions.length,
            Math.max(cur.currentQuestionIndex, nextFloor)
          );
          if (repairedIdx === cur.currentQuestionIndex) return prev;
          return {
            ...prev,
            players: {
              ...prev.players,
              [me.id]: {
                ...cur,
                currentQuestionIndex: repairedIdx,
                status: repairedIdx >= prev.questions.length ? 'finished' : cur.status,
              },
            },
          };
        }

        const nextIdx = Math.min(
          prev.questions.length,
          Math.max(cur.answers.length + 1, nextFloor)
        );
        const nextPowerUps = { ...cur.powerUps };
        if (bossDefeated && bossRandomReward) {
          nextPowerUps.bonus_points += 1;
          nextPowerUps[bossRandomReward] += 1;
        }
        return {
          ...prev,
          players: {
            ...prev.players,
            [me.id]: {
              ...cur,
              score: cur.score + finalPoints,
              totalTimeMs: cur.totalTimeMs + elapsedMs,
              currentQuestionIndex: nextIdx,
              status: nextIdx >= prev.questions.length ? 'finished' : 'playing',
              answers: [...cur.answers, record],
              bossesDefeated: cur.bossesDefeated + (bossDefeated ? 1 : 0),
              powerUps: nextPowerUps,
              streak: nextStreak,
              maxStreak: Math.max(cur.maxStreak ?? 0, nextStreak),
            },
          },
        };
      });

      if (!isSolo) {
        syncRef.current?.submitAnswer({
          pin: room.pin,
          playerId: me.id,
          questionId: currentQuestion.id,
          selectedOptionIds: optionIds,
          timeTakenMs: elapsedMs,
          cheated: forcedCheated,
          usedPowerUp: activeScorePowerUp,
          question: currentQuestion,
          questionIndex: currentQIdx,
          totalQuestions: room.questions.length,
        });
      }

      if (forcedCheated) {
        setLastFeedback({ question: currentQuestion, record });
      } else {
        // 1.45s dramatic action reveal before explanation card
        setRevealState({
          question: currentQuestion,
          selectedIds: optionIds,
          isCorrect: isGoodOutcome,
          record,
        });
        revealTimeoutRef.current = window.setTimeout(() => {
          setRevealState(null);
          setLastFeedback({ question: currentQuestion, record });
        }, 1450);
      }
    },
    [room, me, currentQuestion, isSolo, activeScorePowerUp, revealState]
  );

  // Real-clock countdown tick based on endTime - Date.now() (immune to mobile lag/throttling)
  useEffect(() => {
    if (!currentQuestion || revealState) return;
    if (questionEndTimeRef.current <= 0) {
      const limitSec = Math.max(5, Number(currentQuestion.timeLimitSec || 30));
      questionEndTimeRef.current = Date.now() + limitSec * 1000;
    }

    const tick = () => {
      const remainingMs = Math.max(0, questionEndTimeRef.current - Date.now());
      const nextSec = Math.ceil(remainingMs / 1000);
      setTimeLeftSec(nextSec);
      if (remainingMs <= 0 && !hasAnsweredCurrentRef.current) {
        if (countdownIntervalRef.current) {
          window.clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        submitAnswer([], false);
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    countdownIntervalRef.current = interval;
    return () => {
      window.clearInterval(interval);
      if (countdownIntervalRef.current === interval) {
        countdownIntervalRef.current = null;
      }
    };
  }, [currentQuestion?.id, revealState, submitAnswer]);

  // Anti-cheat: Rời tab / rời màn hình > 10 giây khi đang trả lời câu hỏi -> Cảnh cáo & 0 điểm câu này
  const TAB_AWAY_THRESHOLD_MS = 10000;

  const triggerTabAwayPenalty = useCallback(
    (question: QuestionItem, durationMs: number) => {
      if (!room || !me || revealState || lastFeedback) return;
      if (penalizedQuestionsRef.current.has(question.id)) return;
      penalizedQuestionsRef.current.add(question.id);

      soundFx.playWrong();
      const safeDurationMs = Math.max(TAB_AWAY_THRESHOLD_MS, Math.round(durationMs));
      const penaltyMs = Math.min(question.timeLimitSec * 1000, safeDurationMs);
      const nextWarnings = (me.cheatWarnings ?? 0) + 1;

      const record: PlayerAnswerRecord = {
        questionId: question.id,
        selectedOptionIds: [],
        pointsEarned: 0,
        maxPoints: question.points,
        timeTakenMs: penaltyMs,
        isCorrect: false,
        cheated: true,
        streakAfter: 0,
        streakBonus: 0,
      };

      const qIdx = room.questions.findIndex((q) => q.id === question.id);
      const nextFloor = Math.min(
        room.questions.length,
        Math.max(localFloorIndexRef.current, (qIdx >= 0 ? qIdx : me.currentQuestionIndex) + 1)
      );
      localFloorIndexRef.current = nextFloor;
      localAnsweredIdsRef.current.add(question.id);
      if (!isSolo) {
        localPendingAnswersRef.current.set(question.id, record);
      }

      setRoom((prev) => {
        if (!prev) return prev;
        const cur = prev.players[me.id];
        if (!cur || cur.status === 'disqualified') return prev;
        if (cur.answers.some((a) => a.questionId === question.id)) return prev;

        const warnings = (cur.cheatWarnings ?? 0) + 1;
        const nextIdx = Math.min(
          prev.questions.length,
          Math.max(cur.answers.length + 1, nextFloor)
        );
        const isDisq = warnings > 2;

        return {
          ...prev,
          players: {
            ...prev.players,
            [me.id]: {
              ...cur,
              cheatWarnings: warnings,
              violations: warnings,
              streak: 0,
              totalTimeMs: cur.totalTimeMs + penaltyMs,
              currentQuestionIndex: nextIdx,
              answers: [...cur.answers, record],
              status: isDisq
                ? 'disqualified'
                : nextIdx >= prev.questions.length
                ? 'finished'
                : 'playing',
              disqualifyReason: isDisq
                ? `Rời màn hình quá 10 giây nhiều hơn 2 lần (lần thứ ${warnings}).`
                : cur.disqualifyReason,
            },
          },
        };
      });

      if (!isSolo) {
        syncRef.current?.reportCheatEvent({
          pin: room.pin,
          playerId: me.id,
          questionId: question.id,
          durationMs: safeDurationMs,
          question,
          questionIndex: qIdx,
          totalQuestions: room.questions.length,
        });
      }

      setCheatBanner(
        `Cảnh cáo gian lận (${Math.min(nextWarnings, 2)}/2): Bạn đã rời màn hình ${(safeDurationMs / 1000).toFixed(1)}s (> 10s). Câu này bị tính 0 điểm và mất chuỗi Win Streak!`
      );
      setLastFeedback({ question, record });
    },
    [room, me, revealState, lastFeedback, isSolo]
  );

  const triggerTabAwayRef = useRef(triggerTabAwayPenalty);
  triggerTabAwayRef.current = triggerTabAwayPenalty;

  const currentQuestionRef = useRef<QuestionItem | null>(currentQuestion);
  currentQuestionRef.current = currentQuestion;

  const isRevealActive = Boolean(revealState);
  const isFeedbackActive = Boolean(lastFeedback);

  useEffect(() => {
    if (
      !room ||
      room.phase !== 'playing' ||
      me?.status !== 'playing' ||
      !currentQuestion?.id ||
      isRevealActive ||
      isFeedbackActive
    ) {
      if (awayTimerRef.current) {
        window.clearTimeout(awayTimerRef.current);
        awayTimerRef.current = null;
      }
      awayStartedAtRef.current = null;
      return;
    }

    let watchdogInterval: number | null = null;

    const clearAwayState = () => {
      if (awayTimerRef.current) {
        window.clearTimeout(awayTimerRef.current);
        awayTimerRef.current = null;
      }
      if (watchdogInterval !== null) {
        window.clearInterval(watchdogInterval);
        watchdogInterval = null;
      }
      awayStartedAtRef.current = null;
    };

    const fireIfElapsed = () => {
      const started = awayStartedAtRef.current;
      const q = currentQuestionRef.current;
      if (started === null || !q) return;
      const elapsed = Date.now() - started;
      if (elapsed >= TAB_AWAY_THRESHOLD_MS) {
        clearAwayState();
        triggerTabAwayRef.current(q, elapsed);
      }
    };

    const startAwayTracking = () => {
      if (awayStartedAtRef.current !== null) return;
      awayStartedAtRef.current = Date.now();
      awayTimerRef.current = window.setTimeout(fireIfElapsed, TAB_AWAY_THRESHOLD_MS);
      if (watchdogInterval === null) {
        watchdogInterval = window.setInterval(fireIfElapsed, 500);
      }
    };

    const finishAwayTrackingIfReturned = () => {
      if (awayStartedAtRef.current === null) return;
      const elapsed = Date.now() - awayStartedAtRef.current;
      const q = currentQuestionRef.current;
      clearAwayState();
      if (elapsed >= TAB_AWAY_THRESHOLD_MS && q) {
        triggerTabAwayRef.current(q, elapsed);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        startAwayTracking();
      } else if (document.visibilityState === 'visible') {
        finishAwayTrackingIfReturned();
      }
    };

    const onWindowBlur = () => {
      startAwayTracking();
    };

    const onWindowFocus = () => {
      if (document.visibilityState === 'visible') {
        finishAwayTrackingIfReturned();
      }
    };

    if (document.visibilityState === 'hidden' || (typeof document.hasFocus === 'function' && !document.hasFocus())) {
      startAwayTracking();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('focus', onWindowFocus);

    return () => {
      clearAwayState();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('focus', onWindowFocus);
    };
  }, [room?.phase, me?.status, currentQuestion?.id, isRevealActive, isFeedbackActive]);

  // =========================================================================
  // RENDER 1: DISQUALIFIED HARD LOCK
  // =========================================================================
  if (me && me.status === 'disqualified') {
    return (
      <div className="min-h-dvh bg-[#FEF2F2] flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-white border-2 border-red-500 rounded-2xl p-6 text-center space-y-4 shadow-lg">
          <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-red-700">
            Tài khoản bị khóa khỏi phòng thi
          </h1>
          <p className="text-sm text-red-900 bg-red-50 border border-red-200 rounded-xl p-4 leading-relaxed">
            {me.disqualifyReason ||
              'Hệ thống chống gian lận đã phát hiện vi phạm quy chế phòng thi.'}
          </p>
          <button
            type="button"
            onClick={handleExitToHome}
            className="w-full py-3 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 cursor-pointer"
          >
            Quay về màn hình chính
          </button>
        </div>
      </div>
    );
  }

  // Reconnecting loading state (prevents flashing join form on F5 recovery)
  if (!isSolo && isReconnecting && (!room || !me)) {
    return (
      <div className="min-h-dvh bg-enfarm-pattern flex items-center justify-center p-5">
        <div className="bg-white border border-[#BBF7D0] rounded-3xl p-6 text-center space-y-2 shadow-md max-w-sm w-full">
          <div className="text-base font-extrabold text-[#166534]">
            Đang khôi phục phiên chơi...
          </div>
          <p className="text-xs text-[#4B5E44]">
            Vui lòng đợi giây lát để tiếp tục đúng câu hỏi đang làm dở.
          </p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER 2: JOIN / SETUP FORM (Mobile Keyboard Safe)
  // =========================================================================
  if (!room || !me) {
    return (
      <div className="min-h-dvh bg-enfarm-pattern flex flex-col">
        <header className="bg-white border-b border-[#DCE7D2] px-4 py-3 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleExitToHome}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#306B1B] hover:text-[#166534] cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Trang chủ
          </button>
          <span className="font-display font-extrabold text-base text-[#166534]">
            {isSolo ? 'Chế độ Chơi Thử' : 'Tham gia Phòng Thi'}
          </span>
          <div className="w-16" />
        </header>

        {!isSolo && <FirebaseNoticeBanner />}

        <main className="flex-1 flex items-start sm:items-center justify-center p-4 pb-24 sm:pb-6">
          <form
            onSubmit={isSolo ? startSoloGame : handleJoinMultiplayer}
            className="w-full max-w-xl bg-white border border-[#BBF7D0] rounded-3xl p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-md"
          >
            {/* Full-body 3D Chibi Preview + Outfit Switcher */}
            <div className="flex items-center gap-3 sm:gap-4 bg-gradient-to-r from-[#ECFDF5] to-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-3.5 sm:p-4">
              <FullBodyRunnerChibi
                avatarId={selectedAvatar}
                outfitId={selectedOutfit}
                size={84}
              />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="text-sm sm:text-base font-extrabold text-[#142912] truncate">
                  {nameInput.trim() || AVATARS.find((a) => a.id === selectedAvatar)?.name}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {OUTFITS.map((o) => {
                    const active = selectedOutfit === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          setSelectedOutfit(o.id);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-gradient-to-r from-[#166534] to-[#22C55E] text-white border-[#16A34A]'
                            : 'bg-white text-[#166534] border-[#BBF7D0] hover:border-[#22C55E]'
                        }`}
                      >
                        {o.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {joinError && (
              <div className="bg-red-50 border border-red-300 rounded-xl p-3 text-xs text-red-800 font-bold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                <span>{joinError}</span>
              </div>
            )}

            <div className={`grid gap-3 ${isSolo ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {!isSolo && (
                <div>
                  <label className="block text-xs font-extrabold text-[#142912] mb-1">
                    Mã PIN (6 số)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="482910"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    onFocus={(e) => {
                      const el = e.currentTarget;
                      window.setTimeout(() => {
                        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 150);
                    }}
                    className="w-full h-12 border border-[#86EFAC] rounded-xl px-4 font-mono text-xl font-bold tracking-[0.2em] text-center text-[#166534] bg-[#F4FBF2] focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-extrabold text-[#142912] mb-1">
                  Tên hiển thị
                </label>
                <input
                  type="text"
                  maxLength={28}
                  placeholder="Ví dụ: Minh - Sales"
                  value={nameInput}
                  autoFocus={!isSolo && Boolean(initialPin) && !initialName.trim()}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setNameInput(nextVal);
                    if (nextVal !== 'Người chơi thử') {
                      onNameChange?.(nextVal);
                    }
                  }}
                  onFocus={(e) => {
                    const el = e.currentTarget;
                    window.setTimeout(() => {
                      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 150);
                  }}
                  className="w-full h-12 border border-[#86EFAC] rounded-xl px-4 text-base sm:text-sm font-bold text-[#142912] bg-[#F4FBF2] focus:outline-none focus:border-[#16A34A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {AVATARS.map((av) => {
                const active = selectedAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedAvatar(av.id);
                    }}
                    className={`p-2.5 rounded-2xl border text-center flex flex-col items-center gap-1 cursor-pointer transition-all min-h-[96px] ${
                      active
                        ? 'bg-[#DCFCE7] border-[#16A34A] ring-2 ring-[#22C55E]/35'
                        : 'bg-[#F9FBF7] border-[#DCFCE7] hover:border-[#22C55E]'
                    }`}
                  >
                    <ChibiAvatar
                      avatarId={av.id}
                      outfitId={selectedOutfit}
                      size={50}
                    />
                    <div className="text-xs font-extrabold text-[#142912] leading-tight">
                      {av.name}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-[11px] font-semibold text-amber-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Chống gian lận: Rời màn hình quá <strong>10 giây</strong> khi đang trả lời sẽ bị cảnh cáo &amp; tính <strong>0 điểm</strong> câu đó (quá 2 lần bị loại).
              </span>
            </div>

            <div className="sticky bottom-2 z-20 sm:static pt-1 bg-white/90 sm:bg-transparent backdrop-blur-xs rounded-2xl">
              <button
                type="submit"
                disabled={joining}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#166534] via-[#22C55E] to-[#10B981] text-white font-display font-extrabold text-base hover:brightness-105 disabled:opacity-50 cursor-pointer shadow-lg sm:shadow-md"
              >
                {joining
                  ? 'Đang vào phòng...'
                  : isSolo
                  ? 'Bắt đầu Chơi Thử ngay'
                  : 'Vào phòng chơi'}
              </button>
            </div>
          </form>
        </main>
      </div>
    );
  }

  // =========================================================================
  // RENDER 3: WAITING LOBBY
  // =========================================================================
  if (room.phase === 'lobby') {
    const roleLabel = AVATARS.find((a) => a.id === me.avatarId)?.name || 'Thành viên enfarm';
    return (
      <div className="min-h-dvh bg-enfarm-pattern flex flex-col items-center justify-center p-4 sm:p-5 text-center">
        {!isSolo && !isConnected && (
          <div className="fixed top-2 inset-x-3 z-50 max-w-sm mx-auto bg-amber-500 text-white text-xs font-extrabold px-3.5 py-2 rounded-full shadow-md flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5" />
            <span>Đang kết nối lại...</span>
          </div>
        )}
        <div className="max-w-lg w-full bg-white border border-[#BBF7D0] rounded-3xl p-5 sm:p-6 space-y-4 shadow-md">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleLeaveLobbyToChangeCharacter}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#BBF7D0] bg-[#F4FBF2] text-xs font-extrabold text-[#166534] hover:bg-[#DCFCE7] cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Quay lại đổi nhân vật
            </button>

            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#16A34A] tabular-nums truncate">
              <span>Phòng {room.pin}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans truncate">{roleLabel}</span>
            </div>
          </div>

          <WaitingOrchardScene avatarId={me.avatarId} outfitId={me.outfitId} />

          <div className="pt-1">
            <h1 className="font-display text-2xl font-extrabold text-[#142912]">
              Xin chào, {me.name}!
            </h1>
            <p className="text-xs font-bold text-[#4B5E44] mt-1">
              Đang chờ Host bấm Bắt đầu cuộc đua...
            </p>
          </div>

          <div className="bg-[#F4FBF2] border border-[#BBF7D0] rounded-2xl p-3 space-y-2">
            <div className="text-xs font-extrabold text-[#166534] flex items-center justify-center gap-1.5">
              <Shirt className="w-3.5 h-3.5" />
              <span>Đổi trang phục nhanh</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {OUTFITS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    syncRef.current?.changeOutfit({
                      pin: room.pin,
                      playerId: me.id,
                      outfitId: o.id,
                    });
                  }}
                  className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                    me.outfitId === o.id
                      ? 'bg-gradient-to-r from-[#166534] to-[#22C55E] text-white border-[#16A34A]'
                      : 'bg-white text-[#166534] border-[#BBF7D0] hover:border-[#22C55E]'
                  }`}
                >
                  {o.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER 4: FINISHED / PODIUM
  // =========================================================================
  if (isPlayerFinishedView) {
    const podiumSource =
      !isSolo && finishedLeaderboard && finishedLeaderboard.length > 0
        ? finishedLeaderboard
        : Object.values(room.players);
    return (
      <div className="min-h-dvh bg-enfarm-pattern flex flex-col">
        <header className="bg-white border-b border-[#BBF7D0] px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={handleExitToHome}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#166534] hover:text-[#142912] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Trang chủ
          </button>
          <span className="font-display font-extrabold text-[#166534]">
            Kết quả Hành Trình
          </span>
          <span className="font-mono text-xs font-bold text-[#166534] tabular-nums">
            {me.score}
          </span>
        </header>

        <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-6 space-y-6">
          <div className="bg-white border border-[#BBF7D0] rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <ChibiAvatar avatarId={me.avatarId} outfitId={me.outfitId} size={64} />
              <div>
                <div className="text-xs font-bold text-[#16A34A]">
                  Diệt {me.bossesDefeated} Boss
                </div>
                <h2 className="text-xl font-extrabold text-[#142912]">{me.name}</h2>
                <div className="text-xs font-mono text-[#166534] tabular-nums">
                  {me.score} điểm · Tổng thời gian: {formatCompactMs(me.totalTimeMs)} · Win Streak: x{me.maxStreak ?? 0}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#4B5E44]">Thứ hạng</div>
              <div className="font-display text-3xl font-extrabold text-[#D97706] tabular-nums">
                #{myRank} / {Math.max(1, rankedPlayers.length)}
              </div>
            </div>
          </div>

          <PodiumView
            players={podiumSource}
            totalQuestions={room.questions.length}
            isSolo={isSolo}
            onPlayAgain={
              isSolo
                ? () => {
                    setLastFeedback(null);
                    setRevealState(null);
                    setRoom(null);
                    setMyPlayerId(null);
                  }
                : undefined
            }
          />
        </main>
      </div>
    );
  }

  // =========================================================================
  // RENDER 5: ACTIVE QUIZ GAMEPLAY + ACTION MOTION ARENA + DRAMATIC REVEALS
  // =========================================================================
  const activeQ =
    revealState?.question ||
    currentQuestion ||
    lastFeedback?.question ||
    (Array.isArray(room.questions) && room.questions.length > 0 ? room.questions[0] : null);

  if (!activeQ) {
    return (
      <div className="min-h-dvh bg-enfarm-pattern flex items-center justify-center p-5">
        <div className="bg-white border border-[#BBF7D0] rounded-3xl p-6 text-center space-y-3 shadow-md max-w-sm w-full">
          <div className="text-base font-extrabold text-[#166534]">
            Đang tải bộ câu hỏi...
          </div>
          <button
            type="button"
            onClick={handleExitToHome}
            className="w-full py-2.5 rounded-xl bg-[#166534] text-white text-sm font-bold cursor-pointer"
          >
            Quay về trang chủ
          </button>
        </div>
      </div>
    );
  }

  const station = MAP_STATIONS[activeQ.mapIndex] || MAP_STATIONS[0];
  const matchedActiveIdx = room.questions.findIndex((q) => q.id === activeQ.id);
  const displayQuestionIdx =
    matchedActiveIdx >= 0
      ? matchedActiveIdx
      : revealState || lastFeedback
      ? Math.max(0, me.currentQuestionIndex - 1)
      : me.currentQuestionIndex;
  const qNumber = Math.min(room.questions.length, displayQuestionIdx + 1);
  const isBossQuestion = activeQ.type === 'boss';

  const battleOutcome: BattleOutcome = revealState
    ? revealState.isCorrect
      ? 'correct'
      : 'wrong'
    : lastFeedback
    ? lastFeedback.record.pointsEarned > 0
      ? 'correct'
      : 'wrong'
    : 'idle';

  const toggleMultiOption = (optId: string) => {
    soundFx.playClick();
    setSelectedOpts((prev) =>
      prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId]
    );
  };

  const powerUps = me.powerUps ?? {
    fifty_fifty: 1,
    hint: 1,
    score_boost: 1,
    bonus_points: 0,
  };

  const screenAnimClass = revealState?.isCorrect
    ? 'animate-correct-shake'
    : !lastFeedback && isBossQuestion
    ? 'animate-boss-shake'
    : '';

  return (
    <div
      className={`min-h-dvh flex flex-col ${
        !lastFeedback && isBossQuestion
          ? 'bg-gradient-to-b from-[#FEF2F2] via-[#FFFBEB] to-[#F4FBF2]'
          : 'bg-enfarm-pattern'
      }`}
    >
      {/* Compact Header (lightweight background on mobile for 60fps scroll) */}
      <header className="bg-white sm:bg-white/95 sm:backdrop-blur-md border-b border-[#BBF7D0] px-3.5 sm:px-4 py-2">
        {!isSolo && !isConnected && (
          <div className="max-w-2xl mx-auto mb-1.5 bg-amber-500 text-white text-[11px] font-extrabold px-3 py-1 rounded-full flex items-center justify-center gap-1.5">
            <WifiOff className="w-3 h-3" />
            <span>Đang kết nối lại... Điểm vẫn được lưu tạm trên máy</span>
          </div>
        )}
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <ChibiAvatar avatarId={me.avatarId} outfitId={me.outfitId} size={30} />
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#142912] truncate">
                Map {station.index + 1}: {station.name}
              </div>
              <div className="text-[11px] font-mono font-bold text-[#166534] tabular-nums flex items-center gap-1.5 flex-wrap">
                <span>
                  Câu {qNumber}/{room.questions.length} · {me.score}
                </span>
                <span
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 font-sans text-[10px] font-bold"
                  title="Rời màn hình quá 10 giây khi đang trả lời sẽ bị cảnh cáo & tính 0 điểm"
                >
                  <ShieldCheck className="w-3 h-3 text-amber-600" />
                  <span>Chống tab &gt;10s</span>
                </span>
                {(me.cheatWarnings ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-extrabold">
                    ⚠️ {me.cheatWarnings}/2
                  </span>
                )}
              </div>
            </div>
          </div>

          {!lastFeedback && !revealState && currentQuestion && (
            <div
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono text-xs sm:text-sm font-extrabold tabular-nums shrink-0 ${
                timeLeftSec <= 8
                  ? 'bg-red-100 text-red-700'
                  : isBossQuestion
                  ? 'bg-[#FEF3C7] text-[#B45309]'
                  : 'bg-gradient-to-r from-[#166534] to-[#22C55E] text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{timeLeftSec}s</span>
            </div>
          )}
        </div>

        {!lastFeedback && !revealState && currentQuestion && (
          <div className="max-w-2xl mx-auto mt-1.5 h-1.5 bg-[#DCFCE7] rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                timeLeftSec <= 8
                  ? 'bg-red-500'
                  : isBossQuestion
                  ? 'bg-gradient-to-r from-[#EF4444] to-[#F59E0B]'
                  : 'bg-gradient-to-r from-[#166534] to-[#22C55E]'
              }`}
              style={{
                width: `${Math.max(
                  0,
                  (timeLeftSec / Math.max(currentQuestion.timeLimitSec, timeLeftSec)) * 100
                )}%`,
              }}
            />
          </div>
        )}
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto p-3 sm:p-4 space-y-2.5 sm:space-y-3.5">
        {/* Motion Action Runner Arena — Sticky at top on mobile so pest-zapping motion is NEVER cut off */}
        <div
          key={
            revealState
              ? `reveal-${revealState.question.id}`
              : currentQuestion
              ? `arena-${currentQuestion.id}`
              : 'feedback'
          }
          className={`sticky top-1 sm:static z-30 ${screenAnimClass}`}
        >
          <BattleArena
            questionIndex={displayQuestionIdx}
            totalQuestions={room.questions.length}
            questionType={activeQ.type}
            avatarId={me.avatarId}
            outfitId={me.outfitId}
            playerName={me.name}
            battleOutcome={battleOutcome}
          />
        </div>

        {/* Animated Win Streak Bar (stays mounted across questions for silky-smooth fill) */}
        <WinStreakBar
          streak={me.streak ?? 0}
          maxStreak={me.maxStreak ?? 0}
          lastBonusEarned={
            revealState?.record.streakBonus || lastFeedback?.record.streakBonus || 0
          }
        />

        {cheatBanner && (
          <div className="bg-red-50 border-2 border-red-400 rounded-2xl px-3.5 py-2.5 text-xs font-extrabold text-red-800 flex items-start gap-2 shadow-sm">
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{cheatBanner}</span>
          </div>
        )}

        {/* ================= POST-REVEAL EXPLANATION VIEW ================= */}
        {lastFeedback ? (
          <div
            className={`rounded-3xl p-5 space-y-4 shadow-md border ${
              lastFeedback.record.bossDefeated
                ? 'bg-gradient-to-b from-[#FFFBEB] to-white border-2 border-[#F59E0B]'
                : 'bg-white border-[#BBF7D0]'
            }`}
          >
            {lastFeedback.record.bossDefeated && (
              <div className="bg-[#FEF3C7] border border-[#F59E0B] rounded-2xl p-3.5 flex items-center gap-3">
                <ChibiBossIcon size={48} />
                <div className="space-y-0.5">
                  <div className="text-sm font-extrabold text-[#B45309]">
                    TIÊU DIỆT BOSS THÀNH CÔNG!
                  </div>
                  <div className="text-xs font-bold text-[#78350F]">
                    Nhận thưởng: <strong>+1 lượt [+100 Điểm]</strong> & Random{' '}
                    <strong>
                      +1 [{lastFeedback.record.bossRandomReward ? POWERUP_LABELS[lastFeedback.record.bossRandomReward] : 'Chức năng'}]
                    </strong>
                  </div>
                </div>
              </div>
            )}

            <GlassScorePanel
              totalScore={me.score}
              pointsEarned={lastFeedback.record.pointsEarned}
              timeTakenMs={lastFeedback.record.timeTakenMs}
              cheated={lastFeedback.record.cheated}
              streakAfter={lastFeedback.record.streakAfter}
              streakBonus={lastFeedback.record.streakBonus}
              bossDefeated={lastFeedback.record.bossDefeated}
            />

            <div className="bg-gradient-to-br from-[#ECFDF5] to-[#F0FDF4] border border-[#86EFAC] rounded-2xl p-4 space-y-1.5">
              <div className="text-xs font-extrabold text-[#166534] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Đúc kết thực chiến enfarm
              </div>
              <p className="text-sm font-semibold text-[#142912] leading-relaxed">
                {lastFeedback.question.explanation}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setCheatBanner(null);
                setLastFeedback(null);
              }}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#166534] via-[#22C55E] to-[#10B981] text-white font-display font-extrabold text-base hover:brightness-105 inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <span>
                {me.currentQuestionIndex >= room.questions.length
                  ? 'Xem kết quả chung cuộc'
                  : 'Tiếp tục trạm kế tiếp'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        ) : activeQuestionForOptions ? (
          /* ================= ACTIVE QUESTION + POWER-UPS + REVEAL ================= */
          <div className="space-y-2.5 sm:space-y-3">
            {/* Compact 1-Row Vivid Gradient Power-Up Strip */}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
              <button
                type="button"
                disabled={
                  Boolean(revealState) ||
                  powerUps.fifty_fifty <= 0 ||
                  eliminatedOptionIds.length > 0
                }
                onClick={() => handleUsePowerUp('fifty_fifty')}
                className="p-2 sm:p-3 rounded-xl sm:rounded-2xl border border-[#0369A1]/40 bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] text-white hover:brightness-110 disabled:opacity-45 disabled:saturate-50 disabled:cursor-not-allowed text-left cursor-pointer shadow-md shadow-sky-500/25 transition-transform active:scale-[0.96]"
              >
                <div className="flex items-center justify-between gap-0.5">
                  <div className="flex items-center gap-1 min-w-0">
                    <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FEF08A] shrink-0" />
                    <span className="font-display text-xs sm:text-sm font-black truncate drop-shadow-xs">
                      50/50
                    </span>
                  </div>
                  <span className="font-mono text-[10px] sm:text-xs font-black bg-white/25 px-1.5 py-0.5 rounded-md tabular-nums shrink-0 leading-none">
                    x{powerUps.fifty_fifty}
                  </span>
                </div>
                <div className="hidden sm:block text-[11px] font-bold text-white/90 mt-1 leading-tight">
                  Loại đáp án sai
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(revealState) || powerUps.hint <= 0 || showHintBox}
                onClick={() => handleUsePowerUp('hint')}
                className="p-2 sm:p-3 rounded-xl sm:rounded-2xl border border-[#B45309]/40 bg-gradient-to-br from-[#D97706] via-[#F59E0B] to-[#FBBF24] text-white hover:brightness-110 disabled:opacity-45 disabled:saturate-50 disabled:cursor-not-allowed text-left cursor-pointer shadow-md shadow-amber-500/25 transition-transform active:scale-[0.96]"
              >
                <div className="flex items-center justify-between gap-0.5">
                  <div className="flex items-center gap-1 min-w-0">
                    <Lightbulb className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FEF9C3] shrink-0" />
                    <span className="font-display text-xs sm:text-sm font-black truncate drop-shadow-xs">
                      Gợi ý
                    </span>
                  </div>
                  <span className="font-mono text-[10px] sm:text-xs font-black bg-white/25 px-1.5 py-0.5 rounded-md tabular-nums shrink-0 leading-none">
                    x{powerUps.hint}
                  </span>
                </div>
                <div className="hidden sm:block text-[11px] font-bold text-white/90 mt-1 leading-tight">
                  Mở mẹo chuyên gia
                </div>
              </button>

              <button
                type="button"
                disabled={
                  Boolean(revealState) ||
                  powerUps.score_boost <= 0 ||
                  Boolean(activeScorePowerUp)
                }
                onClick={() => handleUsePowerUp('score_boost')}
                className="p-2 sm:p-3 rounded-xl sm:rounded-2xl border border-[#166534]/40 bg-gradient-to-br from-[#15803D] via-[#16A34A] to-[#22C55E] text-white hover:brightness-110 disabled:opacity-45 disabled:saturate-50 disabled:cursor-not-allowed text-left cursor-pointer shadow-md shadow-emerald-500/25 transition-transform active:scale-[0.96]"
              >
                <div className="flex items-center justify-between gap-0.5">
                  <div className="flex items-center gap-1 min-w-0">
                    <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FEF08A] shrink-0" />
                    <span className="font-display text-xs sm:text-sm font-black truncate drop-shadow-xs">
                      x1.5
                    </span>
                  </div>
                  <span className="font-mono text-[10px] sm:text-xs font-black bg-white/25 px-1.5 py-0.5 rounded-md tabular-nums shrink-0 leading-none">
                    x{powerUps.score_boost}
                  </span>
                </div>
                <div className="hidden sm:block text-[11px] font-bold text-white/90 mt-1 leading-tight">
                  Tăng 50% điểm câu
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(revealState) || powerUps.bonus_points <= 0}
                onClick={() => handleUsePowerUp('bonus_points')}
                className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl border text-left text-white shadow-md transition-transform active:scale-[0.96] ${
                  powerUps.bonus_points > 0
                    ? 'border-[#C2410C]/40 bg-gradient-to-br from-[#EA580C] via-[#F97316] to-[#FACC15] hover:brightness-110 shadow-orange-500/30 cursor-pointer'
                    : 'border-[#475569]/30 bg-gradient-to-br from-[#64748B] via-[#6B7280] to-[#94A3B8] opacity-60 cursor-not-allowed shadow-slate-500/15'
                }`}
              >
                <div className="flex items-center justify-between gap-0.5">
                  <div className="flex items-center gap-1 min-w-0">
                    <PlusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FEF9C3] shrink-0" />
                    <span className="font-display text-xs sm:text-sm font-black truncate drop-shadow-xs">
                      +100
                    </span>
                  </div>
                  <span className="font-mono text-[10px] sm:text-xs font-black bg-white/25 px-1.5 py-0.5 rounded-md tabular-nums shrink-0 leading-none">
                    {powerUps.bonus_points > 0 ? `x${powerUps.bonus_points}` : 'Boss'}
                  </span>
                </div>
                <div className="hidden sm:block text-[11px] font-bold text-white/90 mt-1 leading-tight">
                  Thưởng diệt Boss
                </div>
              </button>
            </div>

            {(activeScorePowerUp || bonusToast) && (
              <div className="bg-[#DCFCE7] border border-[#22C55E] rounded-xl py-1.5 px-3 text-xs font-extrabold text-[#166534] text-center">
                {bonusToast || 'Đã kích hoạt: Nhân 1.5 điểm cho câu này!'}
              </div>
            )}

            {/* Question Card */}
            <div
              className={`rounded-3xl p-3.5 sm:p-5 space-y-2.5 sm:space-y-4 shadow-md ${
                activeQuestionForOptions.type === 'boss'
                  ? 'bg-gradient-to-b from-[#FFFBEB] to-white boss-fire-frame'
                  : 'bg-white border border-[#BBF7D0]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-extrabold">
                {activeQuestionForOptions.type === 'boss' ? (
                  <span className="inline-flex items-center gap-1 text-[#B45309]">
                    <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    BOSS · {activeQuestionForOptions.points} điểm
                  </span>
                ) : activeQuestionForOptions.type === 'multi' ? (
                  <span className="text-[#16A34A]">
                    CHỌN NHIỀU ĐÁP ÁN · {activeQuestionForOptions.points} điểm
                  </span>
                ) : (
                  <span className="text-[#166534]">
                    1 ĐÁP ÁN ĐÚNG · {activeQuestionForOptions.points} điểm
                  </span>
                )}
              </div>

              {showHintBox && (
                <div className="bg-[#FEF3C7] border border-[#F59E0B] rounded-2xl p-2.5 sm:p-3 text-xs text-[#78350F] flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <div>
                    <strong>Gợi ý:</strong>{' '}
                    {activeQuestionForOptions.hint ||
                      'Tập trung vào giá trị thực tế cho nhà vườn và sự phối hợp đồng bộ enfarm.'}
                  </div>
                </div>
              )}

              <h2 className="text-sm sm:text-lg font-extrabold text-[#142912] leading-snug">
                {activeQuestionForOptions.prompt}
              </h2>

              <div className="space-y-2 sm:space-y-2.5">
                {shuffledOptions.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isSelected = selectedOpts.includes(opt.id);
                  const isEliminated = eliminatedOptionIds.includes(opt.id);

                  const isRevealing = Boolean(revealState);
                  const wasPickedInReveal = revealState?.selectedIds.includes(opt.id);
                  const isTrueCorrect = activeQuestionForOptions.correctOptionIds.includes(opt.id);

                  const showCorrectPop = isRevealing && isTrueCorrect && (revealState?.isCorrect || wasPickedInReveal);
                  const showWrongCrack = isRevealing && wasPickedInReveal && !isTrueCorrect;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isEliminated || isRevealing || isSubmitting}
                      onClick={(e) => {
                        if (isEliminated || isRevealing || isSubmittingRef.current) return;
                        if (activeQuestionForOptions.type === 'multi') {
                          toggleMultiOption(opt.id);
                        } else {
                          submitAnswer([opt.id], false, e.currentTarget);
                        }
                      }}
                      className={`relative overflow-hidden w-full min-h-[46px] sm:min-h-[54px] p-2.5 sm:p-3.5 rounded-2xl border-2 text-left flex items-center gap-2.5 sm:gap-3 transition-[transform,opacity] duration-150 ${
                        showCorrectPop
                          ? 'bg-gradient-to-r from-[#16A34A] to-[#22C55E] border-[#15803D] text-white shadow-lg animate-correct-pop'
                          : showWrongCrack
                          ? 'animate-wrong-crack cursor-default'
                          : isRevealing && isTrueCorrect
                          ? 'bg-[#DCFCE7] border-[#22C55E] text-[#14532D]'
                          : isEliminated
                          ? 'bg-slate-100 border-slate-200 opacity-35 line-through cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#DCFCE7] border-[#16A34A] ring-2 ring-[#22C55E]/30 cursor-pointer'
                          : 'bg-[#F8FDF7] border-[#D1FAE5] hover:border-[#22C55E] hover:bg-white cursor-pointer active:scale-[0.99]'
                      }`}
                    >
                      {showWrongCrack && <CrackOverlaySvg />}

                      <span
                        className={`relative z-10 w-8 h-8 rounded-xl flex items-center justify-center font-mono text-sm font-extrabold shrink-0 ${
                          showCorrectPop
                            ? 'bg-white text-[#16A34A]'
                            : showWrongCrack
                            ? 'bg-gray-500 text-white'
                            : isSelected
                            ? 'bg-[#16A34A] text-white'
                            : 'bg-white border border-[#86EFAC] text-[#166534]'
                        }`}
                      >
                        {activeQuestionForOptions.type === 'multi' && isSelected && !isRevealing ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          letter
                        )}
                      </span>
                      <span className="relative z-10 text-sm font-bold leading-snug">
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeQuestionForOptions.type === 'multi' && !revealState && (
                <button
                  type="button"
                  disabled={selectedOpts.length === 0 || isSubmitting}
                  onClick={(e) => submitAnswer(selectedOpts, false, e.currentTarget)}
                  className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#166534] via-[#22C55E] to-[#10B981] text-white font-display font-extrabold text-base hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-md"
                >
                  Xác nhận ({selectedOpts.length} đáp án)
                </button>
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};
