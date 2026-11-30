// Shared CommonJS/TypeScript module loader for node:test suites.
//
// Transpiles a TypeScript (or JavaScript) module to CommonJS with the
// `typescript` compiler and resolves the project's `@/` alias to `src/`,
// including directory `index.ts` files. A `dependencies` map lets a test
// inject mocks/overrides for exact specifiers (e.g. `@/lib/supabase/server`).
//
// Usage:
//   import { loadModule } from "./helpers/load-module.mjs";
//   const { POST } = loadModule("../src/app/api/appointments/route.ts", {
//     dependencies: { "@/lib/tracking-id": { generateTrackingId: () => "TL-26-X" } },
//   });

import { createRequire } from "node:module";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("../..", import.meta.url)); // tests/helpers/ -> project root
const SRC_DIR = path.join(ROOT, "src");

// Node's real resolver, rooted at the project so third-party packages
// (zod, ws, @supabase/*, next/*, ...) resolve from node_modules.
const nodeRequire = createRequire(path.join(ROOT, "package.json"));

function isFile(candidate) {
  try {
    return statSync(candidate).isFile();
  } catch {
    return false;
  }
}

// Candidate on-disk paths for an already-@/-resolved specifier.
function fileCandidates(resolved) {
  return [
    resolved,
    `${resolved}.ts`,
    `${resolved}.tsx`,
    `${resolved}.js`,
    `${resolved}.mjs`,
    `${resolved}.cjs`,
    path.join(resolved, "index.ts"),
    path.join(resolved, "index.tsx"),
    path.join(resolved, "index.js"),
  ];
}

function transpile(source) {
  return ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
}

/**
 * Load a module, transpiling TypeScript and resolving `@/` to `src/`.
 * Each call evaluates the module fresh (no caching) so that tests can
 * inject different mock implementations via the `dependencies` map.
 * @param {string} modulePath Absolute path or path relative to the project root.
 * @param {{ dependencies?: Record<string, unknown> }} [options]
 * @returns {Record<string, unknown>} The module's CommonJS exports object.
 */
export function loadModule(modulePath, { dependencies = {} } = {}) {
  const resolvedPath = path.isAbsolute(modulePath)
    ? modulePath
    : path.join(ROOT, modulePath);

  const source = readFileSync(resolvedPath, "utf8");
  const outputText = transpile(source);
  const exportsObject = {};

  function customRequire(name) {
    if (Object.prototype.hasOwnProperty.call(dependencies, name)) {
      return dependencies[name];
    }

    if (name.startsWith("@/")) {
      const base = path.join(SRC_DIR, name.slice(2));
      const found = fileCandidates(base).find(isFile);
      if (found) {
        return loadModule(found, { dependencies });
      }
      throw new Error(`Cannot resolve alias "${name}" from ${modulePath}`);
    }

    return nodeRequire(name);
  }

  // eslint-disable-next-line no-new-func
  const evaluate = new Function("exports", "require", outputText);
  evaluate(exportsObject, customRequire);
  return exportsObject;
}

export default loadModule;