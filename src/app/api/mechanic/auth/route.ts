import { NextRequest, NextResponse } from "next/server";
import {
  getMechanicPin,
  setMechanicSession,
  clearMechanicSession,
  verifyMechanicSession,
  loginWithPassword,
  isLocked,
  recordFailedAttempt,
  clearAttempts,
} from "@/lib/auth/mechanic-auth";

export async function GET() {
  const isAuth = await verifyMechanicSession();
  return NextResponse.json({ authenticated: isAuth });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // New flow: login + password (staff accounts)
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "127.0.0.1";

    // New flow: login + password (staff accounts)
    if (typeof body?.login === "string" && typeof body?.password === "string") {
      const key = body.login.toLowerCase();
      if (isLocked(key, ip)) {
        return NextResponse.json(
          { error: "Demasiados intentos fallidos. Intentá de nuevo más tarde." },
          { status: 429 }
        );
      }
      const result = await loginWithPassword(body.login, body.password);
      if (result.ok) {
        clearAttempts(key, ip);
        return NextResponse.json({ success: true, role: result.role });
      }
      recordFailedAttempt(key, ip);
      return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 });
    }

    // Backward-compatible flow: PIN (mechanic)
    const { pin } = body ?? {};
    const correctPin = getMechanicPin();
    if (correctPin === null) {
      return NextResponse.json({ error: "El acceso del taller no está disponible." }, { status: 503 });
    }
    if (pin === correctPin) {
      clearAttempts(String(pin), ip);
      await setMechanicSession();
      return NextResponse.json({ success: true });
    }

    recordFailedAttempt(String(pin), ip);
    return NextResponse.json({ error: "PIN de acceso incorrecto" }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "Error procesando autenticación" }, { status: 500 });
  }
}

export async function DELETE() {
  await clearMechanicSession();
  return NextResponse.json({ success: true });
}
