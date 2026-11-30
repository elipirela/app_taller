import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const payload = {
  clientName: "Cliente", clientPhone: "600000001", vehicleBrand: "SEAT", vehicleModel: "León",
  vehiclePlate: "1234ABC", serviceName: "Aceite", finalPrice: 80, trackingId: "TL-26-TEST",
};

function setup(secretEnv) {
  const sent = [];
  const previous = process.env.WHATSAPP_INTERNAL_SECRET;
  if (secretEnv === undefined) delete process.env.WHATSAPP_INTERNAL_SECRET;
  else process.env.WHATSAPP_INTERNAL_SECRET = secretEnv;
  const { POST } = loadModule("src/app/api/webhooks/whatsapp/route.ts", {
    dependencies: {
      "next/server": { NextResponse: { json: (b, i) => Response.json(b, i) } },
      "@/lib/services/whatsapp-service": { sendWhatsAppNotification: async (p) => { sent.push(p); return { success: true }; } },
    },
  });
  const call = async (headers, body = payload) => {
    const res = await POST(new Request("http://localhost/api/webhooks/whatsapp", { method: "POST", headers, body: JSON.stringify(body) }));
    return { status: res.status, body: await res.json() };
  };
  return { sent, call, restore: () => { if (previous === undefined) delete process.env.WHATSAPP_INTERNAL_SECRET; else process.env.WHATSAPP_INTERNAL_SECRET = previous; } };
}

test("fails closed with 503 when the internal secret is not configured", async (t) => {
  const { sent, call, restore } = setup(undefined);
  t.after(restore);
  const res = await call({ "x-webhook-secret": "anything" });
  assert.equal(res.status, 503);
  assert.deepEqual(res.body, { error: "Webhook no disponible." });
  assert.equal(sent.length, 0);
});

test("rejects missing or wrong secret with 401 and sends nothing", async (t) => {
  const { sent, call, restore } = setup("correct-secret-value");
  t.after(restore);
  for (const headers of [{}, { "x-webhook-secret": "wrong" }, { "x-webhook-secret": "correct-secret-valuE" }]) {
    const res = await call(headers);
    assert.equal(res.status, 401);
    assert.deepEqual(res.body, { error: "No autorizado" });
  }
  assert.equal(sent.length, 0);
});

test("authorized call with missing fields returns 400 and sends nothing", async (t) => {
  const { sent, call, restore } = setup("correct-secret-value");
  t.after(restore);
  const res = await call({ "x-webhook-secret": "correct-secret-value" }, { clientName: "x" });
  assert.equal(res.status, 400);
  assert.equal(sent.length, 0);
});

test("authorized call sends exactly one notification", async (t) => {
  const { sent, call, restore } = setup("correct-secret-value");
  t.after(restore);
  const res = await call({ "x-webhook-secret": "correct-secret-value" });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { success: true, result: { success: true } });
  assert.deepEqual(sent, [payload]);
});
