import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

function setup({ dbResult, demo = false, production = true }) {
  const keys = ["ENABLE_DEMO_DATA", "NODE_ENV"];
  const previous = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  if (demo) process.env.ENABLE_DEMO_DATA = "true"; else delete process.env.ENABLE_DEMO_DATA;
  process.env.NODE_ENV = production ? "production" : "development";
  const restore = () => keys.forEach((k) => (previous[k] === undefined ? delete process.env[k] : (process.env[k] = previous[k])));
  const store = new Map();
  const { GET } = loadModule("src/app/api/mechanic/appointments/route.ts", {
    dependencies: {
      "next/server": { NextResponse: { json: (b, i) => Response.json(b, i) } },
      "@/lib/supabase/server": {
        getSupabaseServer: () => ({ from: () => ({ select: () => ({ order: async () => dbResult }) }) }),
      },
      "@/lib/store/appointments-store": { appointmentsStore: store },
      "@/lib/auth/mechanic-auth": { verifyMechanicSession: async () => true },
    },
  });
  return { GET, store, restore };
}

test("database failure returns 503, not demo or empty data", async (t) => {
  const { GET, store, restore } = setup({ dbResult: { data: null, error: { message: "down" } } });
  t.after(restore);
  const res = await GET();
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: "No se pudieron cargar las citas." });
  assert.equal(store.size, 0);
});

test("an empty database yields an empty list in production, never demo vehicles", async (t) => {
  const { GET, store, restore } = setup({ dbResult: { data: [], error: null }, demo: true });
  t.after(restore);
  const res = await GET();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { appointments: [] });
  assert.equal(store.size, 0);
});

test("demo vehicles appear only outside production with ENABLE_DEMO_DATA=true", async (t) => {
  const { GET, restore } = setup({ dbResult: { data: [], error: null }, demo: true, production: false });
  t.after(restore);
  const body = await (await GET()).json();
  assert.equal(body.appointments.length, 4);
});
