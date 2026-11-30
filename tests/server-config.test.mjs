import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const valid = {
  NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
  SUPABASE_SERVICE_ROLE_KEY: 'test-key',
  MECHANIC_PIN: '1234',
  MECHANIC_SESSION_SECRET: 's'.repeat(32),
};

test('server startup requires valid configuration and does not accept the anonymous key instead', () => {
  const { outputText } = ts.transpileModule(readFileSync(new URL('../src/lib/server-config.ts', import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function('exports', outputText)(exports);
  assert.doesNotThrow(() => exports.assertServerConfig(valid));
  for (const key of Object.keys(valid)) {
    assert.throws(() => exports.assertServerConfig({ ...valid, [key]: '', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anonymous' }), new RegExp(key));
  }
  assert.throws(() => exports.assertServerConfig({ ...valid, NEXT_PUBLIC_SUPABASE_URL: 'not-a-url' }), /NEXT_PUBLIC_SUPABASE_URL/);
});
