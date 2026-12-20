import {
  Database,
  Unsubscribe,
  get,
  onValue,
  push,
  ref,
  runTransaction,
  set,
  update,
} from 'firebase/database';
import {
  getFirebaseDatabase,
  sanitizeRtdbKey,
  stripUndefined,
} from '../firebaseConfig';
import {
  AvatarId,
  CheatLogEntry,
  OutfitId,
  PlayerAnswerRecord,
  PlayerState,
  PowerUpType,
  QuestionItem,
  RegisteredDeviceRecord,
  RoomPhase,
  RoomState,
  SyncTransportMode,
} from '../types/game';
import { calculateQuestionScore, calculateStreakBonus } from '../utils/scoring';
import {
  fetchRoomFromSupabase,
  isExternalProviderReady,
  loadExternalSyncConfig,
  pushRoomToSupabase,
} from './externalSyncConfig';

type RoomListener = (room: RoomState) => void;
type ErrorListener = (err: { code: string; message: string }) => void;
type TransportListener = (mode: SyncTransportMode) => void;
type ConnectionListener = (connected: boolean) => void;

const LOCAL_ROOM_PREFIX = 'enfarm_local_room_v1_';

function saveLocalRoomSnapshot(room: RoomState) {
  try {
    localStorage.setItem(`${LOCAL_ROOM_PREFIX}${room.pin}`, JSON.stringify(room));
  } catch {
    // ignore
  }
}

function loadLocalRoomSnapshot(pin: string): RoomState | null {
  try {
    const raw = localStorage.getItem(`${LOCAL_ROOM_PREFIX}${pin}`);
    return raw ? (JSON.parse(raw) as RoomState) : null;
  } catch {
    return null;
  }
}

function toArray<T>(val: unknown): T[] {
  if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined) as T[];
  if (val && typeof val === 'object') {
    return Object.values(val as Record<string, T>).filter(
      (x) => x !== null && x !== undefined
    );
  }
  return [];
}

function normalizeFirebaseRoom(raw: Record<string, unknown>, fallbackPin: string): RoomState {
  const statusRaw = (raw.status as string | undefined) || (raw.phase as string | undefined) || 'waiting';
  const phase: RoomPhase =
    statusRaw === 'playing'
      ? 'playing'
      : statusRaw === 'finished'
      ? 'finished'
      : 'lobby';

  const questionsRaw = toArray<Record<string, unknown>>(raw.questions);
  const questions: QuestionItem[] = questionsRaw.map((q) => ({
    ...(q as unknown as QuestionItem),
    options: toArray(q.options),
    correctOptionIds: toArray<string>(q.correctOptionIds),
  }));

  const playersRaw = (raw.players as Record<string, Record<string, unknown>> | undefined) || {};
  const players: Record<string, PlayerState> = {};

  for (const [key, p] of Object.entries(playersRaw)) {
    const normalizedPlayer = normalizeFirebasePlayer(key, p, phase);
    if (normalizedPlayer) {
      players[key] = normalizedPlayer;
    }
  }

  const rawLogs = raw.antiCheatLogs ?? raw.cheatLogs;
  const cheatLogs = toArray<CheatLogEntry>(rawLogs).sort(
    (a, b) => (b.timestamp || 0) - (a.timestamp || 0)
  );

  const devices = (raw.devices as Record<string, RegisteredDeviceRecord> | undefined) || {};

  return {
    pin: String(raw.pin || fallbackPin),
    phase,
    status: statusRaw as 'waiting' | 'playing' | 'finished',
    createdAt: Number(raw.createdAt || Date.now()),
    startedAt: raw.startedAt ? Number(raw.startedAt) : undefined,
    endedAt: raw.endedAt ? Number(raw.endedAt) : undefined,
    questions,
    players,
    cheatLogs,
    devices,
  };
}

function normalizeFirebasePlayer(
  key: string,
  p: Record<string, unknown> | null | undefined,
  phase: RoomPhase
): PlayerState | null {
  if (!p || typeof p !== 'object') return null;
  const pStatusRaw = String(p.status || 'active');
  const mappedStatus: PlayerState['status'] =
    pStatusRaw === 'disqualified'
      ? 'disqualified'
      : pStatusRaw === 'finished'
      ? 'finished'
      : phase === 'lobby'
      ? 'waiting'
      : 'playing';

  const avatarId = (p.avatarId || p.avatar || 'sales') as AvatarId;
  const answers = toArray<PlayerAnswerRecord>(p.answers);
  const cheatWarnings = Number(p.cheatWarnings ?? p.violations ?? 0);
  const rawPowerUps = (p.powerUps as Record<string, number> | undefined) || {};

  return {
    id: String(p.id || key),
    name: String(p.name || 'Nhân sự enfarm'),
    avatarId,
    avatar: avatarId,
    outfitId: (p.outfitId as OutfitId) || 'enfarm_polo',
    deviceId: String(p.deviceId || ''),
    fpHash: String(p.fpHash || ''),
    score: Number(p.score || 0),
    totalTimeMs: Number(p.totalTimeMs || 0),
    currentMap: Number(p.currentMap ?? 0),
    currentQuestionIndex: Number(p.currentQuestionIndex ?? answers.length),
    status: mappedStatus,
    cheatWarnings,
    violations: Number(p.violations ?? cheatWarnings),
    disqualifyReason: p.disqualifyReason ? String(p.disqualifyReason) : undefined,
    joinedAt: Number(p.joinedAt || Date.now()),
    lastActiveAt: Number(p.lastActiveAt || Date.now()),
    answers,
    powerUps: {
      fifty_fifty: Number(rawPowerUps.fifty_fifty ?? 1),
      hint: Number(rawPowerUps.hint ?? 1),
      score_boost: Number(rawPowerUps.score_boost ?? 1),
      bonus_points: Number(rawPowerUps.bonus_points ?? 0),
    },
    bossesDefeated: Number(p.bossesDefeated || 0),
    streak: Number(p.streak || 0),
    maxStreak: Number(p.maxStreak || 0),
    isBot: Boolean(p.isBot),
  };
}

export class GameSyncClient {
  private ws: WebSocket | null = null;
  private bc: BroadcastChannel | null = null;
  private pollTimer: number | null = null;
  private firebaseUnsub: Unsubscribe | null = null;
  private playerStatusUnsub: Unsubscribe | null = null;
  private playerSelfUnsub: Unsubscribe | null = null;
  private connInfoUnsub: Unsubscribe | null = null;
  private onlineHandler: (() => void) | null = null;
  private offlineHandler: (() => void) | null = null;

  private roomListeners = new Set<RoomListener>();
  private errorListeners = new Set<ErrorListener>();
  private transportListeners = new Set<TransportListener>();
  private connectionListeners = new Set<ConnectionListener>();

  private currentPin: string | null = null;
  private localHostRoom: RoomState | null = null;
  private activeTransport: SyncTransportMode = 'websocket';
  private wsFailed = false;
  private pendingMessages: string[] = [];
  private cachedQuestionsByPin = new Map<string, QuestionItem[]>();
  private isConnected = true;

  constructor() {
    this.initBroadcastChannel();
    this.initBrowserConnectionListeners();
  }

  private initBrowserConnectionListeners() {
    if (typeof window === 'undefined') return;
    this.isConnected = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
    this.onlineHandler = () => this.emitConnection(true);
    this.offlineHandler = () => this.emitConnection(false);
    window.addEventListener('online', this.onlineHandler);
    window.addEventListener('offline', this.offlineHandler);
  }

