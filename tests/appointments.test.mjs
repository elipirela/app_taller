import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const trackingId = "TL-26-TEST";
const payload = {
  vehicle: { brand: "SEAT", model: "León", year: 2020, plate: "1234 ABC" },
  service: {
    serviceId: "8dc751e5-6ca6-43a3-a471-aa33c61fa701",
    serviceName: "Cambio de aceite",
    category: "Mantenimiento",
    priceMin: 65,
    priceMax: 110,
  },
  booking: {
    clientName: "Cliente de prueba",
    clientPhone: "600000001",
    date: "2027-01-04",
    time: "08:30",
  },
};

function requestBooking(appointmentResult, { useRealTracking = false, onInsert = () => {} } = {}) {
  const dependencies = {
    "@/lib/supabase/server": {
      getSupabaseServer: () => ({
        async rpc(name, row) {
          assert.equal(name, "book_reception");
          onInsert({ tracking_id: row.p_tracking });
          return appointmentResult;
        },
      }),
    },
  };
  // When real tracking is requested, leave "@/lib/tracking-id" unmocked so the
  // helper transpiles and loads the real src/lib/tracking-id module.
  if (!useRealTracking) {
    dependencies["@/lib/tracking-id"] = { generateTrackingId: () => trackingId };
  }
  const { POST } = loadModule("src/app/api/appointments/route.ts", { dependencies });
  return POST(new Request("http://localhost/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }));
}

test("new bookings persist and return the same longer tracking code", async () => {
  let stored;
  const response = await requestBooking({ data: { id: "saved-id", name: "Cambio de aceite", category: "Mantenimiento", price_min: 65, price_max: 110 }, error: null }, {
    useRealTracking: true,
    onInsert: (row) => { stored = row.tracking_id; },
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.match(result.trackingId, /^TL-\d{2}-[A-HJ-NP-Z2-9]{12}$/);
  assert.equal(result.trackingId, stored);
});

test("POST /api/appointments never confirms a rejected insert", async () => {
  const response = await requestBooking({ data: null, error: { code: "PGRST205" } });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    error: "No se pudo guardar la cita. Intentá nuevamente más tarde.",
  });
});

test("POST /api/appointments reports an occupied reception slot without confirming it", async () => {
  const response = await requestBooking({
    data: null,
    error: { code: "23505", message: 'duplicate key value violates unique constraint "appointments_active_slot_unique"' },
  });
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { error: "Ese horario ya no está disponible. Elegí otro." });
});

test("POST /api/appointments confirms a persisted appointment with its real ID", async () => {
  const response = await requestBooking({ data: { id: "saved-id", name: "Cambio de aceite", category: "Mantenimiento", price_min: 65, price_max: 110 }, error: null });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    success: true,
    trackingId,
    appointmentId: "saved-id",
    dbSaved: true,
    summary: {
      vehicle: "SEAT León (2020) - 1234ABC",
      service: "Cambio de aceite",
      category: "Mantenimiento",
      priceMin: 65,
      priceMax: 110,
      date: "2027-01-04",
      time: "08:30",
      clientName: "Cliente de prueba",
      clientPhone: "600000001",
    },
  });
});