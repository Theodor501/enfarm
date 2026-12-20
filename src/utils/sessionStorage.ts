import {
  AvatarId,
  OutfitId,
  PlayerAnswerRecord,
  PlayerPowerUps,
  PlayerStatus,
} from '../types/game';

const ACTIVE_SESSION_KEY = 'enfarm_active_player_session_v1';

export interface SavedPlayerSession {
  roomPin: string;
  playerId: string;
  name: string;
  avatarId: AvatarId;
  outfitId: OutfitId;
  deviceId: string;
  fpHash: string;
  currentQuestionIndex: number;
  score: number;
  totalTimeMs: number;
  streak: number;
  maxStreak: number;
  bossesDefeated: number;
  cheatWarnings: number;
  status: PlayerStatus;
  powerUps: PlayerPowerUps;
  answers: PlayerAnswerRecord[];
  updatedAt: number;
}

export function savePlayerSession(session: SavedPlayerSession): void {
  try {
    localStorage.setItem(
      ACTIVE_SESSION_KEY,
      JSON.stringify({
        ...session,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadPlayerSession(expectedPin?: string): SavedPlayerSession | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedPlayerSession> | null;
    if (!parsed || typeof parsed !== 'object') return null;

    const pin = String(parsed.roomPin || '').trim();
    const pid = String(parsed.playerId || '').trim();
    if (!/^\d{6}$/.test(pin) || !pid) return null;

    // Expire very stale sessions (> 6 hours old)
    const updatedAt = Number(parsed.updatedAt || 0);
    if (updatedAt > 0 && Date.now() - updatedAt > 6 * 60 * 60 * 1000) {
      clearPlayerSession();
      return null;
    }

    if (expectedPin && expectedPin.trim() && expectedPin.trim() !== pin) {
      return null;
    }

    const rawPowerUps = parsed.powerUps || {
      fifty_fifty: 1,
      hint: 1,
      score_boost: 1,
      bonus_points: 0,
    };

    return {
      roomPin: pin,
      playerId: pid,
      name: String(parsed.name || 'Nhân sự enfarm').slice(0, 32),
      avatarId: (parsed.avatarId || 'sales') as AvatarId,
      outfitId: (parsed.outfitId || 'enfarm_polo') as OutfitId,
      deviceId: String(parsed.deviceId || ''),
      fpHash: String(parsed.fpHash || ''),
      currentQuestionIndex: Math.max(0, Number(parsed.currentQuestionIndex || 0)),
      score: Math.max(0, Number(parsed.score || 0)),
      totalTimeMs: Math.max(0, Number(parsed.totalTimeMs || 0)),
      streak: Math.max(0, Number(parsed.streak || 0)),
      maxStreak: Math.max(0, Number(parsed.maxStreak || 0)),
      bossesDefeated: Math.max(0, Number(parsed.bossesDefeated || 0)),
      cheatWarnings: Math.max(0, Number(parsed.cheatWarnings || 0)),
      status: (parsed.status || 'playing') as PlayerStatus,
      powerUps: {
        fifty_fifty: Math.max(0, Number(rawPowerUps.fifty_fifty ?? 1)),
        hint: Math.max(0, Number(rawPowerUps.hint ?? 1)),
        score_boost: Math.max(0, Number(rawPowerUps.score_boost ?? 1)),
        bonus_points: Math.max(0, Number(rawPowerUps.bonus_points ?? 0)),
      },
      answers: Array.isArray(parsed.answers) ? parsed.answers : [],
      updatedAt: updatedAt || Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearPlayerSession(): void {
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // ignore
  }
}
