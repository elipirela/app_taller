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
  const config = getConfig();
  if (!config) return false;
  const token = (await cookies()).get(MECHANIC_SESSION_COOKIE)?.value;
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
