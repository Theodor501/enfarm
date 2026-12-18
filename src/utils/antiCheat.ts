const LS_DEVICE_KEY = 'enfarm_device_id_v1';
const IDB_NAME = 'enfarm_anticheat_db';
const IDB_STORE = 'device_meta';
const IDB_KEY = 'primary_device_id';

export interface DeviceIdentity {
  deviceId: string;
  fpHash: string;
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fp_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function computeBrowserFingerprint(): string {
  try {
    const nav = typeof navigator !== 'undefined' ? navigator : null;
    const scr = typeof screen !== 'undefined' ? screen : null;

    let canvasSig = 'no-canvas';
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = 180;
      canvas.height = 40;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#306B1B';
        ctx.fillRect(4, 4, 80, 20);
        ctx.fillStyle = '#F59E0B';
        ctx.fillText('enfarm-2026', 8, 8);
        canvasSig = canvas.toDataURL().slice(-48);
      }
    }

    const parts = [
      nav?.userAgent || 'ua',
      nav?.language || 'lang',
      String(nav?.hardwareConcurrency || 0),
      String(nav?.maxTouchPoints || 0),
      String(scr?.width || 0),
      String(scr?.height || 0),
      String(scr?.colorDepth || 0),
      Intl.DateTimeFormat().resolvedOptions().timeZone || 'tz',
      canvasSig,
    ];
    return hashString(parts.join('|'));
  } catch {
    return hashString('fallback-fp');
  }
}

function openIdb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readIdbDeviceId(): Promise<string | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeIdbDeviceId(id: string): Promise<void> {
  const db = await openIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(id, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getOrCreateDeviceIdentity(): Promise<DeviceIdentity> {
  const fpHash = computeBrowserFingerprint();

  let lsId: string | null = null;
  try {
    lsId = localStorage.getItem(LS_DEVICE_KEY);
  } catch {
    lsId = null;
  }

  const idbId = await readIdbDeviceId();

  const resolvedId = lsId || idbId || `${generateUuid()}-${fpHash}`;

  try {
    if (lsId !== resolvedId) {
      localStorage.setItem(LS_DEVICE_KEY, resolvedId);
    }
  } catch {
    // Ignore private mode restrictions
  }

  if (idbId !== resolvedId) {
    await writeIdbDeviceId(resolvedId);
  }

  return {
    deviceId: resolvedId,
    fpHash,
  };
}

export function getTabSessionPlayerId(pin: string): string | null {
  try {
    return sessionStorage.getItem(`enfarm_tab_player_${pin}`);
  } catch {
    return null;
  }
}

export function saveTabSessionPlayerId(pin: string, playerId: string): void {
  try {
    sessionStorage.setItem(`enfarm_tab_player_${pin}`, playerId);
  } catch {
    // ignore
  }
}

export function clearTabSessionPlayerId(pin: string): void {
  try {
    sessionStorage.removeItem(`enfarm_tab_player_${pin}`);
  } catch {
    // ignore
  }
}
