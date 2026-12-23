import postgres from 'postgres';

/**
 * Postgres client for the Green Globe Realisation Supabase project. One shared client per
 * process, cached on globalThis so dev hot reloads do not leak connections.
 * Queries are pooler safe (prepare: false), so DATABASE_URL should be the
 * Supabase TRANSACTION pooler string (port 6543).
 */

declare global {
  var __ggrSql: ReturnType<typeof postgres> | undefined;
  var __ggrSqlUsedAt: number | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Accept a DATABASE_URL whose password was pasted without URL encoding
 * (# @ / in the password break URL parsing).
 */
function normalizeDatabaseUrl(url: string): string {
  const trimmed = url.trim().replace(/^["']|["']$/g, '');
  try {
    new URL(trimmed);
    return trimmed;
  } catch {
    const match = trimmed.match(/^(postgres(?:ql)?:\/\/)([^:@/]+):([\s\S]*)@([^@]+)$/);
    if (match) {
      const repaired = `${match[1]}${match[2]}:${encodeURIComponent(match[3])}@${match[4]}`;
      try {
        new URL(repaired);
        return repaired;
      } catch {
        // fall through
      }
    }
    throw new Error(
      'DATABASE_URL is not a valid URL. URL-encode the password (# is %23, @ is %40, / is %2F) and remove quotes.',
    );
  }
}

/**
 * Vercel pauses a function between requests. Connections opened before the
 * pause can be dead afterwards without the client noticing, and queries sent
 * over them never return. So connections are not reused after a quiet spell.
 */
const MAX_QUIET_MS = 8000;

/** Drops the current connections. The next db() call opens new ones. */
export function resetDb(): void {
  const old = globalThis.__ggrSql;
  globalThis.__ggrSql = undefined;
  // Queries still running get a few seconds to finish.
  old?.end({ timeout: 5 }).catch(() => undefined);
}

export function db(): ReturnType<typeof postgres> {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error('DATABASE_URL is not set.');
  const now = Date.now();
  if (globalThis.__ggrSql && now - (globalThis.__ggrSqlUsedAt ?? 0) > MAX_QUIET_MS) resetDb();
  globalThis.__ggrSqlUsedAt = now;
  if (!globalThis.__ggrSql) {
    const url = normalizeDatabaseUrl(raw);
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    globalThis.__ggrSql = postgres(url, {
      ssl: local ? false : 'require',
      prepare: false,
      // Skips a lookup on every new connection whose failure could not be caught here.
      // Array columns are therefore read and written as JSON.
      fetch_types: false,
      max: Number(process.env.DATABASE_POOL_MAX ?? 3),
      idle_timeout: 5,
      max_lifetime: 300,
      connect_timeout: 5,
    });
  }
  return globalThis.__ggrSql;
}

/** Give up waiting on a slow query so a page can fall back instead of hanging. */
export function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
      promise.finally(() => clearTimeout(timer)).catch(() => undefined);
    }),
  ]);
}
