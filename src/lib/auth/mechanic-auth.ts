import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const MECHANIC_SESSION_COOKIE = "autopro_mechanic_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;

function getConfig() {
  const pin = process.env.MECHANIC_PIN;
  const secret = process.env.MECHANIC_SESSION_SECRET;
  return pin && /^\d{4}$/.test(pin) && secret && secret.trim().length >= 32
    ? { pin, secret }
    : null;
}

export function getMechanicPin(): string | null {
  return getConfig()?.pin ?? null;
}

function sign(expires: string, config: NonNullable<ReturnType<typeof getConfig>>) {
  return createHmac("sha256", config.secret)
    .update(`mechanic:v1:${config.pin}:${expires}`)
    .digest("base64url");
}

export async function verifyMechanicSession(): Promise<boolean> {
  const token = (await cookies()).get(MECHANIC_SESSION_COOKIE)?.value;
  if (token?.startsWith("v2.")) return (await getSession()) !== null;
  const config = getConfig();
  if (!config) return false;
  const match = token?.match(/^v1\.(\d{1,12})\.([\w-]{43})$/);
  if (!match) return false;
  const [, expires, signature] = match;
  if (Number(expires) <= Math.floor(Date.now() / 1000)) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(sign(expires, config)));
}

export async function setMechanicSession(): Promise<void> {
  const config = getConfig();
  if (!config) throw new Error("Mechanic authentication is not configured.");
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const cookieStore = await cookies();
  cookieStore.set(MECHANIC_SESSION_COOKIE, `v1.${expires}.${sign(expires, config)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearMechanicSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(MECHANIC_SESSION_COOKIE);
}

// ---------------------------------------------------------------------------
// Staff accounts (login + password) with roles. Cookie format:
//   v2.<expires>.<ROLE>.<loginBase64Url>.<signature>
// The signature covers expiry, role and login; every request is re-checked
// against staff_users so deactivating or demoting an account takes effect at once.
// ---------------------------------------------------------------------------
export type StaffRole = "ADMIN" | "MECHANIC";
export interface StaffSession {
  login: string;
  role: StaffRole;
}

const LOGIN_PATTERN = /^[A-Za-z0-9.-]{3,40}$/;
const V2_PATTERN = /^v2\.(\d{1,12})\.(ADMIN|MECHANIC)\.([\w-]{4,60})\.([\w-]{43})$/;

function getSecret(): string | null {
  const secret = process.env.MECHANIC_SESSION_SECRET?.trim();
  return secret && secret.length >= 32 ? secret : null;
}

function signStaff(secret: string, expires: string, role: string, login: string) {
  return createHmac("sha256", secret).update(`staff:v2:${expires}:${role}:${login}`).digest("base64url");
}

async function findStaff(login: string) {
  const { getSupabaseServer } = await import("@/lib/supabase/server");
  const { data, error } = await getSupabaseServer()
    .from("staff_users")
    .select("login, password_hash, role, active")
    .ilike("login", login)
    .maybeSingle();
  return error ? null : (data as { login: string; password_hash: string; role: StaffRole; active: boolean } | null);
}

// Verified against this when the account does not exist, so timing does not reveal valid logins.
let dummyHash: Promise<string> | undefined;

export async function loginWithPassword(
  login: unknown,
  password: unknown
): Promise<{ ok: true; role: StaffRole } | { ok: false }> {
  const secret = getSecret();
  if (!secret || typeof login !== "string" || !LOGIN_PATTERN.test(login) || typeof password !== "string") {
    return { ok: false };
  }
  const { hashPassword, verifyPassword } = await import("@/lib/auth/password");
  const user = await findStaff(login);
  dummyHash ??= hashPassword("dummy-password-for-timing");
  const valid = await verifyPassword(password, user?.password_hash ?? (await dummyHash));
  if (!user || !user.active || !valid) return { ok: false };

  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const canonical = user.login.toLowerCase();
  const encoded = Buffer.from(canonical).toString("base64url");
  (await cookies()).set(
    MECHANIC_SESSION_COOKIE,
    `v2.${expires}.${user.role}.${encoded}.${signStaff(secret, expires, user.role, canonical)}`,
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_SECONDS,
    }
  );
  return { ok: true, role: user.role };
}

/** Current staff session (v2 cookie, re-validated against the database), or null. */
export async function getSession(): Promise<StaffSession | null> {
  const secret = getSecret();
  if (!secret) return null;
  const token = (await cookies()).get(MECHANIC_SESSION_COOKIE)?.value;
  const match = token?.match(V2_PATTERN);
  if (!match) return null;
  const [, expires, role, encoded, signature] = match;
  if (Number(expires) <= Math.floor(Date.now() / 1000)) return null;
  const login = Buffer.from(encoded, "base64url").toString();
  if (!LOGIN_PATTERN.test(login)) return null;
  const expected = Buffer.from(signStaff(secret, expires, role, login));
  const provided = Buffer.from(signature);
  if (expected.length !== provided.length || !timingSafeEqual(provided, expected)) return null;

  const user = await findStaff(login);
  if (!user || !user.active || user.role !== role) return null;
  return { login, role: user.role };
}

/** Returns the session when its role is allowed, otherwise null. */
export async function requireRole(...roles: StaffRole[]): Promise<StaffSession | null> {
  const session = await getSession();
  return session && roles.includes(session.role) ? session : null;
}

// ---------------------------------------------------------------------------
// Login-rate limiting (in-memory, per login + IP). Keeps failures for 15 min.
// After 5 failed attempts the login is blocked for 15 min.
// ---------------------------------------------------------------------------
const attempts = new Map<string, { count: number; until: number }>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

function attemptKey(login: string, ip: string) { return `${login}:${ip}`; }

export function recordFailedAttempt(login: string, ip: string): void {
  const key = attemptKey(login, ip);
  const now = Date.now();
  const entry = attempts.get(key);
  if (entry && entry.until > now) {
    entry.count += 1;
  } else {
    attempts.set(key, { count: 1, until: now + LOCKOUT_MS });
  }
}

export function isLocked(login: string, ip: string): boolean {
  const key = attemptKey(login, ip);
  const entry = attempts.get(key);
  return !!(entry && entry.count >= MAX_ATTEMPTS && entry.until > Date.now());
}

export function clearAttempts(login: string, ip: string): void {
  attempts.delete(attemptKey(login, ip));
}

/** Called once at startup to seed the first ADMIN if staff_users is empty. */
export async function bootstrapAdmin(): Promise<void> {
  const user = process.env.ADMIN_BOOTSTRAP_USER;
  const pass = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!user || !pass) return;
  const secret = getSecret();
  if (!secret) return;
  try {
    const { getSupabaseServer } = await import("@/lib/supabase/server");
    const { data, error } = await getSupabaseServer()
      .from("staff_users")
      .select("id")
      .limit(1)
      .maybeSingle();
    if (error || data) return; // already has rows
    const { hashPassword } = await import("@/lib/auth/password");
    const hash = await hashPassword(pass);
    await getSupabaseServer()
      .from("staff_users")
      .insert({ login: user.toLowerCase(), password_hash: hash, role: "ADMIN", active: true });
    console.log(`[bootstrap] ADMIN user "${user}" created`);
  } catch (e) {
    console.warn("[bootstrap] could not create ADMIN:", e);
  }
}
