import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInThisContext } from "node:vm";
import ts from "typescript";

const route = new URL("../src/app/api/appointments/route.ts", import.meta.url);
const requireRouteDependency = createRequire(route);
const { outputText } = ts.transpileModule(readFileSync(route, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const loadRoute = runInThisContext(`(function(exports, require, console) { ${outputText}\n})`, {
  filename: route.pathname,
});

const trackingId = "TL-26-TEST";
const payload = {
  vehicle: { brand: "SEAT", model: "León", year: 2020, plate: "1234 ABC" },
  service: {
    serviceId: "service-id",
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

function requestBooking(appointmentResult) {
  const exports = {};
  const dependencies = {
    "@/lib/supabase/server": {
      getSupabaseServer: () => ({
        from(table) {
          if (table === "appointments") {
            return { insert: () => ({ select: () => ({ single: async () => appointmentResult }) }) };
          }
          assert.ok(["clients", "vehicles", "service_catalog"].includes(table));
          return {
            select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: table } }) }) }),
          };
        },
      }),
    },
    "@/lib/utils": { generateTrackingId: () => trackingId },
    "@/lib/store/appointments-store": { appointmentsStore: new Map() },
  };
  loadRoute(exports, (name) => dependencies[name] ?? requireRouteDependency(name), {
    warn() {},
    error() {},
  });
  return exports.POST(new Request("http://localhost/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }));
}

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
  const response = await requestBooking({ data: { id: "saved-id" }, error: null });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    success: true,
    trackingId,
    appointmentId: "saved-id",
    dbSaved: true,
    summary: {
      vehicle: "SEAT León (2020) - 1234 ABC",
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
