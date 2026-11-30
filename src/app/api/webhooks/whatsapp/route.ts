import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  sendWhatsAppNotification,
  WhatsAppNotificationPayload,
} from "@/lib/services/whatsapp-service";

function hasValidSecret(req: NextRequest, expected: string): boolean {
  const provided = Buffer.from(req.headers.get("x-webhook-secret") ?? "");
  const wanted = Buffer.from(expected);
  return provided.length === wanted.length && timingSafeEqual(provided, wanted);
}

export async function POST(req: NextRequest) {
  const secret = process.env.WHATSAPP_INTERNAL_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook no disponible." }, { status: 503 });
  }
  if (!hasValidSecret(req, secret)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const payload: WhatsAppNotificationPayload = await req.json();

    if (!payload.clientPhone || !payload.clientName || !payload.trackingId) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios para enviar la notificación de WhatsApp" },
        { status: 400 }
      );
    }

    const result = await sendWhatsAppNotification(payload);

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("Error en webhook de WhatsApp:", error);
    return NextResponse.json(
      { error: "Error interno procesando notificación de WhatsApp" },
      { status: 500 }
    );
  }
}
