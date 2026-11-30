import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const SECRET = "test-only-session-secret-not-for-deployment";
const { hashPassword } = loadModule("src/lib/auth/password.ts");

function setup(users) {
  let cookie;
  const queries = [];
  const auth = loadModule("src/lib/auth/mechanic-auth.ts", {
    dependencies: {
      "next/headers": {
        cookies: async () => ({
          get: () => (cookie === undefined ? undefined : { value: cookie }),
          set: (_n, v) => { cookie = v; },
          delete: () => { cookie = undefined; },
        }),
      },
      "@/lib/supabase/server": {
        getSupabaseServer: () => ({
          from: () => ({
            select: () => ({
              ilike: (_col, login) => ({
                maybeSingle: async () => {
                  queries.push(login);
                  return { data: users.find((u) => u.login.toLowerCase() === login.toLowerCase()) ?? null, error: null };
                },
              }),
            }),
          }),
        }),
      },
    },
  });
  return { auth, queries, getCookie: () => cookie, setCookie: (v) => { cookie = v; } };
}

async function fixtures() {
  return [
    { login: "dueno", password_hash: await hashPassword("clave-del-dueno-1"), role: "ADMIN", active: true },
    { login: "mecanico1", password_hash: await hashPassword("clave-mecanico-1"), role: "MECHANIC", active: true },
    { login: "baja", password_hash: await hashPassword("clave-de-baja-12"), role: "ADMIN", active: false },
  ];
}

test("staff login sets a role session; wrong password or unknown user fail without a session", async (t) => {
  process.env.MECHANIC_SESSION_SECRET = SECRET;
  process.env.MECHANIC_PIN = "1234";
  const { auth, getCookie } = setup(await fixtures());
  assert.deepEqual(await auth.loginWithPassword("dueno", "mala-clave-123"), { ok: false });
  assert.deepEqual(await auth.loginWithPassword("nadie", "clave-del-dueno-1"), { ok: false });
  assert.deepEqual(await auth.loginWithPassword("baja", "clave-de-baja-12"), { ok: false });
  assert.equal(getCookie(), undefined);

  assert.deepEqual(await auth.loginWithPassword("Dueno", "clave-del-dueno-1"), { ok: true, role: "ADMIN" });
  assert.deepEqual(await auth.getSession(), { login: "dueno", role: "ADMIN" });
  assert.equal(await auth.verifyMechanicSession(), true);
});

test("a tampered or forged v2 cookie is rejected", async () => {
  process.env.MECHANIC_SESSION_SECRET = SECRET;
  const { auth, getCookie, setCookie } = setup(await fixtures());
  await auth.loginWithPassword("mecanico1", "clave-mecanico-1");
  const issued = getCookie();
  const parts = issued.split(".");
  setCookie(issued.replace(`.MECHANIC.`, `.ADMIN.`));
  assert.equal(await auth.getSession(), null);
  setCookie(`${issued}x`);
  assert.equal(await auth.getSession(), null);
  assert.equal(parts[0], "v2");
});

test("deactivated or role-changed accounts lose access immediately", async () => {
  process.env.MECHANIC_SESSION_SECRET = SECRET;
  const users = await fixtures();
  const { auth } = setup(users);
  await auth.loginWithPassword("dueno", "clave-del-dueno-1");
  assert.equal((await auth.getSession()).role, "ADMIN");
  users[0].role = "MECHANIC";
  assert.equal(await auth.getSession(), null);
  users[0].role = "ADMIN";
  users[0].active = false;
  assert.equal(await auth.getSession(), null);
});

test("requireRole allows only listed roles", async () => {
  process.env.MECHANIC_SESSION_SECRET = SECRET;
  const { auth } = setup(await fixtures());
  assert.equal(await auth.requireRole("ADMIN"), null);
  await auth.loginWithPassword("mecanico1", "clave-mecanico-1");
  assert.equal(await auth.requireRole("ADMIN"), null);
  assert.deepEqual(await auth.requireRole("ADMIN", "MECHANIC"), { login: "mecanico1", role: "MECHANIC" });
});

test("login names with wildcard characters never reach the database", async () => {
  process.env.MECHANIC_SESSION_SECRET = SECRET;
  const { auth, queries } = setup(await fixtures());
  for (const login of ["%", "du_no", "", "a", "x".repeat(41), "dueno ", null]) {
    assert.deepEqual(await auth.loginWithPassword(login, "clave-del-dueno-1"), { ok: false });
  }
  assert.equal(queries.length, 0);
});

test("login rate limit locks the pair after 5 failures and resets on success", async () => {
  process.env.MECHANIC_SESSION_SECRET = SECRET;
  const { auth } = setup(await fixtures());
  const login = "dueno", ip = "10.0.0.1";
  assert.equal(auth.isLocked(login, ip), false);
  for (let i = 0; i < 5; i++) auth.recordFailedAttempt(login, ip);
  assert.equal(auth.isLocked(login, ip), true);
  assert.equal(auth.isLocked(login, "10.0.0.2"), false);
  auth.clearAttempts(login, ip);
  assert.equal(auth.isLocked(login, ip), false);
});
