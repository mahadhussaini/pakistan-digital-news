import { cookies } from "next/headers";
import crypto from "crypto";

export const ADMIN_COOKIE_NAME = "sgtv_admin_session";
const SESSION_DAYS = 7;

interface AdminConfig {
  email: string;
  password: string;
  secret: string;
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

function sign(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

/** Creates a signed session token: base64url(payload).signature */
export function generateSessionToken(config: AdminConfig): string {
  const payload = Buffer.from(
    JSON.stringify({ email: config.email, expiresAt: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000 })
  ).toString("base64url");
  return `${payload}.${sign(payload, config.secret)}`;
}

/** True when the token was signed with the current secret, has not expired, and belongs to the current admin. */
export function verifySessionToken(token: string): boolean {
  const config = getAdminConfig();
  if (!config) return false;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return false;
  if (!safeEqual(signature, sign(payload, config.secret))) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    return typeof data.expiresAt === "number" && Date.now() < data.expiresAt && data.email === config.email;
  } catch {
    return false;
  }
}

/** Whether the current request has a valid admin session (server components and API routes). */
export async function getAdminSession(): Promise<boolean> {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  return token ? verifySessionToken(token) : false;
}

export const SESSION_MAX_AGE_SECONDS = SESSION_DAYS * 24 * 60 * 60;