  private emitConnection(connected: boolean) {
    if (this.isConnected === connected) return;
    this.isConnected = connected;
    this.connectionListeners.forEach((cb) => {
      try {
        cb(connected);
      } catch {
        // ignore listener errors
      }
    });
  }

  onConnectionChange(cb: ConnectionListener): () => void {
    this.connectionListeners.add(cb);
    cb(this.isConnected);
    return () => this.connectionListeners.delete(cb);
  }

  private attachFirebaseConnectionListener(db: Database) {
    if (this.connInfoUnsub) return;
    try {
      const connRef = ref(db, '.info/connected');
      this.connInfoUnsub = onValue(
        connRef,
        (snap) => {
          this.emitConnection(Boolean(snap.val()));
        },
        () => {
          // ignore permission errors on .info/connected
        }
      );
    } catch {
      // ignore
    }
  }

  private resolveFirebaseDb(): Database | null {
    const ext = loadExternalSyncConfig();
    return getFirebaseDatabase(
      ext.provider === 'firebase' ? ext.firebaseDatabaseUrl : undefined,
      ext.provider === 'firebase' ? ext.firebaseApiKey : undefined
    );
  }

  private setTransport(mode: SyncTransportMode) {
    if (this.activeTransport !== mode) {
      this.activeTransport = mode;
      this.transportListeners.forEach((cb) => cb(mode));
    }
  }

  getTransport(): SyncTransportMode {
    return this.activeTransport;
  }

  onRoomState(cb: RoomListener): () => void {
    this.roomListeners.add(cb);
    return () => this.roomListeners.delete(cb);
  }

  onError(cb: ErrorListener): () => void {
    this.errorListeners.add(cb);
    return () => this.errorListeners.delete(cb);
  }

  onTransportChange(cb: TransportListener): () => void {
    this.transportListeners.add(cb);
    cb(this.activeTransport);
    return () => this.transportListeners.delete(cb);
  }

  private emitRoom(room: RoomState) {
    if (room.questions && room.questions.length > 0) {
      this.cachedQuestionsByPin.set(room.pin, room.questions);
    }
    saveLocalRoomSnapshot(room);
    this.roomListeners.forEach((cb) => cb(room));
  }

  private emitError(code: string, message: string) {
    this.errorListeners.forEach((cb) => cb({ code, message }));
  }

  private clearFirebaseListeners() {
    if (this.firebaseUnsub) {
      this.firebaseUnsub();
      this.firebaseUnsub = null;
    }
    if (this.playerStatusUnsub) {
      this.playerStatusUnsub();
      this.playerStatusUnsub = null;
    }
    if (this.playerSelfUnsub) {
      this.playerSelfUnsub();
      this.playerSelfUnsub = null;
    }
  }

  // Used EXCLUSIVELY by Host screen
  private attachFirebaseRoomListener(db: Database, pin: string) {
    this.clearFirebaseListeners();
    this.attachFirebaseConnectionListener(db);
    const roomRef = ref(db, `rooms/${pin}`);
    this.firebaseUnsub = onValue(
      roomRef,
      (snapshot) => {
        if (!snapshot.exists()) return;
        const raw = (snapshot.val() || {}) as Record<string, unknown>;
        const normalized = normalizeFirebaseRoom(raw, pin);
        this.emitRoom(normalized);
      },
      (err) => {
        this.emitError('FIREBASE_SYNC_ERROR', err.message || 'Lỗi kết nối Firebase Realtime Database.');
      }
    );
  }

  // Used by PLAYER screens: strict Listener Isolation (NEVER subscribes to entire players list!)
  private attachPlayerIsolatedListeners(
    db: Database,
    pin: string,
    safePid: string,
    initialStatusRaw: string,
    initialQuestions: QuestionItem[],
    initialSelfData?: Record<string, unknown> | null
  ) {
    this.clearFirebaseListeners();
    this.attachFirebaseConnectionListener(db);

    let currentStatusRaw = initialStatusRaw || 'waiting';
    let currentQuestions: QuestionItem[] = initialQuestions;
    if (currentQuestions.length > 0) {
      this.cachedQuestionsByPin.set(pin, currentQuestions);
    }
    let currentSelfRaw: Record<string, unknown> | null = initialSelfData || null;
    let hasSeenSelf = Boolean(initialSelfData);

    const resolvePhase = (rawStatus: string): RoomPhase =>
      rawStatus === 'playing'
        ? 'playing'
        : rawStatus === 'finished'
        ? 'finished'
        : 'lobby';

    const pushIsolatedRoom = () => {
      const phase = resolvePhase(currentStatusRaw);
      const players: Record<string, PlayerState> = {};
      if (currentSelfRaw) {
        const normalizedSelf = normalizeFirebasePlayer(safePid, currentSelfRaw, phase);
        if (normalizedSelf) {
          players[safePid] = normalizedSelf;
        }
      }
      this.emitRoom({
        pin,
        phase,
        status: (currentStatusRaw as 'waiting' | 'playing' | 'finished') || 'waiting',
        createdAt: Date.now(),
        questions: currentQuestions,
        players,
        cheatLogs: [],
      });
    };

    // Emit initial snapshot immediately so UI transitions cleanly with 0 wait
    pushIsolatedRoom();

    // 1. Listen ONLY to rooms/{pin}/status
    const statusRef = ref(db, `rooms/${pin}/status`);
    this.playerStatusUnsub = onValue(
      statusRef,
      async (snapshot) => {
        const nextStatus = snapshot.exists() ? String(snapshot.val() || 'waiting') : currentStatusRaw;
        const transitionedToPlaying = currentStatusRaw !== 'playing' && nextStatus === 'playing';
        const transitionedToLobby = currentStatusRaw !== 'waiting' && nextStatus === 'waiting';
        currentStatusRaw = nextStatus;

        // Fetch questions ONCE via get() when transitioning into playing (to get Host's latest edits)
        if (transitionedToPlaying || transitionedToLobby) {
          try {
            const qSnap = await get(ref(db, `rooms/${pin}/questions`));
            const rawQ = toArray<Record<string, unknown>>(qSnap.val() || []);
            if (rawQ.length > 0) {
              currentQuestions = rawQ.map((q) => ({
                ...(q as unknown as QuestionItem),
                options: toArray(q.options),
                correctOptionIds: toArray<string>(q.correctOptionIds),
              }));
              this.cachedQuestionsByPin.set(pin, currentQuestions);
            }
          } catch {
            // Keep previously loaded questions if transient failure
          }
        }
        pushIsolatedRoom();
      },
      () => {
        this.emitConnection(false);
      }
    );

    // 2. Listen ONLY to rooms/{pin}/players/{safePid}
    const selfRef = ref(db, `rooms/${pin}/players/${safePid}`);
    this.playerSelfUnsub = onValue(
      selfRef,
      (snapshot) => {
        if (snapshot.exists()) {
          hasSeenSelf = true;
          currentSelfRaw = (snapshot.val() || {}) as Record<string, unknown>;
          pushIsolatedRoom();
        } else if (hasSeenSelf) {
          // Player was kicked from lobby or room reset
          currentSelfRaw = null;
          pushIsolatedRoom();
        }
      },
      () => {
        this.emitConnection(false);
      }
    );
  }

