import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./helpers/load-module.mjs";

const { hashPassword, verifyPassword } = loadModule("src/lib/auth/password.ts");

test("a hashed password verifies and a wrong one does not", async () => {
  const stored = await hashPassword("clave-segura-123");
  assert.match(stored, /^scrypt\$16384\$8\$1\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/);
  assert.equal(await verifyPassword("clave-segura-123", stored), true);
  assert.equal(await verifyPassword("clave-segura-124", stored), false);
});

test("the same password hashes differently each time (random salt)", async () => {
  assert.notEqual(await hashPassword("clave-segura-123"), await hashPassword("clave-segura-123"));
});

test("short passwords are rejected with the exact message", async () => {
  await assert.rejects(() => hashPassword("corta"), { message: "La contraseña debe tener al menos 10 caracteres." });
});

test("malformed stored values and bad input never throw, just fail", async () => {
  const stored = await hashPassword("clave-segura-123");
  for (const bad of ["", "plain", "scrypt$x$y", "scrypt$16384$8$1$!!$!!", null, undefined, 42]) {
    assert.equal(await verifyPassword("clave-segura-123", bad), false);
  }
  for (const pw of ["", null, undefined, 42]) {
    assert.equal(await verifyPassword(pw, stored), false);
  }
});
