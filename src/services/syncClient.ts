import {
  Database,
  Unsubscribe,
  get,
  onValue,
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
    if (!p || typeof p !== 'object') continue;
    const pStatusRaw = String(p.status || 'active');
    const mappedStatus: PlayerState['status'] =
      pStatusRaw === 'disqualified'
        ? 'disqualified'
        : pStatusRaw === 'finished'
        ? 'finished'
        : phase === 'lobby'
        ? 'waiting'
        : 'playing';

    const avatarId = ((p.avatarId || p.avatar || 'sales') as AvatarId);
    const answers = toArray<PlayerAnswerRecord>(p.answers);
    const cheatWarnings = Number(p.cheatWarnings ?? p.violations ?? 0);
    const rawPowerUps = (p.powerUps as Record<string, number> | undefined) || {};

    players[key] = {
      id: String(p.id || key),
      name: String(p.name || 'Nhân sự enfarm'),
      avatarId,
      avatar: avatarId,
      outfitId: ((p.outfitId as OutfitId) || 'enfarm_polo'),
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

export class GameSyncClient {
  private ws: WebSocket | null = null;
  private bc: BroadcastChannel | null = null;
  private pollTimer: number | null = null;
  private firebaseUnsub: Unsubscribe | null = null;

  private roomListeners = new Set<RoomListener>();
  private errorListeners = new Set<ErrorListener>();
  private transportListeners = new Set<TransportListener>();

  private currentPin: string | null = null;
  private localHostRoom: RoomState | null = null;
  private activeTransport: SyncTransportMode = 'websocket';
  private wsFailed = false;
  private pendingMessages: string[] = [];

  constructor() {
    this.initBroadcastChannel();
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
    saveLocalRoomSnapshot(room);
    this.roomListeners.forEach((cb) => cb(room));
  }

  private emitError(code: string, message: string) {
    this.errorListeners.forEach((cb) => cb({ code, message }));
  }

  private attachFirebaseRoomListener(db: Database, pin: string) {
    if (this.firebaseUnsub) {
      this.firebaseUnsub();
      this.firebaseUnsub = null;
    }
    const roomRef = ref(db, `rooms/${pin}`);
    this.firebaseUnsub = onValue(
      roomRef,
      (snapshot) => {
        if (!snapshot.exists()) return;
        const raw = snapshot.val() as Record<string, unknown>;
        const normalized = normalizeFirebaseRoom(raw, pin);
        this.emitRoom(normalized);
      },
      (err) => {
        this.emitError('FIREBASE_SYNC_ERROR', err.message || 'Lỗi kết nối Firebase Realtime Database.');
      }
    );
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
          existing.outfitId = outfitId;
          existing.avatarId = avatarId;
          existing.avatar = avatarId;
        }
        this.broadcastLocalState(room);
        return;
      }

      const dup = Object.values(room.players).find(
        (p) => p.id !== playerId && (p.deviceId === deviceId || (fpHash && p.fpHash === fpHash))
      );

      if (dup) {
        // Disqualify BOTH old and new account
        dup.status = 'disqualified';
        dup.cheatWarnings = Math.max(3, dup.cheatWarnings + 1);
        dup.violations = (dup.violations ?? 0) + 1;
        dup.disqualifyReason = `Vi phạm khóa cứng 1 thiết bị = 1 tài khoản (phát hiện đăng nhập thêm "${name}").`;

        const logEntry: CheatLogEntry = {
          id: `cheat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          playerId,
          playerName: `${name} & ${dup.name}`,
          avatarId,
          outfitId,
          deviceId,
          reason: 'DEVICE_DUPLICATE',
          message: `KHÓA CẢ 2 TÀI KHOẢN: Thiết bị đã đăng ký "${dup.name}" nhưng cố tạo thêm tài khoản "${name}".`,
          timestamp: Date.now(),
          severity: 'critical',
        };
        room.cheatLogs = [logEntry, ...room.cheatLogs];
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
          status: 'disqualified',
          cheatWarnings: 3,
          violations: 1,
          disqualifyReason: `Vi phạm khóa cứng 1 thiết bị = 1 tài khoản (trùng với "${dup.name}").`,
          joinedAt: Date.now(),
          lastActiveAt: Date.now(),
          answers: [],
          powerUps: { fifty_fifty: 0, hint: 0, score_boost: 0, bonus_points: 0 },
          bossesDefeated: 0,
          streak: 0,
          maxStreak: 0,
        };
        this.broadcastLocalState(room);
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
      const durationMs = Math.round(Number(msg.durationMs) || 3000);

      const player = room.players[playerId];
      if (!player || player.status === 'disqualified') return;

      player.cheatWarnings += 1;
      player.violations = (player.violations ?? 0) + 1;
      player.streak = 0;
      if (questionId && !player.answers.some((a) => a.questionId === questionId)) {
        const question = room.questions.find((q) => q.id === questionId);
        if (question) {
          player.answers.push({
            questionId,
            selectedOptionIds: [],
            pointsEarned: 0,
            maxPoints: question.points,
            timeTakenMs: question.timeLimitSec * 1000,
            isCorrect: false,
            cheated: true,
            streakAfter: 0,
            streakBonus: 0,
          });
          player.totalTimeMs += question.timeLimitSec * 1000;
          player.currentQuestionIndex = Math.min(room.questions.length, player.answers.length);
        }
      }

      const isDisq = player.cheatWarnings > 2;
      if (isDisq) {
        player.status = 'disqualified';
        player.disqualifyReason = `Rời màn hình quá 2 lần (lần thứ ${player.cheatWarnings}).`;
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
            : `Cảnh báo ${player.cheatWarnings}/2: Rời màn hình ${(durationMs / 1000).toFixed(1)}s → 0 điểm câu này.`,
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
      await update(ref(db, `rooms/${pin}/players/${safePid}`), {
        status: 'disqualified',
        disqualifyReason: 'Host đã loại khỏi phòng thi.',
      });
      return;
    }

    if (this.localHostRoom && this.localHostRoom.pin === pin) {
      const p = this.localHostRoom.players[playerId];
      if (p) {
        p.status = 'disqualified';
        p.disqualifyReason = 'Host đã loại khỏi phòng thi.';
        this.broadcastLocalState(this.localHostRoom);
      }
      return;
    }
    this.sendWs({ type: 'host:kick_player', pin, playerId });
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
      const roomRef = ref(db, `rooms/${params.pin}`);
      const roomSnap = await get(roomRef);

      if (!roomSnap.exists()) {
        this.emitError('ROOM_NOT_FOUND', 'Mã PIN không đúng hoặc phòng chưa được mở.');
        return;
      }

      const roomData = roomSnap.val() as Record<string, unknown>;
      const safePid = sanitizeRtdbKey(params.playerId);
      const safeDevId = sanitizeRtdbKey(params.deviceId);
      const existingPlayers = (roomData.players as Record<string, Record<string, unknown>> | undefined) || {};

      // Same playerId reconnecting (e.g. page refresh in same tab)
      const existingSelf = existingPlayers[safePid];
      if (existingSelf) {
        if (existingSelf.status !== 'disqualified') {
          await update(ref(db, `rooms/${params.pin}/players/${safePid}`), {
            outfitId: params.outfitId,
            avatarId: params.avatarId,
            avatar: params.avatarId,
            lastActiveAt: Date.now(),
          });
        }
        this.attachFirebaseRoomListener(db, params.pin);
        return;
      }

      if (roomData.status === 'finished' || roomData.phase === 'finished') {
        this.emitError('GAME_FINISHED', 'Trận đấu đã kết thúc.');
        return;
      }

      // Check device uniqueness atomically via runTransaction on /rooms/{pin}/devices/{deviceId}
      const deviceRef = ref(db, `rooms/${params.pin}/devices/${safeDevId}`);
      let conflictPlayerId: string | null = null;
      let conflictPlayerName = '';

      // Also check fingerprint hash across existing players (catches Incognito tabs on same phone)
      for (const [eid, ep] of Object.entries(existingPlayers)) {
        if (
          eid !== safePid &&
          (String(ep.deviceId || '') === params.deviceId ||
            (params.fpHash && String(ep.fpHash || '') === params.fpHash))
        ) {
          conflictPlayerId = eid;
          conflictPlayerName = String(ep.name || eid);
          break;
        }
      }

      if (!conflictPlayerId) {
        const txResult = await runTransaction(deviceRef, (currentVal) => {
          if (currentVal === null) {
            return {
              playerId: safePid,
              name: params.name,
              fpHash: params.fpHash,
              registeredAt: Date.now(),
            };
          }
          // Abort if already registered to a different playerId
          if (currentVal.playerId && currentVal.playerId !== safePid) {
            return undefined;
          }
          return currentVal;
        });

        const storedDev = txResult.snapshot.val() as RegisteredDeviceRecord | null;
        if (!txResult.committed && storedDev && storedDev.playerId !== safePid) {
          conflictPlayerId = sanitizeRtdbKey(storedDev.playerId);
          conflictPlayerName = storedDev.name || conflictPlayerId;
        }
      }

      if (conflictPlayerId) {
        const oldPlayer = existingPlayers[conflictPlayerId];
        const oldViolations = Number(oldPlayer?.violations ?? oldPlayer?.cheatWarnings ?? 0) + 1;
        const logId = `cheat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

        const updates: Record<string, unknown> = {};
        // Disqualify BOTH old and new accounts immediately
        if (oldPlayer) {
          updates[`players/${conflictPlayerId}/status`] = 'disqualified';
          updates[`players/${conflictPlayerId}/violations`] = oldViolations;
          updates[`players/${conflictPlayerId}/cheatWarnings`] = Math.max(3, oldViolations);
          updates[`players/${conflictPlayerId}/disqualifyReason`] =
            `Vi phạm khóa cứng 1 thiết bị = 1 tài khoản (thiết bị tạo thêm "${params.name}").`;
        }

        updates[`players/${safePid}`] = stripUndefined({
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
          status: 'disqualified',
          cheatWarnings: 3,
          violations: 1,
          disqualifyReason: `Vi phạm khóa cứng 1 thiết bị = 1 tài khoản (trùng máy với "${conflictPlayerName}").`,
          joinedAt: Date.now(),
          lastActiveAt: Date.now(),
          answers: [],
          powerUps: { fifty_fifty: 0, hint: 0, score_boost: 0, bonus_points: 0 },
          bossesDefeated: 0,
          streak: 0,
          maxStreak: 0,
        });

        updates[`antiCheatLogs/${logId}`] = stripUndefined({
          id: logId,
          playerId: safePid,
          playerName: `${params.name} & ${conflictPlayerName}`,
          avatarId: params.avatarId,
          outfitId: params.outfitId,
          deviceId: params.deviceId,
          reason: 'DEVICE_DUPLICATE',
          message: `KHÓA CẢ 2 TÀI KHOẢN: Thiết bị đã đăng ký "${conflictPlayerName}" nhưng tiếp tục tạo "${params.name}"!`,
          timestamp: Date.now(),
          severity: 'critical',
        });

        await update(roomRef, updates);
        this.attachFirebaseRoomListener(db, params.pin);
        return;
      }

      // Clean registration
      await set(
        ref(db, `rooms/${params.pin}/players/${safePid}`),
        stripUndefined({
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
          status: 'active',
          cheatWarnings: 0,
          violations: 0,
          joinedAt: Date.now(),
          lastActiveAt: Date.now(),
          answers: [],
          powerUps: { fifty_fifty: 1, hint: 1, score_boost: 1, bonus_points: 0 },
          bossesDefeated: 0,
          streak: 0,
          maxStreak: 0,
        })
      );

      this.attachFirebaseRoomListener(db, params.pin);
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

  async submitAnswer(params: {
    pin: string;
    playerId: string;
    questionId: string;
    selectedOptionIds: string[];
    timeTakenMs: number;
    cheated?: boolean;
    usedPowerUp?: PowerUpType;
  }): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      const questionsSnap = await get(ref(db, `rooms/${params.pin}/questions`));
      const questions = toArray<QuestionItem>(questionsSnap.val());
      const question = questions.find((q) => q.id === params.questionId);
      if (!question) return;

      const safePid = sanitizeRtdbKey(params.playerId);
      const playerRef = ref(db, `rooms/${params.pin}/players/${safePid}`);
      const cheated = Boolean(params.cheated);
      const timeTakenMs = Math.max(50, Math.round(Number(params.timeTakenMs) || 0));

      await runTransaction(playerRef, (current) => {
        if (!current || current.status === 'disqualified') return current;
        const answers = toArray<PlayerAnswerRecord>(current.answers);
        if (answers.some((a) => a.questionId === params.questionId)) {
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

        const powerUps = current.powerUps || {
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
        const nextIndex = Math.min(questions.length, answers.length);
        const currentMap = Math.min(
          5,
          Math.floor(nextIndex / Math.max(1, Math.ceil(questions.length / 6)))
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
        if (nextIndex >= questions.length && current.status !== 'disqualified') {
          current.status = 'finished';
        }
        return current;
      });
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
  }): Promise<void> {
    const db = this.resolveFirebaseDb();
    if (db) {
      const questionsSnap = await get(ref(db, `rooms/${params.pin}/questions`));
      const questions = toArray<QuestionItem>(questionsSnap.val());
      const question = questions.find((q) => q.id === params.questionId);
      const safePid = sanitizeRtdbKey(params.playerId);
      const playerRef = ref(db, `rooms/${params.pin}/players/${safePid}`);

      let logName = params.playerId;
      let logAvatar: AvatarId = 'sales';
      let logOutfit: OutfitId = 'enfarm_polo';
      let logDeviceId = '';
      let nextWarnings = 1;
      let isDisq = false;

      await runTransaction(playerRef, (current) => {
        if (!current || current.status === 'disqualified') return current;
        logName = String(current.name || params.playerId);
        logAvatar = (current.avatarId || current.avatar || 'sales') as AvatarId;
        logOutfit = (current.outfitId || 'enfarm_polo') as OutfitId;
        logDeviceId = String(current.deviceId || '');

        nextWarnings = Number(current.cheatWarnings ?? current.violations ?? 0) + 1;
        current.cheatWarnings = nextWarnings;
        current.violations = nextWarnings;
        current.streak = 0;
        current.lastActiveAt = Date.now();

        const answers = toArray<PlayerAnswerRecord>(current.answers);
        if (question && !answers.some((a) => a.questionId === params.questionId)) {
          answers.push({
            questionId: params.questionId,
            selectedOptionIds: [],
            pointsEarned: 0,
            maxPoints: question.points,
            timeTakenMs: question.timeLimitSec * 1000,
            isCorrect: false,
            cheated: true,
            streakAfter: 0,
            streakBonus: 0,
          });
          current.answers = answers;
          current.totalTimeMs = Number(current.totalTimeMs || 0) + question.timeLimitSec * 1000;
          current.currentQuestionIndex = Math.min(questions.length, answers.length);
        }

        isDisq = nextWarnings > 2;
        if (isDisq) {
          current.status = 'disqualified';
          current.disqualifyReason = `Rời màn hình quá 2 lần (lần thứ ${nextWarnings}) trong lúc trả lời câu hỏi.`;
        } else if (questions.length > 0 && Number(current.currentQuestionIndex || 0) >= questions.length) {
          current.status = 'finished';
        }
        return current;
      });

      const logId = `cheat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await set(
        ref(db, `rooms/${params.pin}/antiCheatLogs/${logId}`),
        stripUndefined({
          id: logId,
          playerId: safePid,
          playerName: logName,
          avatarId: logAvatar,
          outfitId: logOutfit,
          deviceId: logDeviceId,
          reason: isDisq ? 'TAB_SWITCH_LIMIT' : 'TAB_SWITCH_WARNING',
          message: isDisq
            ? `LOẠI KHỎI CUỘC CHƠI: Rời màn hình ${(params.durationMs / 1000).toFixed(1)}s (vi phạm lần ${nextWarnings}/2).`
            : `Cảnh báo lần ${nextWarnings}/2: Rời màn hình ${(params.durationMs / 1000).toFixed(1)}s khi đang thi → 0 điểm câu này.`,
          timestamp: Date.now(),
          severity: isDisq ? 'critical' : 'warning',
        })
      );
      return;
    }

    if (!this.wsFailed && this.ws?.readyState === WebSocket.OPEN) {
      this.sendWs({ type: 'player:cheat_event', ...params });
      return;
    }
    this.bc?.postMessage({ type: 'local:cheat_event', ...params });
  }

  destroy() {
    if (this.pollTimer) window.clearInterval(this.pollTimer);
    if (this.firebaseUnsub) this.firebaseUnsub();
    this.ws?.close();
    this.bc?.close();
  }
}
