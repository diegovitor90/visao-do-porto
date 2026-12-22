/**
 * Bloqueio após tentativas de login falhas (mock em memória do servidor de dev).
 * Em produção isto vive no backend/IdP (com Redis, por exemplo).
 */
const MAX_ATTEMPTS = 5;
const LOCK_MS = 5 * 60_000;

type Entry = { count: number; until: number };
const store = new Map<string, Entry>();

export function lockStatus(key: string): { locked: boolean; retryInSec: number; remaining: number } {
  const e = store.get(key);
  const now = Date.now();
  if (e && e.until > now) return { locked: true, retryInSec: Math.ceil((e.until - now) / 1000), remaining: 0 };
  if (e && e.until && e.until <= now) store.delete(key);
  const count = store.get(key)?.count ?? 0;
  return { locked: false, retryInSec: 0, remaining: MAX_ATTEMPTS - count };
}

export function registerFailure(key: string): void {
  const e = store.get(key) ?? { count: 0, until: 0 };
  e.count += 1;
  if (e.count >= MAX_ATTEMPTS) {
    e.until = Date.now() + LOCK_MS;
    e.count = 0;
  }
  store.set(key, e);
}

export function clearFailures(key: string): void {
  store.delete(key);
}
