import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatWhatsAppMessage,
  sendWhatsAppNotification,
} from "../src/lib/services/whatsapp-service";

describe("Outcome 2 — Servicio de WhatsApp ('Coche Listo')", () => {
  it("formatea el mensaje con cliente, vehículo, matrícula, servicio, importe y tracking", () => {
    const msg = formatWhatsAppMessage({
      clientName: "Carlos García",
      clientPhone: "612345678",
      vehicleBrand: "SEAT",
      vehicleModel: "León",
      vehiclePlate: "1234abc",
      serviceName: "Pastillas de Freno Delanteras",
      finalPrice: 125.5,
      trackingId: "TL-26-TEST12345678",
    });

    assert.ok(msg.includes("Carlos García"));
    assert.ok(msg.includes("SEAT León (1234ABC)"));
    assert.ok(msg.includes("Pastillas de Freno Delanteras"));
    assert.ok(msg.includes("125.50 €"));
    assert.ok(msg.includes("Polígono Las Palmeras, Nave 14"));
    assert.ok(msg.includes("TL-26-TEST12345678"));
  });

  it("normaliza teléfono español de 9 dígitos y genera enlace wa.me en < 15s", async () => {
    const result = await sendWhatsAppNotification({
      clientName: "Laura Martínez",
      clientPhone: "678 901 234",
      vehicleBrand: "Toyota",
      vehicleModel: "Corolla",
      vehiclePlate: "9876MNB",
      serviceName: "Cambio de Aceite y Filtro",
      finalPrice: 89,
      trackingId: "TL-26-WA9876543210",
    });

    assert.equal(result.success, true);
    assert.ok(result.dispatchedInMs < 15000);
    assert.ok(result.directWhatsAppUrl.startsWith("https://wa.me/34678901234?text="));
    assert.ok(result.messageId.startsWith("wa_msg_"));
  });
});
