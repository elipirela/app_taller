import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const pad = (n) => String(n).padStart(2, "0");
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Next date (strictly in the future) falling on the given weekday (0=Sun).
function futureWeekday(weekday) {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  while (d.getDay() !== weekday) d.setDate(d.getDate() + 1);
  return fmt(d);
}

async function getSlots(date, booked = []) {
  const queries = [];
  const { GET } = loadModule("src/app/api/slots/route.ts", {
    dependencies: {
      "next/server": { NextResponse: { json: (body, init) => Response.json(body, init) } },
      "@/lib/supabase/server": {
        getSupabaseServer: () => ({
          from: () => ({
            select: () => ({
              eq: (...a) => ({
                neq: async (...b) => {
                  queries.push([a, b]);
                  return { data: booked.map((t) => ({ appointment_time: `${t}:00` })) };
                },
              }),
            }),
          }),
        }),
      },
    },
  });
  const res = await GET(new Request(`http://localhost/api/slots${date === null ? "" : `?date=${date}`}`));
  return { status: res.status, body: await res.json(), queries };
}

const times = (body) => body.slots.map((s) => s.time);

test("weekday offers the full workshop schedule, all free", async () => {
  const { status, body } = await getSlots(futureWeekday(2));
  assert.equal(status, 200);
  assert.equal(body.closed, false);
  assert.deepEqual(times(body), ["08:30", "09:30", "10:30", "11:30", "12:30", "15:00", "16:00", "17:00", "18:00"]);
  assert.ok(body.slots.every((s) => s.available));
});

test("saturday is half day (08:30-11:30 only)", async () => {
  const { body } = await getSlots(futureWeekday(6));
  assert.deepEqual(times(body), ["08:30", "09:30", "10:30", "11:30"]);
});

test("sunday is closed with no slots", async () => {
  const date = futureWeekday(0);
  const { status, body } = await getSlots(date);
  assert.equal(status, 200);
  assert.deepEqual(body, { date, closed: true, message: "El taller permanece cerrado los domingos.", slots: [] });
});

test("past dates are closed and never query the database", async () => {
  const { status, body, queries } = await getSlots("2000-01-03");
  assert.equal(status, 200);
  assert.deepEqual(body, { date: "2000-01-03", closed: true, message: "No es posible agendar citas en fechas pasadas.", slots: [] });
  assert.equal(queries.length, 0);
});

test("booked hours are marked unavailable and cancelled ones are excluded by the query", async () => {
  const date = futureWeekday(3);
  const { body, queries } = await getSlots(date, ["09:30", "15:00"]);
  assert.deepEqual(body.slots.filter((s) => !s.available).map((s) => s.time), ["09:30", "15:00"]);
  assert.deepEqual(queries[0], [["appointment_date", date], ["status", "CANCELADO"]]);
});

test("malformed or impossible dates return 400", async () => {
  for (const [input, error] of [
    [null, "Fecha inválida. Usa el formato YYYY-MM-DD."],
    ["01-02-2027", "Fecha inválida. Usa el formato YYYY-MM-DD."],
    ["2027-02-30", "La fecha indicada no es válida."],
  ]) {
    const { status, body, queries } = await getSlots(input);
    assert.equal(status, 400, String(input));
    assert.deepEqual(body, { error });
    assert.equal(queries.length, 0);
  }
});
