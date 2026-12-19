#!/usr/bin/env node
/*
 * typecheck.mjs — run `node --check --experimental-strip-types` over
 * every .ts file in src/ and tests/. Cross-platform (no shell glob
 * expansion needed).
 */

import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

function list(dir) {
  try {
    return readdirSync(resolve(root, dir), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".ts"))
      .map((e) => resolve(root, dir, e.name));
  } catch {
    return [];
  }
}

const files = [...list("src"), ...list("tests")];
if (files.length === 0) {
  console.error("typecheck: no .ts files found under src/ or tests/");
  process.exit(1);
}

let failed = 0;
for (const f of files) {
  const r = spawnSync(
    process.execPath,
    ["--check", "--experimental-strip-types", f],
    { stdio: "inherit" },
  );
  if (r.status !== 0) {
    console.error(`typecheck: ${f} FAILED`);
    failed += 1;
  }
}

if (failed > 0) {
  console.error(`typecheck: ${failed} file(s) failed`);
  process.exit(1);
}
console.log(`typecheck: ${files.length} files OK`);
