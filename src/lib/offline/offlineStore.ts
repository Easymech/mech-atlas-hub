import type { FaultCode } from "@/hooks/useFaultCodes";
import type { Favorite } from "@/hooks/useFavorites";

const PREFIX = "mectech:offline:";
const CODES_KEY = `${PREFIX}fault-codes`;
const FAVORITES_KEY = `${PREFIX}favorites`;
const SYNC_KEY = `${PREFIX}last-sync`;

export const OFFLINE_UPDATED_EVENT = "mectech-offline-updated";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(OFFLINE_UPDATED_EVENT));
    return true;
  } catch {
    return false;
  }
}

/* ---------- Fault codes ---------- */

export function getOfflineCodes(): FaultCode[] {
  return read<FaultCode[]>(CODES_KEY, []);
}

export function isCodeOffline(code: string): boolean {
  return getOfflineCodes().some((c) => c.code === code);
}

export function saveOfflineCodes(codes: FaultCode[]): boolean {
  const current = getOfflineCodes();
  const merged = new Map(current.map((c) => [c.code, c]));
  codes.forEach((c) => merged.set(c.code, c));
  return write(CODES_KEY, Array.from(merged.values()));
}

export function removeOfflineCode(code: string): boolean {
  return write(
    CODES_KEY,
    getOfflineCodes().filter((c) => c.code !== code),
  );
}

export function clearOfflineCodes(): boolean {
  return write(CODES_KEY, []);
}

/* ---------- Favorites ---------- */

export function getOfflineFavorites(): Favorite[] {
  return read<Favorite[]>(FAVORITES_KEY, []);
}

export function saveOfflineFavorites(favorites: Favorite[]): boolean {
  return write(FAVORITES_KEY, favorites);
}

/* ---------- Sync metadata ---------- */

export function getLastSync(): string | null {
  return read<string | null>(SYNC_KEY, null);
}

export function setLastSync(iso: string): boolean {
  return write(SYNC_KEY, iso);
}