  // One-shot leaderboard fetch (ONLY called after player finishes or game ends)
  async fetchLeaderboard(pin: string): Promise<PlayerState[]> {
    const db = this.resolveFirebaseDb();
    if (!db) return [];
    try {
      const snap = await get(ref(db, `rooms/${pin}/players`));
      if (!snap.exists()) return [];
      const rawPlayers = (snap.val() || {}) as Record<string, Record<string, unknown>>;
      const list: PlayerState[] = [];
      for (const [key, p] of Object.entries(rawPlayers)) {
        const normalized = normalizeFirebasePlayer(key, p, 'finished');
        if (normalized) list.push(normalized);
      }
      return list;
    } catch {
      return [];
    }
  }

  detachRoomListener() {
    this.clearFirebaseListeners();
    this.currentPin = null;
  }

  private initBroadcastChannel() {
    if (typeof BroadcastChannel === 'undefined') return;
    this.bc = new BroadcastChannel('enfarm_realtime_sync_v1');
    this.bc.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'room:state' && msg.room) {
        const room = msg.room as RoomState;
        if (!this.currentPin || room.pin === this.currentPin) {
          if (this.localHostRoom && this.localHostRoom.pin === room.pin) {
            return;
          }
          this.emitRoom(room);
        }
        return;
      }

      if (this.localHostRoom && msg.pin === this.localHostRoom.pin) {
        this.handleLocalBroadcastAction(msg);
      }

