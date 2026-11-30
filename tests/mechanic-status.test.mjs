import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const TRACKING = "TL-26-STATUS000001";
const row = (status) => ({
  id: "11111111-1111-4111-8111-111111111111",
  tracking_id: TRACKING,
  appointment_date: "2027-01-04",
  appointment_time: "08:30:00",
  status,
  estimated_price_min: 65,
  estimated_price_max: 110,
  symptom_description: null,
  service: { name: "Cambio de aceite", category: "Mantenimiento" },
  vehicle: { brand: "SEAT", model: "León", year: 2020, plate: "1234ABC" },
  client: { name: "Cliente", phone: "600000001" },
});

// result: function(updatePayload) -> { data, error }
function setup({ authenticated = true, result = (p) => ({ data: row(p.status), error: null }) } = {}) {
  const store = new Map();
  const notifications = [];
  const updates = [];
  const { PATCH } = loadModule("src/app/api/mechanic/appointments/[id]/status/route.ts", {
    dependencies: {
      "next/server": { NextResponse: { json: (body, init) => Response.json(body, init) } },
      "@/lib/supabase/server": {
        getSupabaseServer: () => ({
          from: () => ({
            update: (payload) => {
              updates.push(payload);
              return { eq: () => ({ select: () => ({ maybeSingle: async () => result(payload) }) }) };
            },
          }),
        }),
      },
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
  return { store, notifications, updates, patch };
}

test("unauthenticated requests are rejected and change nothing", async () => {
  const { updates, notifications, patch } = setup({ authenticated: false });
  const res = await patch({ status: "LISTO" });
  assert.equal(res.status, 401);
  assert.deepEqual(res.body, { error: "No autorizado" });
  assert.equal(updates.length, 0);
  assert.equal(notifications.length, 0);
});

test("a valid change is persisted in the database without notifying", async () => {
  const { updates, notifications, patch } = setup();
  for (const status of ["EN_TALLER", "DIAGNOSTICO", "EN_REPARACION", "ENTREGADO"]) {
    const res = await patch({ status });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.appointment.status, status);
    assert.equal(res.body.whatsappNotification, null);
  }
  assert.deepEqual(updates.map((u) => u.status), ["EN_TALLER", "DIAGNOSTICO", "EN_REPARACION", "ENTREGADO"]);
  assert.equal(notifications.length, 0);
});

test("invalid or missing status is rejected before touching the database", async () => {
  const { updates, notifications, patch } = setup();
  for (const body of [{ status: "CANCELADO" }, {}, "not json"]) {
    const res = await patch(body);
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { error: "Estado no válido para el taller mecánico" });
  }
  assert.equal(updates.length, 0);
  assert.equal(notifications.length, 0);
});

test("LISTO persists the final price and sends exactly one WhatsApp notification", async () => {
  const { updates, notifications, patch } = setup();
  const res = await patch({ status: "LISTO", finalPrice: 123.5 });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.whatsappNotification, { success: true });
  assert.deepEqual(updates, [{ status: "LISTO", estimated_price_max: 123.5 }]);
  assert.equal(notifications.length, 1);
  assert.deepEqual(notifications[0], {
    clientName: "Cliente", clientPhone: "600000001", vehicleBrand: "SEAT", vehicleModel: "León",
    vehiclePlate: "1234ABC", serviceName: "Cambio de aceite", finalPrice: 123.5, trackingId: TRACKING,
  });
});

test("a non-positive final price is rejected before any change or notification", async () => {
  const { updates, notifications, patch } = setup();
  const res = await patch({ status: "LISTO", finalPrice: -5 });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: "El importe final debe ser un número positivo." });
  assert.equal(updates.length, 0);
  assert.equal(notifications.length, 0);
});

test("no matching row returns 404 and never notifies", async () => {
  const { notifications, patch } = setup({ result: () => ({ data: null, error: null }) });
  const res = await patch({ status: "LISTO" });
  assert.equal(res.status, 404);
  assert.deepEqual(res.body, { error: "No se encontró la cita solicitada." });
  assert.equal(notifications.length, 0);
});

test("a database error returns 503 and never notifies or reports success", async () => {
  const { notifications, store, patch } = setup({ result: () => ({ data: null, error: { message: "down" } }) });
  const res = await patch({ status: "LISTO" });
  assert.equal(res.status, 503);
  assert.deepEqual(res.body, { error: "No se pudo actualizar la cita. Intentá nuevamente." });
  assert.equal(notifications.length, 0);
  assert.equal(store.size, 0);
});

test("an identifier that is neither UUID nor tracking code is 404 without querying", async () => {
  const { updates, patch } = setup();
  const res = await patch({ status: "LISTO" }, "demo-1");
  assert.equal(res.status, 404);
  assert.equal(updates.length, 0);
});
