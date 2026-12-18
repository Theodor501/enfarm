export type AvatarId =
  | 'agronomist'
  | 'sales'
  | 'marketer'
  | 'farmer'
  | 'qc'
  | 'cskh';

export type OutfitId = 'enfarm_polo' | 'executive_vest' | 'field_jacket' | 'agri_armor';

export interface OutfitMeta {
  id: OutfitId;
  name: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface AvatarMeta {
  id: AvatarId;
  name: string;
  role: string;
  accentColor: string;
  bgTint: string;
}

export type QuestionType = 'single' | 'multi' | 'boss';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuestionItem {
  id: string;
  mapIndex: number; // 0 to 5
  questionIndexInMap: number; // 0, 1, 2, 3
  type: QuestionType;
  timeLimitSec: number;
  points: number; // 100 for single/multi, 200 for boss
  prompt: string;
  options: QuestionOption[];
  correctOptionIds: string[];
  explanation: string;
  hint?: string;
}

export interface MapStationMeta {
  index: number;
  name: string;
  location: string;
  focus: string;
  color: string;
}

export type PowerUpType = 'fifty_fifty' | 'hint' | 'score_boost' | 'bonus_points';

export interface PlayerPowerUps {
  fifty_fifty: number;
  hint: number;
  score_boost: number;
  bonus_points: number;
}

export type PlayerStatus = 'waiting' | 'playing' | 'finished' | 'disqualified';

export type CheatViolationReason =
  | 'DEVICE_DUPLICATE'
  | 'TAB_SWITCH_WARNING'
  | 'TAB_SWITCH_LIMIT';

export interface CheatLogEntry {
  id: string;
  playerId: string;
  playerName: string;
  avatarId: AvatarId;
  outfitId: OutfitId;
  deviceId: string;
  reason: CheatViolationReason;
  message: string;
  timestamp: number;
  severity: 'warning' | 'critical';
}

export interface PlayerAnswerRecord {
  questionId: string;
  selectedOptionIds: string[];
  pointsEarned: number;
  maxPoints: number;
  timeTakenMs: number;
  isCorrect: boolean;
  cheated: boolean;
  usedPowerUp?: PowerUpType;
  bossDefeated?: boolean;
  bossRandomReward?: 'fifty_fifty' | 'hint' | 'score_boost';
  streakAfter?: number;
  streakBonus?: number;
}

export interface PlayerState {
  id: string;
  name: string;
  avatarId: AvatarId;
  avatar?: AvatarId;
  outfitId: OutfitId;
  deviceId: string;
  fpHash: string;
  score: number;
  totalTimeMs: number;
  currentMap?: number;
  currentQuestionIndex: number; // 0..N
  status: PlayerStatus;
  cheatWarnings: number;
  violations?: number;
  disqualifyReason?: string;
  joinedAt: number;
  lastActiveAt: number;
  answers: PlayerAnswerRecord[];
  powerUps: PlayerPowerUps;
  bossesDefeated: number;
  streak: number;
  maxStreak: number;
  isBot?: boolean;
}

export type RoomPhase = 'lobby' | 'playing' | 'finished';

export interface RegisteredDeviceRecord {
  playerId: string;
  name: string;
  fpHash: string;
  registeredAt: number;
}

export interface RoomState {
  pin: string;
  phase: RoomPhase;
  status?: 'waiting' | 'playing' | 'finished';
  createdAt: number;
  startedAt?: number;
  endedAt?: number;
  questions: QuestionItem[];
  players: Record<string, PlayerState>;
  cheatLogs: CheatLogEntry[];
  devices?: Record<string, RegisteredDeviceRecord>;
}

export type SyncTransportMode = 'websocket' | 'broadcast' | 'firebase' | 'supabase';

export interface ExternalSyncConfig {
  provider: 'builtin' | 'firebase' | 'supabase';
  firebaseDatabaseUrl: string;
  firebaseApiKey: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
}
