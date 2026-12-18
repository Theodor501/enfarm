import { ExternalSyncConfig } from '../types/game';

const STORAGE_KEY = 'enfarm_external_sync_config_v1';

export const DEFAULT_SYNC_CONFIG: ExternalSyncConfig = {
  provider: 'builtin',
  firebaseDatabaseUrl: '',
  firebaseApiKey: '',
  supabaseUrl: '',
  supabaseAnonKey: '',
};

export function loadExternalSyncConfig(): ExternalSyncConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SYNC_CONFIG;
    return { ...DEFAULT_SYNC_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SYNC_CONFIG;
  }
}

export function saveExternalSyncConfig(config: ExternalSyncConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function isExternalProviderReady(config: ExternalSyncConfig): boolean {
  if (config.provider === 'firebase') {
    return Boolean(config.firebaseDatabaseUrl.trim());
  }
  if (config.provider === 'supabase') {
    return Boolean(config.supabaseUrl.trim() && config.supabaseAnonKey.trim());
  }
  return false;
}

/**
 * Firebase Realtime Database REST sync helper
 * Structure: /rooms/{pin}.json
 */
export async function pushRoomToFirebase(
  config: ExternalSyncConfig,
  pin: string,
  room: unknown
): Promise<void> {
  const base = config.firebaseDatabaseUrl.replace(/\/+$/, '');
  if (!base) return;
  const authParam = config.firebaseApiKey ? `?auth=${encodeURIComponent(config.firebaseApiKey)}` : '';
  await fetch(`${base}/rooms/${pin}.json${authParam}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(room),
  });
}

export async function fetchRoomFromFirebase(
  config: ExternalSyncConfig,
  pin: string
): Promise<unknown | null> {
  const base = config.firebaseDatabaseUrl.replace(/\/+$/, '');
  if (!base) return null;
  const authParam = config.firebaseApiKey ? `?auth=${encodeURIComponent(config.firebaseApiKey)}` : '';
  const res = await fetch(`${base}/rooms/${pin}.json${authParam}`);
  if (!res.ok) return null;
  return res.json();
}

/**
 * Supabase REST (PostgREST) helper for `enfarm_rooms` table (columns: pin text primary key, state jsonb)
 */
export async function pushRoomToSupabase(
  config: ExternalSyncConfig,
  pin: string,
  room: unknown
): Promise<void> {
  const base = config.supabaseUrl.replace(/\/+$/, '');
  if (!base || !config.supabaseAnonKey) return;
  await fetch(`${base}/rest/v1/enfarm_rooms`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.supabaseAnonKey,
      Authorization: `Bearer ${config.supabaseAnonKey}`,
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify({ pin, state: room }),
  });
}

export async function fetchRoomFromSupabase(
  config: ExternalSyncConfig,
  pin: string
): Promise<unknown | null> {
  const base = config.supabaseUrl.replace(/\/+$/, '');
  if (!base || !config.supabaseAnonKey) return null;
  const res = await fetch(
    `${base}/rest/v1/enfarm_rooms?pin=eq.${encodeURIComponent(pin)}&select=state`,
    {
      headers: {
        apikey: config.supabaseAnonKey,
        Authorization: `Bearer ${config.supabaseAnonKey}`,
      },
    }
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ state: unknown }>;
  return rows?.[0]?.state ?? null;
}
