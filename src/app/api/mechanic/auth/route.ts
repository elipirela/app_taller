import { NextRequest, NextResponse } from "next/server";
import {
  getMechanicPin,
  setMechanicSession,
  clearMechanicSession,
  verifyMechanicSession,
} from "@/lib/auth/mechanic-auth";

export async function GET() {
  const isAuth = await verifyMechanicSession();
  return NextResponse.json({ authenticated: isAuth });
}

export async function POST(req: NextRequest) {
  try {
    const { pin } = await req.json();
    const correctPin = getMechanicPin();

    if (correctPin === null) {
      return NextResponse.json(
        { error: "El acceso del taller no está disponible." },
        { status: 503 }
      );
    }

    if (pin === correctPin) {
      await setMechanicSession();
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: "PIN de acceso incorrecto" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "Error procesando autenticación" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  await clearMechanicSession();
  return NextResponse.json({ success: true });
}
