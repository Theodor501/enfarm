import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported, Analytics } from 'firebase/analytics';
import { getDatabase, Database } from 'firebase/database';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDQyC-wOtJVAk9VIAfA-h0A0mreHlXIyyg',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'enfarm-game.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    'https://enfarm-game-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'enfarm-game',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'enfarm-game.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '928847742129',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:928847742129:web:a2437e5452611844548e90',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-1JSMSW0LR7',
};

export function isFirebaseConfigured(): boolean {
  const apiKey = (firebaseConfig.apiKey || '').trim();
  const databaseURL = (firebaseConfig.databaseURL || '').trim();
  const projectId = (firebaseConfig.projectId || '').trim();

  if (!apiKey || !databaseURL || !projectId) return false;
  if (
    apiKey.includes('YOUR_') ||
    databaseURL.includes('YOUR_') ||
    projectId.includes('YOUR_')
  ) {
    return false;
  }
  return databaseURL.startsWith('https://');
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Database | null = null;
let cachedAnalytics: Analytics | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) return null;
  try {
    if (!cachedApp) {
      cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
      if (typeof window !== 'undefined' && !cachedAnalytics) {
        isAnalyticsSupported()
          .then((supported) => {
            if (supported && cachedApp && !cachedAnalytics) {
              cachedAnalytics = getAnalytics(cachedApp);
            }
          })
          .catch(() => {});
      }
    }
    return cachedApp;
  } catch {
    return null;
  }
}

export function getFirebaseDatabase(overrideDatabaseUrl?: string, overrideApiKey?: string): Database | null {
  const hasOverride = Boolean(overrideDatabaseUrl && overrideDatabaseUrl.trim().startsWith('https://'));

  if (!isFirebaseConfigured() && !hasOverride) {
    return null;
  }

  try {
    if (hasOverride && overrideDatabaseUrl) {
      const overrideAppName = 'enfarm-custom-rtdb';
      const existing = getApps().find((a) => a.name === overrideAppName);
      const app =
        existing ||
        initializeApp(
          {
            apiKey: overrideApiKey?.trim() || firebaseConfig.apiKey,
            databaseURL: overrideDatabaseUrl.trim(),
            projectId: firebaseConfig.projectId,
          },
          overrideAppName
        );
      return getDatabase(app);
    }

    const app = getFirebaseApp();
    if (!app) return null;
    if (!cachedDb) {
      cachedDb = getDatabase(app);
    }
    return cachedDb;
  } catch {
    return null;
  }
}

export function sanitizeRtdbKey(rawKey: string): string {
  return String(rawKey || 'unknown').replace(/[.#$\[\]/]/g, '_');
}

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}
