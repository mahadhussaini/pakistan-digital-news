import { cookies } from "next/headers";
import crypto from "crypto";
import { getRedis } from "@/lib/storage";

export const ADMIN_COOKIE_NAME = "sgtv_admin_session";
const SESSION_DAYS = 7;
export const SESSION_MAX_AGE_SECONDS = SESSION_DAYS * 24 * 60 * 60;

const SESSION_KEY_PREFIX = "sgtv:session:";
/** The IDs of all sessions, so "log out everywhere" can end them. */
const SESSION_SET_KEY = "sgtv:sessions";

interface AdminConfig {
  email: string;
  password: string;
  secret: string;
}

interface SessionRecord {
  email: string;
  expiresAt: number;
}

/**
 * The admin login comes only from environment variables (.env.local).
 * There are no built-in defaults: if any value is missing, this returns
 * null, nobody can sign in and every session is rejected.
 */
export function getAdminConfig(): AdminConfig | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!email || !password || !secret) return null;
  return { email, password, secret };
}

/** Constant-time string comparison, so response timing does not reveal the secret. */
function safeEqual(a: string, b: string): boolean {
  const hash = (s: string) => crypto.createHash("sha256").update(s).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
}

/** Checks a login attempt against the configured admin email and password. */
export function checkAdminCredentials(config: AdminConfig, email: unknown, password: unknown): boolean {
  if (typeof email !== "string" || typeof password !== "string") return false;
  const emailOk = safeEqual(email.trim().toLowerCase(), config.email);
  const passwordOk = safeEqual(password, config.password);
  return emailOk && passwordOk;
}

function sign(id: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(id).digest("hex");
}

// ---------------------------------------------------------------------------
// Session store
//
// Sessions live on the server, so logging out really ends them. With Upstash
// Redis they are shared by every server instance and expire on their own.
// Without Redis (local development) they are kept in memory and end when the
// dev server restarts.

const globalForSessions = globalThis as unknown as { sgtvSessions?: Map<string, SessionRecord> };
const memorySessions = (globalForSessions.sgtvSessions ??= new Map<string, SessionRecord>());

async function saveSession(id: string, record: SessionRecord): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.set(SESSION_KEY_PREFIX + id, record, { ex: SESSION_MAX_AGE_SECONDS });
    await redis.sadd(SESSION_SET_KEY, id);
    // Every session in the set is at most this old, so the set can expire with the newest one.
    await redis.expire(SESSION_SET_KEY, SESSION_MAX_AGE_SECONDS);
    return;
  }
  if (process.env.VERCEL) {
    throw new Error("Cannot sign in: add Upstash Redis to the project (Vercel → Storage) and redeploy.");
  }
  memorySessions.set(id, record);
}

async function loadSession(id: string): Promise<SessionRecord | null> {
  const redis = getRedis();
  if (redis) return redis.get<SessionRecord>(SESSION_KEY_PREFIX + id);
  return memorySessions.get(id) ?? null;
}

async function deleteSession(id: string): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.del(SESSION_KEY_PREFIX + id);
    await redis.srem(SESSION_SET_KEY, id);
    return;
  }
  memorySessions.delete(id);
}

/** Ends every admin session on every device. */
export async function deleteAllSessions(): Promise<void> {
  const redis = getRedis();
  if (redis) {
    const ids = await redis.smembers(SESSION_SET_KEY);
    if (ids.length > 0) await redis.del(...ids.map((id) => SESSION_KEY_PREFIX + id));
    await redis.del(SESSION_SET_KEY);
    return;
  }
  memorySessions.clear();
}

// ---------------------------------------------------------------------------
// Tokens: the cookie holds "<random session id>.<signature>".

/** The session ID in a cookie value, if its signature matches the current secret. */
function sessionIdFromToken(token: string, config: AdminConfig): string | null {
  const [id, signature, extra] = token.split(".");
  if (!id || !signature || extra !== undefined) return null;
  return safeEqual(signature, sign(id, config.secret)) ? id : null;
}

/** Starts a new session and returns the cookie value for it. */
export async function createSession(config: AdminConfig): Promise<string> {
  const id = crypto.randomBytes(32).toString("base64url");
  await saveSession(id, { email: config.email, expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000 });
  return `${id}.${sign(id, config.secret)}`;
}

/** True when the token is signed with the current secret and its session still exists, has not expired and belongs to the current admin. */
export async function verifySessionToken(token: string): Promise<boolean> {
  const config = getAdminConfig();
  if (!config) return false;
  const id = sessionIdFromToken(token, config);
  if (!id) return false;

  const session = await loadSession(id);
  return !!session && Date.now() < session.expiresAt && session.email === config.email;
}

/** Ends the session a cookie value belongs to. Unknown or forged tokens are ignored. */
export async function endSession(token: string | undefined): Promise<void> {
  const config = getAdminConfig();
  if (!token || !config) return;
  const id = sessionIdFromToken(token, config);
  if (id) await deleteSession(id);
}

/** Whether the current request has a valid admin session (server components and API routes). */
export async function getAdminSession(): Promise<boolean> {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  return token ? verifySessionToken(token) : false;
}
