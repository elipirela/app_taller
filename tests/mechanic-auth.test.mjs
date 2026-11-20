import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';

const requireDependency = createRequire(import.meta.url);
function load(path, dependencies) {
  const { outputText } = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function('exports', 'require', outputText)(exports, (name) => dependencies[name] ?? requireDependency(name));
  return exports;
}

test('mechanic login fails closed and only accepts valid, unexpired sessions', async (t) => {
  const previous = { ...process.env };
  t.after(() => {
    for (const key of ['MECHANIC_PIN', 'MECHANIC_SESSION_SECRET']) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  });
  delete process.env.MECHANIC_PIN;
  delete process.env.MECHANIC_SESSION_SECRET;
  let cookie;
  const auth = load('../src/lib/auth/mechanic-auth.ts', {
    'next/headers': { cookies: async () => ({
      get: () => cookie === undefined ? undefined : { value: cookie },
      set: (_name, value) => { cookie = value; },
      delete: () => { cookie = undefined; },
    }) },
  });
  const api = load('../src/app/api/mechanic/auth/route.ts', { '@/lib/auth/mechanic-auth': auth });
  const login = (pin) => api.POST(new Request('http://localhost/api/mechanic/auth', {
    method: 'POST', body: JSON.stringify({ pin }),
  }));
  const authenticated = async () => (await (await api.GET()).json()).authenticated;
  const unavailable = await login('9876');
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { error: 'El acceso del taller no está disponible.' });
  assert.equal(cookie, undefined);

  process.env.MECHANIC_PIN = '9876';
  process.env.MECHANIC_SESSION_SECRET = 'test-only-session-secret-not-for-deployment';
  assert.equal((await login('0000')).status, 401);
  assert.equal(cookie, undefined);
  const success = await login('9876');
  assert.equal(success.status, 200);
  assert.deepEqual(await success.json(), { success: true });
  assert.equal(await authenticated(), true);
  const issued = cookie;
  cookie = 'unsigned-test-session';
  assert.equal(await authenticated(), false);
  cookie = `${issued}x`;
  assert.equal(await authenticated(), false);
  cookie = issued;
  const clock = t.mock.method(Date, 'now', () => previousTime + 7 * 24 * 60 * 60 * 1000 + 1000);
  const previousTime = new Date().getTime();
  assert.equal(await authenticated(), false);
  clock.mock.restore();
  assert.equal((await api.DELETE()).status, 200);
  assert.equal(await authenticated(), false);
});
