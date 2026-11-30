import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const TRACKING = "TL-26-STATUS000001";

function setup({ authenticated = true } = {}) {
  const store = new Map();
  store.set(TRACKING, {
    id: "local-1",
    tracking_id: TRACKING,
    appointment_date: "2027-01-04",
    appointment_time: "08:30",
    status: "AGENDADO",
    estimated_price_min: 65,
    estimated_price_max: 110,
    symptom_description: null,
    service: { name: "Cambio de aceite", category: "Mantenimiento" },
    vehicle: { brand: "SEAT", model: "León", year: 2020, plate: "1234ABC" },
    client: { name: "Cliente", phone: "600000001" },
  });
  const notifications = [];
  const { PATCH } = loadModule("src/app/api/mechanic/appointments/[id]/status/route.ts", {
    dependencies: {
      "next/server": { NextResponse: { json: (body, init) => Response.json(body, init) } },
      "@/lib/supabase/server": { getSupabaseServer: () => { throw new Error("no db in test"); } },
      "@/lib/store/appointments-store": { appointmentsStore: store },
      "@/lib/auth/mechanic-auth": { verifyMechanicSession: async () => authenticated },
      "@/lib/services/whatsapp-service": {
        sendWhatsAppNotification: async (payload) => {
          notifications.push(payload);
          return { success: true };
        },
      },
    },
  });
  const patch = async (body, id = TRACKING) => {
    const res = await PATCH(
      new Request("http://localhost/x", { method: "PATCH", body: typeof body === "string" ? body : JSON.stringify(body) }),
      { params: Promise.resolve({ id }) },
    );
    return { status: res.status, body: await res.json() };
  };
  return { store, notifications, patch };
}

test("unauthenticated requests are rejected and change nothing", async () => {
  const { store, notifications, patch } = setup({ authenticated: false });
  const res = await patch({ status: "LISTO" });
  assert.equal(res.status, 401);
  assert.deepEqual(res.body, { error: "No autorizado" });
  assert.equal(store.get(TRACKING).status, "AGENDADO");
  assert.equal(notifications.length, 0);
});

test("a valid change updates the status without notifying", async () => {
  const { store, notifications, patch } = setup();
  for (const status of ["EN_TALLER", "DIAGNOSTICO", "EN_REPARACION", "ENTREGADO"]) {
    const res = await patch({ status });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.whatsappNotification, null);
    assert.equal(store.get(TRACKING).status, status);
  }
  assert.equal(notifications.length, 0);
});

test("invalid or missing status is rejected and leaves data untouched", async () => {
  const { store, notifications, patch } = setup();
  for (const body of [{ status: "CANCELADO" }, {}, "not json"]) {
    const res = await patch(body);
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { error: "Estado no válido para el taller mecánico" });
  }
  assert.equal(store.get(TRACKING).status, "AGENDADO");
  assert.equal(notifications.length, 0);
});

test("LISTO sends exactly one WhatsApp notification with the final price", async () => {
  const { store, notifications, patch } = setup();
  const res = await patch({ status: "LISTO", finalPrice: 123.5 });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.whatsappNotification, { success: true });
  assert.equal(notifications.length, 1);
  assert.deepEqual(notifications[0], {
    clientName: "Cliente",
    clientPhone: "600000001",
    vehicleBrand: "SEAT",
    vehicleModel: "León",
    vehiclePlate: "1234ABC",
    serviceName: "Cambio de aceite",
    finalPrice: 123.5,
    trackingId: TRACKING,
  });
  assert.equal(store.get(TRACKING).status, "LISTO");
});

test("a non-positive final price is rejected before any change or notification", async () => {
  const { store, notifications, patch } = setup();
  const res = await patch({ status: "LISTO", finalPrice: -5 });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: "El importe final debe ser un número positivo." });
  assert.equal(store.get(TRACKING).status, "AGENDADO");
  assert.equal(notifications.length, 0);
});

test("unknown appointment returns 404 without notifying", async () => {
  const { notifications, patch } = setup();
  const res = await patch({ status: "LISTO" }, "TL-26-NOEXISTE0000");
  assert.equal(res.status, 404);
  assert.deepEqual(res.body, { error: "No se encontró la cita solicitada." });
  assert.equal(notifications.length, 0);
});
