import { NextRequest, NextResponse } from "next/server";
import {
  sendWhatsAppNotification,
  WhatsAppNotificationPayload,
} from "@/lib/services/whatsapp-service";

export async function POST(req: NextRequest) {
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
