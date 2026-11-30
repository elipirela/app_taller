import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const dbRow = {
  id: "8dc751e5-6ca6-43a3-a471-aa33c61fa701",
  name: "Cambio de Aceite y Filtro",
  category: "Mantenimiento",
  description: "Aceite nuevo",
  price_min: 65,
  price_max: 110,
  estimated_minutes: 45,
  active: true,
};

function setup({ caller = { login: "dueno", role: "ADMIN" } } = {}) {
  const requireRole = async (allowed) => (allowed.includes(caller.role) ? caller : null);
  const supabase = {
    from: () => ({
      select: () => ({ eq: () => ({ order: async () => ({ data: [dbRow], error: null }) }) }),
      insert: (row) => ({ select: () => ({ single: async () => ({ data: { ...row, id: dbRow.id }, error: null }) }) }),
      update: (row) => ({ eq: () => ({ select: () => ({ single: async () => ({ data: { ...row, id: dbRow.id }, error: null }) }) }) }),
      delete: (id) => ({ eq: () => Promise.resolve({ data: { id }, error: null }) }),
    }),
  };
  const deps = {
    "next/server": { NextResponse: { json: (b, i) => Response.json(b, i) } },
    "@/lib/auth/mechanic-auth": { requireRole },
    "@/lib/supabase/server": { getSupabaseServer: () => supabase },
    "@/lib/constants/services": { DEFAULT_SERVICES: [] },
  };
  const { GET, POST } = loadModule("src/app/api/services/route.ts", { dependencies: deps });
  const { PATCH, DELETE } = loadModule("src/app/api/services/[id]/route.ts", { dependencies: deps });
  const post = (body) => POST(new Request("http://localhost/api/services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }));
  const patch = (id, body) => PATCH(new Request(`http://localhost/api/services/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }), { params: Promise.resolve({ id }) });
  const del = (id) => DELETE(new Request(`http://localhost/api/services/${id}`, { method: "DELETE" }), { params: Promise.resolve({ id }) });
  return { GET, post, patch, del };
}

test("GET /api/services is public and returns the active catalog", async () => {
  const { GET } = setup();
  const res = await GET();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { services: [dbRow], source: "database" });
});

test("POST /api/services creates a service when the caller is ADMIN", async () => {
  const { post } = setup();
  const res = await post({ name: "Cambio de Suspensión", category: "Suspensión", description: "Amortiguadores nuevos", price_min: 200, price_max: 410, estimated_minutes: 120, active: true });
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { success: true, service: { name: "Cambio de Suspensión", category: "Suspensión", description: "Amortiguadores nuevos", price_min: 200, price_max: 410, estimated_minutes: 120, active: true, id: dbRow.id } });
});

test("POST /api/services rejects a price range where min exceeds max", async () => {
  const { post } = setup();
  const res = await post({ name: "X", category: "Y", price_min: 200, price_max: 100, estimated_minutes: 30, active: true });
  assert.equal(res.status, 400);
});

test("POST /api/services requires ADMIN; a MECHANIC is refused", async () => {
  const { post } = setup({ caller: { login: "m1", role: "MECHANIC" } });
  const res = await post({ name: "X", category: "Y", price_min: 1, price_max: 2, estimated_minutes: 30, active: true });
  assert.equal(res.status, 403);
});

test("PATCH /api/services/:id requires ADMIN and updates the service", async () => {
  const { patch } = setup();
  const res = await patch(dbRow.id, { name: "Cambio de Aceite y Filtro Premium" });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).service.name, "Cambio de Aceite y Filtro Premium");
});

test("DELETE /api/services/:id requires ADMIN", async () => {
  const { del } = setup({ caller: { login: "m1", role: "MECHANIC" } });
  const res = await del(dbRow.id);
  assert.equal(res.status, 403);
});