export interface WhatsAppNotificationPayload {
  clientName: string;
  clientPhone: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehiclePlate: string;
  serviceName: string;
  finalPrice: number;
  trackingId: string;
}

export interface WhatsAppNotificationResult {
  success: boolean;
  messageId: string;
  timestamp: string;
  dispatchedInMs: number;
  messageContent: string;
  directWhatsAppUrl: string;
}

export function formatWhatsAppMessage(payload: WhatsAppNotificationPayload): string {
  return `🚗 *¡Buenas noticias, ${payload.clientName}! Tu coche ya está terminado.*

En *AutoPro Taller* hemos completado los trabajos en tu vehículo:
• *Vehículo:* ${payload.vehicleBrand} ${payload.vehicleModel} (${payload.vehiclePlate.toUpperCase()})
• *Servicio:* ${payload.serviceName}
• *Importe final:* ${payload.finalPrice.toFixed(2)} € (IVA incluido)

📍 *Punto de recogida:* Polígono Las Palmeras, Nave 14
🕒 *Horario de taller:* Lunes a Viernes de 08:30 a 18:30 h
🔗 *Consulta tu ficha técnica y garantía:* https://autoprotaller.com/t/${payload.trackingId}

¡Puedes pasar a recepcionarlo cuando desees! Si tienes cualquier duda, responde directamente a este mensaje.`;
}

export async function sendWhatsAppNotification(
  payload: WhatsAppNotificationPayload
): Promise<WhatsAppNotificationResult> {
  const startTime = Date.now();
  const messageContent = formatWhatsAppMessage(payload);
  
  // Normalizar número telefónico
  let cleanPhone = payload.clientPhone.replace(/\D/g, "");
  if (cleanPhone.length === 9) {
    cleanPhone = "34" + cleanPhone; // Prefijo España por defecto si tiene 9 dígitos
  }

  const directWhatsAppUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    messageContent
  )}`;

  // Simulación y webhook interno (compatible con Twilio/Meta Cloud API)
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: cleanPhone,
          message: messageContent,
          trackingId: payload.trackingId,
        }),
      });
    } catch (err) {
      console.warn("Aviso: Fallo enviando a WHATSAPP_WEBHOOK_URL externa:", err);
    }
  }

  const dispatchedInMs = Date.now() - startTime;

  return {
    success: true,
    messageId: `wa_msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    dispatchedInMs,
    messageContent,
    directWhatsAppUrl,
  };
}