      if (msg.type === 'player:join_error' && msg.pin === this.currentPin) {
        this.emitError(msg.code, msg.message);
      }
    };
  }

  private broadcastLocalState(room: RoomState) {
    saveLocalRoomSnapshot(room);
    this.emitRoom({ ...room });
    this.bc?.postMessage({ type: 'room:state', room });

    const ext = loadExternalSyncConfig();
    if (isExternalProviderReady(ext) && ext.provider === 'supabase') {
      pushRoomToSupabase(ext, room.pin, room).catch(() => {});
    }
  }

  private handleLocalBroadcastAction(msg: Record<string, unknown>) {
    const room = this.localHostRoom;
    if (!room) return;
    const type = msg.type as string;

    if (type === 'local:player_join') {
      const playerId = String(msg.playerId || '');
      const name = String(msg.name || '').trim().slice(0, 32);
      const avatarId = (msg.avatarId as AvatarId) || 'sales';
      const outfitId = (msg.outfitId as OutfitId) || 'enfarm_polo';
      const deviceId = String(msg.deviceId || '');
      const fpHash = String(msg.fpHash || '');

      const existing = room.players[playerId];
      if (existing) {
        if (existing.status !== 'disqualified') {
          existing.name = name || existing.name;
          existing.outfitId = outfitId;
          existing.avatarId = avatarId;
          existing.avatar = avatarId;
        }
        this.broadcastLocalState(room);
        return;
      }

      const dupName = Object.values(room.players).find(
        (p) =>
          p.id !== playerId &&
          p.status !== 'disqualified' &&
          p.name.trim().toLowerCase() === name.trim().toLowerCase()
      );
      if (dupName) {
        this.bc?.postMessage({
          type: 'player:join_error',
          pin: room.pin,
          code: 'DUPLICATE_NAME',
          message: `Tên "${name}" đã có người dùng trong phòng. Vui lòng thêm tên bộ phận (VD: ${name} - Sales).`,
        });
        return;
      }

      room.players[playerId] = {
        id: playerId,
        name,
        avatarId,
        avatar: avatarId,
        outfitId,
        deviceId,
        fpHash,
        score: 0,
        totalTimeMs: 0,
        currentMap: 0,
        currentQuestionIndex: 0,
        status: room.phase === 'playing' ? 'playing' : 'waiting',
        cheatWarnings: 0,
        violations: 0,
        joinedAt: Date.now(),
        lastActiveAt: Date.now(),
        answers: [],
        powerUps: { fifty_fifty: 1, hint: 1, score_boost: 1, bonus_points: 0 },
        bossesDefeated: 0,
        streak: 0,
        maxStreak: 0,
      };
      this.broadcastLocalState(room);
      return;
    }

    if (type === 'local:player_leave_lobby') {
      const playerId = String(msg.playerId || '');
      if (room.phase === 'lobby' && room.players[playerId]) {
        delete room.players[playerId];
        this.broadcastLocalState(room);
      }
      return;
    }

    if (type === 'local:change_outfit') {
      const playerId = String(msg.playerId || '');
      const outfitId = msg.outfitId as OutfitId;
      const player = room.players[playerId];
      if (!player || !outfitId) return;
      player.outfitId = outfitId;
      this.broadcastLocalState(room);
      return;
    }

    if (type === 'local:use_powerup') {
      const playerId = String(msg.playerId || '');
      const powerUp = msg.powerUp as PowerUpType;
      const player = room.players[playerId];
      if (!player || player.status !== 'playing') return;
      if (player.powerUps && player.powerUps[powerUp] > 0) {
        player.powerUps[powerUp] -= 1;
        if (powerUp === 'bonus_points') {
          player.score += 100;
        }
        this.broadcastLocalState(room);
      }
      return;
    }

    if (type === 'local:submit_answer') {
      const playerId = String(msg.playerId || '');
      const questionId = String(msg.questionId || '');
      const selectedOptionIds = Array.isArray(msg.selectedOptionIds)
        ? msg.selectedOptionIds.map(String)
        : [];
      const timeTakenMs = Math.max(50, Math.round(Number(msg.timeTakenMs) || 0));
      const cheated = Boolean(msg.cheated);
      const usedPowerUp = msg.usedPowerUp as PowerUpType | undefined;

      const player = room.players[playerId];
      if (!player || player.status === 'disqualified' || room.phase !== 'playing') return;
      if (player.answers.some((a) => a.questionId === questionId)) return;

      const question = room.questions.find((q) => q.id === questionId);
      if (!question) return;

      const base = cheated
        ? { pointsEarned: 0, isCorrect: false }
        : calculateQuestionScore(question, selectedOptionIds);

      let finalPoints = base.pointsEarned;
      if (!cheated && finalPoints > 0 && usedPowerUp === 'score_boost') {
        finalPoints = Math.round(finalPoints * 1.5);
      }

      const prevStreak = player.streak ?? 0;
      const nextStreak = !cheated && base.isCorrect ? prevStreak + 1 : 0;
      const streakBonus = !cheated && base.isCorrect ? calculateStreakBonus(nextStreak) : 0;
      finalPoints += streakBonus;

      player.streak = nextStreak;
      player.maxStreak = Math.max(player.maxStreak ?? 0, nextStreak);

      const bossDefeated = question.type === 'boss' && base.isCorrect && !cheated;
      let bossRandomReward: 'fifty_fifty' | 'hint' | 'score_boost' | undefined;
      if (bossDefeated) {
        player.bossesDefeated += 1;
        player.powerUps.bonus_points += 1;
        const pool: Array<'fifty_fifty' | 'hint' | 'score_boost'> = [
          'fifty_fifty',
          'hint',
          'score_boost',
        ];
        bossRandomReward = pool[Math.floor(Math.random() * pool.length)];
        player.powerUps[bossRandomReward] += 1;
      }

      player.answers.push({
        questionId,
        selectedOptionIds,
        pointsEarned: finalPoints,
        maxPoints: question.points,
        timeTakenMs,
        isCorrect: base.isCorrect,
        cheated,
        usedPowerUp,
        bossDefeated,
        bossRandomReward,
        streakAfter: nextStreak,
        streakBonus,
      });
      player.score += finalPoints;
      player.totalTimeMs += timeTakenMs;
      player.currentQuestionIndex = Math.min(room.questions.length, player.answers.length);
      player.currentMap = Math.min(
        5,
        Math.floor(
          player.currentQuestionIndex / Math.max(1, Math.ceil(room.questions.length / 6))
        )
      );
      player.lastActiveAt = Date.now();
      if (player.currentQuestionIndex >= room.questions.length && player.status === 'playing') {
        player.status = 'finished';
      }
      this.broadcastLocalState(room);
      return;
    }

    if (type === 'local:cheat_event') {
      const playerId = String(msg.playerId || '');
      const questionId = String(msg.questionId || '');
      const durationMs = Math.round(Number(msg.durationMs) || 10000);

      const player = room.players[playerId];
      if (!player || player.status === 'disqualified') return;

      player.cheatWarnings += 1;
      player.violations = (player.violations ?? 0) + 1;
      player.streak = 0;
      if (questionId && !player.answers.some((a) => a.questionId === questionId)) {
        const question = room.questions.find((q) => q.id === questionId);
        if (question) {
          const penaltyMs = Math.min(question.timeLimitSec * 1000, Math.max(1000, durationMs));
          player.answers.push({
            questionId,
            selectedOptionIds: [],
            pointsEarned: 0,
            maxPoints: question.points,
            timeTakenMs: penaltyMs,
            isCorrect: false,
            cheated: true,
            streakAfter: 0,
            streakBonus: 0,
          });
          player.totalTimeMs += penaltyMs;
          player.currentQuestionIndex = Math.min(room.questions.length, player.answers.length);
          player.currentMap = Math.min(
            5,
            Math.floor(
              player.currentQuestionIndex / Math.max(1, Math.ceil(room.questions.length / 6))
            )
          );
        }
      }

      const isDisq = player.cheatWarnings > 2;
      if (isDisq) {
        player.status = 'disqualified';
        player.disqualifyReason = `Rời màn hình quá 10 giây nhiều hơn 2 lần (lần thứ ${player.cheatWarnings}).`;
      } else if (player.currentQuestionIndex >= room.questions.length) {
        player.status = 'finished';
      }

      room.cheatLogs = [
        {
          id: `cheat-${Date.now()}`,
          playerId: player.id,
          playerName: player.name,
          avatarId: player.avatarId,
          outfitId: player.outfitId,
          deviceId: player.deviceId,
          reason: isDisq ? 'TAB_SWITCH_LIMIT' : 'TAB_SWITCH_WARNING',
          message: isDisq
            ? `LOẠI KHỎI CUỘC CHƠI: Rời màn hình ${(durationMs / 1000).toFixed(1)}s (lần ${player.cheatWarnings}/2).`
            : `Cảnh báo ${player.cheatWarnings}/2: Rời màn hình ${(durationMs / 1000).toFixed(1)}s (> 10s) → 0 điểm câu này.`,
          timestamp: Date.now(),
          severity: isDisq ? 'critical' : 'warning',
        },
        ...room.cheatLogs,
      ];
      this.broadcastLocalState(room);
    }
  }

  connect(): Promise<boolean> {
    const db = this.resolveFirebaseDb();
    if (db) {
      this.setTransport('firebase');
      return Promise.resolve(true);
    }

    const ext = loadExternalSyncConfig();
    if (isExternalProviderReady(ext) && ext.provider === 'supabase') {
      this.setTransport('supabase');
      this.startExternalPolling();
      return Promise.resolve(true);
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return Promise.resolve(true);
    }

    if (this.wsFailed) {
      this.setTransport('broadcast');
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const url = `${protocol}//${window.location.host}/ws`;
        const ws = new WebSocket(url);
        this.ws = ws;

        const timeout = window.setTimeout(() => {
          if (ws.readyState !== WebSocket.OPEN) {
            this.wsFailed = true;
            this.setTransport('broadcast');
            resolve(false);
          }
        }, 2000);

        ws.onopen = () => {
          window.clearTimeout(timeout);
          this.wsFailed = false;
          this.setTransport('websocket');
          while (this.pendingMessages.length > 0) {
            const msg = this.pendingMessages.shift();
            if (msg) ws.send(msg);
          }
          resolve(true);
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'room:state' || data.type === 'player:joined') {
              if (data.room) {
                this.emitRoom(data.room as RoomState);
              }
            } else if (data.type === 'player:join_error' || data.type === 'error') {
              this.emitError(data.code || 'ERROR', data.message || 'Đã xảy ra lỗi.');
            }
          } catch {
            // ignore
          }
        };

        ws.onerror = () => {
          window.clearTimeout(timeout);
          this.wsFailed = true;
          this.setTransport('broadcast');
          resolve(false);
        };

        ws.onclose = () => {
          this.ws = null;
        };
      } catch {
        this.wsFailed = true;
        this.setTransport('broadcast');
        resolve(false);
      }
    });
  }

  private startExternalPolling() {
    if (this.pollTimer) {
      window.clearInterval(this.pollTimer);
    }
    this.pollTimer = window.setInterval(async () => {
      if (!this.currentPin || this.localHostRoom) return;
      const ext = loadExternalSyncConfig();
      if (!isExternalProviderReady(ext) || ext.provider !== 'supabase') return;
      try {
        const remote = await fetchRoomFromSupabase(ext, this.currentPin);
        if (remote && typeof remote === 'object') {
          this.emitRoom(remote as RoomState);
        }
      } catch {
        // ignore transient errors
      }
    }, 1500);
  }

  private sendWs(payload: unknown): boolean {
    const raw = JSON.stringify(payload);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(raw);
      return true;
    }
    if (!this.wsFailed) {
      this.pendingMessages.push(raw);
      return true;
    }
    return false;
  }

  async createHostRoom(questions: QuestionItem[], preferredPin?: string): Promise<void> {
    const pin = preferredPin || String(Math.floor(100000 + Math.random() * 900000));
    this.currentPin = pin;

    const db = this.resolveFirebaseDb();
    if (db) {
      this.setTransport('firebase');
      const initialPayload = stripUndefined({
        pin,
        status: 'waiting',
        phase: 'lobby',
        createdAt: Date.now(),
        questions,
      });
      await set(ref(db, `rooms/${pin}`), initialPayload);
      this.attachFirebaseRoomListener(db, pin);
      return;
    }

    const connected = await this.connect();
    if (connected && this.activeTransport === 'websocket') {
      this.sendWs({ type: 'host:create', preferredPin: pin, questions });
      return;
    }

    const room: RoomState = {
      pin,
      phase: 'lobby',
      status: 'waiting',
      createdAt: Date.now(),
      questions,
      players: {},
      cheatLogs: [],
    };
    this.localHostRoom = room;
    this.broadcastLocalState(room);
  }

  async updateQuestions(pin: string, questions: QuestionItem[]): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      await update(ref(db, `rooms/${pin}`), {
        questions: stripUndefined(questions),
      });
      return;
    }

    if (this.localHostRoom && this.localHostRoom.pin === pin) {
      this.localHostRoom.questions = questions;
      this.broadcastLocalState(this.localHostRoom);
      return;
    }
    this.sendWs({ type: 'host:update_questions', pin, questions });
  }

  async startGame(pin: string): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      await update(ref(db, `rooms/${pin}`), {
        status: 'playing',
        phase: 'playing',
        startedAt: Date.now(),
      });
      return;
    }

    if (this.localHostRoom && this.localHostRoom.pin === pin) {
      this.localHostRoom.phase = 'playing';
      this.localHostRoom.status = 'playing';
      this.localHostRoom.startedAt = Date.now();
      for (const p of Object.values(this.localHostRoom.players)) {
        if (p.status === 'waiting') p.status = 'playing';
      }
      this.broadcastLocalState(this.localHostRoom);
      return;
    }
    this.sendWs({ type: 'host:start_game', pin });
  }

  async endGame(pin: string): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      await update(ref(db, `rooms/${pin}`), {
        status: 'finished',
        phase: 'finished',
        endedAt: Date.now(),
      });
      return;
    }

    if (this.localHostRoom && this.localHostRoom.pin === pin) {
      this.localHostRoom.phase = 'finished';
      this.localHostRoom.status = 'finished';
      this.localHostRoom.endedAt = Date.now();
      for (const p of Object.values(this.localHostRoom.players)) {
        if (p.status === 'playing' || p.status === 'waiting') p.status = 'finished';
      }
      this.broadcastLocalState(this.localHostRoom);
      return;
    }
    this.sendWs({ type: 'host:end_game', pin });
  }

  async resetRoom(pin: string): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      const snap = await get(ref(db, `rooms/${pin}/questions`));
      const currentQuestions = snap.exists() ? snap.val() : [];
      await set(
        ref(db, `rooms/${pin}`),
        stripUndefined({
          pin,
          status: 'waiting',
          phase: 'lobby',
          createdAt: Date.now(),
          questions: currentQuestions,
        })
      );
      return;
    }

    if (this.localHostRoom && this.localHostRoom.pin === pin) {
      this.localHostRoom.phase = 'lobby';
      this.localHostRoom.status = 'waiting';
      this.localHostRoom.startedAt = undefined;
      this.localHostRoom.endedAt = undefined;
      this.localHostRoom.players = {};
      this.localHostRoom.cheatLogs = [];
      this.broadcastLocalState(this.localHostRoom);
      return;
    }
    this.sendWs({ type: 'host:reset_room', pin });
  }

  async kickPlayer(pin: string, playerId: string): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      const safePid = sanitizeRtdbKey(playerId);
      const roomRef = ref(db, `rooms/${pin}`);
      const snap = await get(roomRef);
      if (!snap.exists()) return;
      const roomData = snap.val() as Record<string, unknown>;
      const isLobby =
        roomData.phase === 'lobby' ||
        roomData.status === 'waiting' ||
        (!roomData.phase && !roomData.status);

      if (isLobby) {
        const updates: Record<string, null> = {
          [`players/${safePid}`]: null,
        };
        const playerRecord = (roomData.players as Record<string, Record<string, unknown>> | undefined)?.[
          safePid
        ];
        if (playerRecord?.deviceId) {
          updates[`devices/${sanitizeRtdbKey(String(playerRecord.deviceId))}`] = null;
        }
        const devicesMap =
          (roomData.devices as Record<string, Record<string, unknown>> | undefined) || {};
        for (const [devKey, devVal] of Object.entries(devicesMap)) {
          if (
            devVal &&
            (devVal.playerId === safePid || devVal.playerId === playerId)
          ) {
            updates[`devices/${devKey}`] = null;
          }
        }
        await update(roomRef, updates);
      } else {
        await update(ref(db, `rooms/${pin}/players/${safePid}`), {
          status: 'disqualified',
          disqualifyReason: 'Host đã loại khỏi phòng thi.',
        });
      }
      return;
    }

    if (this.localHostRoom && this.localHostRoom.pin === pin) {
      const p = this.localHostRoom.players[playerId];
      if (p) {
        if (this.localHostRoom.phase === 'lobby') {
          delete this.localHostRoom.players[playerId];
        } else {
          p.status = 'disqualified';
          p.disqualifyReason = 'Host đã loại khỏi phòng thi.';
        }
        this.broadcastLocalState(this.localHostRoom);
      }
      return;
    }
    this.sendWs({ type: 'host:kick_player', pin, playerId });
  }

  async leaveLobby(params: {
    pin: string;
    playerId: string;
    deviceId?: string;
  }): Promise<void> {
    this.clearFirebaseListeners();
    if (this.currentPin === params.pin) {
      this.currentPin = null;
    }

    const db = this.resolveFirebaseDb();
    if (db) {
      try {
        const safePid = sanitizeRtdbKey(params.playerId);
        const roomRef = ref(db, `rooms/${params.pin}`);
        const snap = await get(roomRef);
        if (!snap.exists()) return;
        const roomData = (snap.val() || {}) as Record<string, unknown>;
        const isLobby =
          roomData.phase === 'lobby' ||
          roomData.status === 'waiting' ||
          (!roomData.phase && !roomData.status);
        if (!isLobby) return;

        const updates: Record<string, null> = {
          [`players/${safePid}`]: null,
        };
        if (params.deviceId) {
          updates[`devices/${sanitizeRtdbKey(params.deviceId)}`] = null;
        }
        const devicesMap =
          (roomData.devices as Record<string, Record<string, unknown>> | undefined) || {};
        for (const [devKey, devVal] of Object.entries(devicesMap)) {
          if (
            devVal &&
            (devVal.playerId === safePid || devVal.playerId === params.playerId)
          ) {
            updates[`devices/${devKey}`] = null;
          }
        }
        await update(roomRef, updates);
      } catch {
        // ignore network errors during lobby exit
      }
      return;
    }

    if (!this.wsFailed && this.ws?.readyState === WebSocket.OPEN) {
      this.sendWs({ type: 'player:leave_lobby', pin: params.pin, playerId: params.playerId });
      return;
    }
    this.bc?.postMessage({
      type: 'local:player_leave_lobby',
      pin: params.pin,
      playerId: params.playerId,
    });
  }

  async joinAsPlayer(params: {
    pin: string;
    playerId: string;
    name: string;
    avatarId: AvatarId;
    outfitId: OutfitId;
    deviceId: string;
    fpHash: string;
  }): Promise<void> {
    this.currentPin = params.pin;

    const db = this.resolveFirebaseDb();
    if (db) {
      this.setTransport('firebase');
      this.attachFirebaseConnectionListener(db);
      try {
        const safePid = sanitizeRtdbKey(params.playerId);
        const safeDeviceId = sanitizeRtdbKey(params.deviceId || 'unknown');

        // Load room metadata & questions ONCE via get() (isolated from other players updates)
        const [statusSnap, questionsSnap, selfSnap] = await Promise.all([
          get(ref(db, `rooms/${params.pin}/status`)),
          get(ref(db, `rooms/${params.pin}/questions`)),
          get(ref(db, `rooms/${params.pin}/players/${safePid}`)),
        ]);

        if (!statusSnap.exists() && !questionsSnap.exists()) {
          this.emitError('ROOM_NOT_FOUND', 'Mã PIN không đúng hoặc phòng chưa được mở.');
          return;
        }

        const statusRaw = String(statusSnap.val() || 'waiting');
        const rawQuestions = toArray<Record<string, unknown>>(questionsSnap.val() || []);
        const questions: QuestionItem[] = rawQuestions.map((q) => ({
          ...(q as unknown as QuestionItem),
          options: toArray(q.options),
          correctOptionIds: toArray<string>(q.correctOptionIds),
        }));

        // CASE 1: Same playerId reconnecting (e.g. F5 reload or network drop recovery)
        if (selfSnap.exists()) {
          const existingSelf = (selfSnap.val() || {}) as Record<string, unknown>;
          if (existingSelf.status !== 'disqualified') {
            try {
              await update(ref(db, `rooms/${params.pin}/players/${safePid}`), {
                name: params.name || existingSelf.name,
                outfitId: params.outfitId || existingSelf.outfitId,
                avatarId: params.avatarId || existingSelf.avatarId,
                avatar: params.avatarId || existingSelf.avatarId,
                lastActiveAt: Date.now(),
              });
            } catch {
              // Offline queue will sync later
            }
          }
          this.attachPlayerIsolatedListeners(
            db,
            params.pin,
            safePid,
            statusRaw,
            questions,
            existingSelf
          );
          return;
        }

        if (statusRaw === 'finished') {
          this.emitError('GAME_FINISHED', 'Trận đấu đã kết thúc.');
          return;
        }

        // Check device lock: 1 device = 1 account (NEVER penalizes same deviceId + same playerId reconnect!)
        const deviceSnap = await get(ref(db, `rooms/${params.pin}/devices/${safeDeviceId}`));
        if (deviceSnap.exists()) {
          const devRec = (deviceSnap.val() || {}) as Record<string, unknown>;
          const ownerPid = String(devRec.playerId || '');
          if (ownerPid && ownerPid !== safePid) {
            const ownerSnap = await get(ref(db, `rooms/${params.pin}/players/${ownerPid}`));
            const ownerData = ownerSnap.exists()
              ? ((ownerSnap.val() || {}) as Record<string, unknown>)
              : null;

            // Only flag if the original account on THIS SAME browser/device is still active
            if (ownerData && ownerData.status !== 'disqualified') {
              const dupLog: CheatLogEntry = stripUndefined({
                id: `dev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                playerId: safePid,
                playerName: params.name,
                avatarId: params.avatarId,
                outfitId: params.outfitId,
                deviceId: params.deviceId,
                reason: 'DEVICE_DUPLICATE',
                message: `Chặn tài khoản thứ 2 trên cùng thiết bị với "${String(ownerData.name || ownerPid)}".`,
                timestamp: Date.now(),
                severity: 'critical',
              });
              try {
                await push(ref(db, `rooms/${params.pin}/antiCheatLogs`), dupLog);
              } catch {
                // ignore log push failure
              }
              this.emitError(
                'DEVICE_DUPLICATE',
                `Thiết bị này đã đăng nhập bằng tài khoản "${String(ownerData.name || ownerPid)}". Mỗi thiết bị chỉ dùng 1 tài khoản trong phòng thi.`
              );
              return;
            }
          }
        }

        // Duplicate name check (case-insensitive) via one-shot get
        const allPlayersSnap = await get(ref(db, `rooms/${params.pin}/players`));
        const existingPlayers = (allPlayersSnap.val() || {}) as Record<string, Record<string, unknown>>;
        const duplicateNamePlayer = Object.entries(existingPlayers).find(([eid, ep]) => {
          if (eid === safePid || !ep || ep.status === 'disqualified') return false;
          return (
            String(ep.name || '').trim().toLowerCase() === params.name.trim().toLowerCase()
          );
        });
        if (duplicateNamePlayer) {
          this.emitError(
            'DUPLICATE_NAME',
            `Tên "${params.name}" đã có người dùng trong phòng. Vui lòng thêm tên bộ phận (VD: ${params.name} - Sales).`
          );
          return;
        }

        const newPlayerPayload = stripUndefined({
          id: safePid,
          name: params.name,
          avatarId: params.avatarId,
          avatar: params.avatarId,
          outfitId: params.outfitId,
          deviceId: params.deviceId,
          fpHash: params.fpHash,
          score: 0,
          totalTimeMs: 0,
          currentMap: 0,
          currentQuestionIndex: 0,
          status: statusRaw === 'playing' ? 'playing' : 'active',
          cheatWarnings: 0,
          violations: 0,
          joinedAt: Date.now(),
          lastActiveAt: Date.now(),
          answers: [],
          powerUps: { fifty_fifty: 1, hint: 1, score_boost: 1, bonus_points: 0 },
          bossesDefeated: 0,
          streak: 0,
          maxStreak: 0,
        });

        // Partial atomic multi-path update registers player & device lock together
        await update(ref(db, `rooms/${params.pin}`), {
          [`players/${safePid}`]: newPlayerPayload,
          [`devices/${safeDeviceId}`]: {
            playerId: safePid,
            name: params.name,
            fpHash: params.fpHash,
            registeredAt: Date.now(),
          },
        });

        this.attachPlayerIsolatedListeners(
          db,
          params.pin,
          safePid,
          statusRaw,
          questions,
          newPlayerPayload as unknown as Record<string, unknown>
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Không thể kết nối phòng chơi.';
        this.emitError('JOIN_ERROR', `Lỗi kết nối: ${msg}. Vui lòng thử lại.`);
      }
      return;
    }

    const connected = await this.connect();
    if (connected && this.activeTransport === 'websocket') {
      this.sendWs({ type: 'player:join', ...params });
      return;
    }

    const snapshot = loadLocalRoomSnapshot(params.pin);
    if (snapshot) {
      this.emitRoom(snapshot);
    }
    this.bc?.postMessage({ type: 'local:player_join', ...params });
  }

  async changeOutfit(params: {
    pin: string;
    playerId: string;
    outfitId: OutfitId;
  }): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      const safePid = sanitizeRtdbKey(params.playerId);
      await update(ref(db, `rooms/${params.pin}/players/${safePid}`), {
        outfitId: params.outfitId,
      });
      return;
    }

    if (!this.wsFailed && this.ws?.readyState === WebSocket.OPEN) {
      this.sendWs({ type: 'player:change_outfit', ...params });
      return;
    }
    this.bc?.postMessage({ type: 'local:change_outfit', ...params });
  }

  async usePowerUp(params: {
    pin: string;
    playerId: string;
    powerUp: PowerUpType;
  }): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      const safePid = sanitizeRtdbKey(params.playerId);
      const playerRef = ref(db, `rooms/${params.pin}/players/${safePid}`);
      await runTransaction(playerRef, (current) => {
        if (!current || current.status === 'disqualified') return current;
        const powerUps = current.powerUps || {
          fifty_fifty: 0,
          hint: 0,
          score_boost: 0,
          bonus_points: 0,
        };
        const count = Number(powerUps[params.powerUp] || 0);
        if (count <= 0) return current;
        powerUps[params.powerUp] = count - 1;
        current.powerUps = powerUps;
        if (params.powerUp === 'bonus_points') {
          current.score = Number(current.score || 0) + 100;
        }
        current.lastActiveAt = Date.now();
        return current;
      });
      return;
    }

    if (!this.wsFailed && this.ws?.readyState === WebSocket.OPEN) {
      this.sendWs({ type: 'player:use_powerup', ...params });
      return;
    }
    this.bc?.postMessage({ type: 'local:use_powerup', ...params });
  }

  private async resolveQuestionsForPin(
    db: Database,
    pin: string,
    providedQuestion?: QuestionItem,
    providedTotalQuestions?: number
  ): Promise<{ questions: QuestionItem[]; totalQuestions: number }> {
    const cached = this.cachedQuestionsByPin.get(pin);
    if (cached && cached.length > 0) {
      return {
        questions: cached,
        totalQuestions: providedTotalQuestions ?? cached.length,
      };
    }
    try {
      const questionsSnap = await get(ref(db, `rooms/${pin}/questions`));
      const fetched = toArray<QuestionItem>(questionsSnap.val());
      if (fetched.length > 0) {
        this.cachedQuestionsByPin.set(pin, fetched);
        return {
          questions: fetched,
          totalQuestions: providedTotalQuestions ?? fetched.length,
        };
      }
    } catch {
      // Fallback to provided question below
    }
    return {
      questions: providedQuestion ? [providedQuestion] : [],
      totalQuestions: providedTotalQuestions ?? 24,
    };
  }

  async submitAnswer(params: {
    pin: string;
    playerId: string;
    questionId: string;
    selectedOptionIds: string[];
    timeTakenMs: number;
    cheated?: boolean;
    usedPowerUp?: PowerUpType;
    question?: QuestionItem;
    questionIndex?: number;
    totalQuestions?: number;
  }): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      const { questions, totalQuestions } = await this.resolveQuestionsForPin(
        db,
        params.pin,
        params.question,
        params.totalQuestions
      );
      const foundIdx = questions.findIndex((q) => q.id === params.questionId);
      const question =
        params.question || (foundIdx >= 0 ? questions[foundIdx] : undefined);
      if (!question) return;

      const qIdx =
        typeof params.questionIndex === 'number'
          ? params.questionIndex
          : foundIdx;

      const safePid = sanitizeRtdbKey(params.playerId);
      const playerRef = ref(db, `rooms/${params.pin}/players/${safePid}`);
      const cheated = Boolean(params.cheated);
      const timeTakenMs = Math.max(50, Math.round(Number(params.timeTakenMs) || 0));

      const applyAnswerMutation = (current: Record<string, unknown>) => {
        if (!current || current.status === 'disqualified') return current;
        const answers = toArray<PlayerAnswerRecord>(current.answers);
        const minExpectedNext = Math.min(
          totalQuestions,
          Math.max(
            answers.length,
            qIdx >= 0 ? qIdx + 1 : 0
          )
        );

        if (answers.some((a) => a.questionId === params.questionId)) {
          // Repair stale index if answer already exists so player is NEVER stuck in a loop
          if (Number(current.currentQuestionIndex || 0) < minExpectedNext) {
            current.currentQuestionIndex = minExpectedNext;
            current.currentMap = Math.min(
              5,
              Math.floor(minExpectedNext / Math.max(1, Math.ceil(totalQuestions / 6)))
            );
            if (minExpectedNext >= totalQuestions && current.status !== 'disqualified') {
              current.status = 'finished';
            }
            current.lastActiveAt = Date.now();
          }
          return current;
        }

        const base = cheated
          ? { pointsEarned: 0, isCorrect: false }
          : calculateQuestionScore(question, params.selectedOptionIds);

        let finalPoints = base.pointsEarned;
        if (!cheated && finalPoints > 0 && params.usedPowerUp === 'score_boost') {
          finalPoints = Math.round(finalPoints * 1.5);
        }

        const prevStreak = Number(current.streak || 0);
        const nextStreak = !cheated && base.isCorrect ? prevStreak + 1 : 0;
        const streakBonus = !cheated && base.isCorrect ? calculateStreakBonus(nextStreak) : 0;
        finalPoints += streakBonus;

        const powerUps = (current.powerUps as Record<string, number> | undefined) || {
          fifty_fifty: 1,
          hint: 1,
          score_boost: 1,
          bonus_points: 0,
        };

        const bossDefeated = question.type === 'boss' && base.isCorrect && !cheated;
        let bossRandomReward: 'fifty_fifty' | 'hint' | 'score_boost' | undefined;
        if (bossDefeated) {
          current.bossesDefeated = Number(current.bossesDefeated || 0) + 1;
          powerUps.bonus_points = Number(powerUps.bonus_points || 0) + 1;
          const pool: Array<'fifty_fifty' | 'hint' | 'score_boost'> = [
            'fifty_fifty',
            'hint',
            'score_boost',
          ];
          bossRandomReward = pool[Math.floor(Math.random() * pool.length)];
          powerUps[bossRandomReward] = Number(powerUps[bossRandomReward] || 0) + 1;
        }

        const record = stripUndefined<PlayerAnswerRecord>({
          questionId: params.questionId,
          selectedOptionIds: params.selectedOptionIds,
          pointsEarned: finalPoints,
          maxPoints: question.points,
          timeTakenMs,
          isCorrect: base.isCorrect,
          cheated,
          usedPowerUp: params.usedPowerUp,
          bossDefeated,
          bossRandomReward,
          streakAfter: nextStreak,
          streakBonus,
        });

        answers.push(record);
        const nextIndex = Math.min(
          totalQuestions,
          Math.max(
            answers.length,
            qIdx >= 0 ? qIdx + 1 : Number(current.currentQuestionIndex || 0) + 1
          )
        );
        const currentMap = Math.min(
          5,
          Math.floor(nextIndex / Math.max(1, Math.ceil(totalQuestions / 6)))
        );

        current.answers = answers;
        current.powerUps = powerUps;
        current.streak = nextStreak;
        current.maxStreak = Math.max(Number(current.maxStreak || 0), nextStreak);
        current.score = Number(current.score || 0) + finalPoints;
        current.totalTimeMs = Number(current.totalTimeMs || 0) + timeTakenMs;
        current.currentQuestionIndex = nextIndex;
        current.currentMap = currentMap;
        current.lastActiveAt = Date.now();
        if (nextIndex >= totalQuestions && current.status !== 'disqualified') {
          current.status = 'finished';
        }
        return current;
      };

      // Partial update with retry (only writes changed fields, never overwrites entire player object)
      let committed = false;
      const retryDelays = [0, 350, 900];
      for (let attempt = 0; attempt < retryDelays.length && !committed; attempt++) {
        if (retryDelays[attempt] > 0) {
          await new Promise((r) => setTimeout(r, retryDelays[attempt]));
        }
        try {
          const snap = await get(playerRef);
          if (!snap.exists()) return;
          const current = (snap.val() || {}) as Record<string, unknown>;
          if (current.status === 'disqualified') return;

          const existingAnswers = toArray<PlayerAnswerRecord>(current.answers);
          const minExpectedNext = Math.min(
            totalQuestions,
            Math.max(existingAnswers.length, qIdx >= 0 ? qIdx + 1 : 0)
          );

          if (existingAnswers.some((a) => a.questionId === params.questionId)) {
            if (Number(current.currentQuestionIndex || 0) < minExpectedNext) {
              const repairPatch: Record<string, unknown> = {
                currentQuestionIndex: minExpectedNext,
                currentMap: Math.min(
                  5,
                  Math.floor(minExpectedNext / Math.max(1, Math.ceil(totalQuestions / 6)))
                ),
                lastActiveAt: Date.now(),
              };
              if (minExpectedNext >= totalQuestions) {
                repairPatch.status = 'finished';
              }
              await update(playerRef, repairPatch);
            }
            committed = true;
            return;
          }

          const mutated = applyAnswerMutation({ ...current });
          const nextAnswers = toArray<PlayerAnswerRecord>(mutated.answers);
          const lastRecord = nextAnswers[nextAnswers.length - 1];
          const answerKey = String(Math.max(0, nextAnswers.length - 1));

          const partialPatch: Record<string, unknown> = {
            score: mutated.score,
            totalTimeMs: mutated.totalTimeMs,
            currentQuestionIndex: mutated.currentQuestionIndex,
            currentMap: mutated.currentMap,
            streak: mutated.streak,
            maxStreak: mutated.maxStreak,
            bossesDefeated: Number(mutated.bossesDefeated || 0),
            powerUps: mutated.powerUps,
            lastActiveAt: mutated.lastActiveAt,
          };
          if (mutated.status === 'finished') {
            partialPatch.status = 'finished';
          }
          if (lastRecord) {
            partialPatch[`answers/${answerKey}`] = stripUndefined(lastRecord);
          }

          await update(playerRef, stripUndefined(partialPatch));
          committed = true;
        } catch {
          // Will retry with backoff
        }
      }
      return;
    }

    if (!this.wsFailed && this.ws?.readyState === WebSocket.OPEN) {
      this.sendWs({ type: 'player:submit_answer', ...params });
      return;
    }
    this.bc?.postMessage({ type: 'local:submit_answer', ...params });
  }

  async reportCheatEvent(params: {
    pin: string;
    playerId: string;
    questionId: string;
    durationMs: number;
    question?: QuestionItem;
    questionIndex?: number;
    totalQuestions?: number;
  }): Promise<void> {
    const durationMs = Math.max(1000, Math.round(Number(params.durationMs) || 10000));
    const db = this.resolveFirebaseDb();

    if (db) {
      const { questions, totalQuestions } = await this.resolveQuestionsForPin(
        db,
        params.pin,
        params.question,
        params.totalQuestions
      );
      const foundIdx = questions.findIndex((q) => q.id === params.questionId);
      const question =
        params.question || (foundIdx >= 0 ? questions[foundIdx] : undefined);
      const qIdx =
        typeof params.questionIndex === 'number'
          ? params.questionIndex
          : foundIdx;

      const safePid = sanitizeRtdbKey(params.playerId);
      const playerRef = ref(db, `rooms/${params.pin}/players/${safePid}`);

      let recordedCheat = false;
      let logEntry: CheatLogEntry | null = null;

      const applyCheatMutation = (current: Record<string, unknown>) => {
        if (!current || current.status === 'disqualified') return current;

        const answers = toArray<PlayerAnswerRecord>(current.answers);
        if (params.questionId && answers.some((a) => a.questionId === params.questionId)) {
          return current;
        }

        const warnings = Number(current.cheatWarnings ?? current.violations ?? 0) + 1;
        current.cheatWarnings = warnings;
        current.violations = warnings;
        current.streak = 0;

        if (question) {
          const penaltyMs = Math.min(question.timeLimitSec * 1000, durationMs);
          answers.push(
            stripUndefined<PlayerAnswerRecord>({
              questionId: params.questionId,
              selectedOptionIds: [],
              pointsEarned: 0,
              maxPoints: question.points,
              timeTakenMs: penaltyMs,
              isCorrect: false,
              cheated: true,
              streakAfter: 0,
              streakBonus: 0,
            })
          );
          current.answers = answers;
          current.totalTimeMs = Number(current.totalTimeMs || 0) + penaltyMs;
          const nextIndex = Math.min(
            totalQuestions,
            Math.max(
              answers.length,
              qIdx >= 0 ? qIdx + 1 : Number(current.currentQuestionIndex || 0) + 1
            )
          );
          current.currentQuestionIndex = nextIndex;
          current.currentMap = Math.min(
            5,
            Math.floor(nextIndex / Math.max(1, Math.ceil(totalQuestions / 6)))
          );
        }

        const isDisq = warnings > 2;
        if (isDisq) {
          current.status = 'disqualified';
          current.disqualifyReason = `Rời màn hình quá 10 giây nhiều hơn 2 lần (lần thứ ${warnings}).`;
        } else if (
          totalQuestions > 0 &&
          Number(current.currentQuestionIndex || 0) >= totalQuestions
        ) {
          current.status = 'finished';
        }
        current.lastActiveAt = Date.now();
        recordedCheat = true;

        logEntry = stripUndefined<CheatLogEntry>({
          id: `cheat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          playerId: String(current.id || safePid),
          playerName: String(current.name || 'Nhân sự enfarm'),
          avatarId: (current.avatarId || current.avatar || 'sales') as AvatarId,
          outfitId: (current.outfitId || 'enfarm_polo') as OutfitId,
          deviceId: String(current.deviceId || ''),
          reason: isDisq ? 'TAB_SWITCH_LIMIT' : 'TAB_SWITCH_WARNING',
          message: isDisq
            ? `LOẠI KHỎI CUỘC CHƠI: Rời màn hình ${(durationMs / 1000).toFixed(1)}s (lần ${warnings}/2).`
            : `Cảnh báo ${warnings}/2: Rời màn hình ${(durationMs / 1000).toFixed(1)}s (> 10s) → 0 điểm câu này.`,
          timestamp: Date.now(),
          severity: isDisq ? 'critical' : 'warning',
        });

        return current;
      };

      let committed = false;
      const retryDelays = [0, 350, 900];
      for (let attempt = 0; attempt < retryDelays.length && !committed; attempt++) {
        if (retryDelays[attempt] > 0) {
          await new Promise((r) => setTimeout(r, retryDelays[attempt]));
        }
        try {
          const snap = await get(playerRef);
          if (!snap.exists()) return;
          recordedCheat = false;
          logEntry = null;
          const mutated = applyCheatMutation({ ...((snap.val() || {}) as Record<string, unknown>) });
          if (!recordedCheat) {
            committed = true;
            return;
          }
          const nextAnswers = toArray<PlayerAnswerRecord>(mutated.answers);
          const lastRecord = nextAnswers[nextAnswers.length - 1];
          const partialPatch: Record<string, unknown> = {
            cheatWarnings: mutated.cheatWarnings,
            violations: mutated.violations,
            streak: 0,
            totalTimeMs: mutated.totalTimeMs,
            currentQuestionIndex: mutated.currentQuestionIndex,
            currentMap: mutated.currentMap,
            lastActiveAt: mutated.lastActiveAt,
          };
          if (mutated.status === 'disqualified' || mutated.status === 'finished') {
            partialPatch.status = mutated.status;
          }
          if (mutated.disqualifyReason) {
            partialPatch.disqualifyReason = mutated.disqualifyReason;
          }
          if (lastRecord && lastRecord.cheated) {
            partialPatch[`answers/${Math.max(0, nextAnswers.length - 1)}`] = stripUndefined(lastRecord);
          }

          await update(playerRef, stripUndefined(partialPatch));
          committed = true;
        } catch {
          // retry
        }
      }

      if (committed && recordedCheat && logEntry) {
        try {
          await push(ref(db, `rooms/${params.pin}/antiCheatLogs`), logEntry);
        } catch {
          // ignore log push error
        }
      }
      return;
    }

    if (!this.wsFailed && this.ws?.readyState === WebSocket.OPEN) {
      this.sendWs({
        type: 'player:cheat_event',
        pin: params.pin,
        playerId: params.playerId,
        questionId: params.questionId,
        durationMs,
      });
      return;
    }

    this.bc?.postMessage({
      type: 'local:cheat_event',
      pin: params.pin,
      playerId: params.playerId,
      questionId: params.questionId,
      durationMs,
    });
  }

  destroy() {
    if (this.pollTimer) window.clearInterval(this.pollTimer);
    this.clearFirebaseListeners();
    if (this.connInfoUnsub) {
      this.connInfoUnsub();
      this.connInfoUnsub = null;
    }
    if (typeof window !== 'undefined') {
      if (this.onlineHandler) window.removeEventListener('online', this.onlineHandler);
      if (this.offlineHandler) window.removeEventListener('offline', this.offlineHandler);
    }
    this.ws?.close();
    this.bc?.close();
  }
}
