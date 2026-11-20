import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import ts from "typescript";

const requireDependency = createRequire(import.meta.url);
const route = new URL("../src/app/api/tracking/[id]/route.ts", import.meta.url);
const { outputText } = ts.transpileModule(readFileSync(route, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

function lookup(data) {
  const exports = {};
  const dependencies = {
    "@/lib/supabase/server": {
      getSupabaseServer: () => ({
        from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data }) }) }) }),
      }),
    },
    "@/lib/store/appointments-store": { appointmentsStore: new Map() },
  };
  new Function("exports", "require", outputText)(exports, (name) => dependencies[name] ?? requireDependency(name));
  return exports.GET(new Request("http://localhost/api/tracking/TL-26-TEST"), {
    params: Promise.resolve({ id: "TL-26-TEST" }),
  });
}

test("public tracking only returns the tracking code and repair status", async () => {
  const response = await lookup({
    tracking_id: "TL-26-TEST",
    status: "LISTO",
    client: { name: "Test customer", phone: "600000001" },
    vehicle: { plate: "1234ABC" },
    symptom_description: "Private notes",
    estimated_price_min: 40,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { appointment: { tracking_id: "TL-26-TEST", status: "LISTO" } });
});

test("unknown tracking codes still return 404", async () => {
  const response = await lookup(null);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "No se encontró ninguna cita con ese código de seguimiento." });
});
