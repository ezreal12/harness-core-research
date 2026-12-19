// scripts/syntax_check.mjs — syntactic check of every src/*.ts without
// requiring `npm install`. Uses Node 24's `--experimental-strip-types`
// flag plus `--check` so each file is parsed and validated as TypeScript.
//
// We avoid `tsc` because the root `package.json` only declares TypeScript
// as a devDependency; the prototype adapter is expected to work with
// Node built-ins alone.

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(here, "..", "src");
const files = readdirSync(srcDir).filter((f) => f.endsWith(".ts")).map((f) => resolve(srcDir, f));

let failed = 0;
for (const f of files) {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--check", f], {
    stdio: "inherit",
  });
  if (r.status !== 0) failed++;
}

if (failed > 0) {
  console.error(`syntax_check: ${failed} file(s) failed`);
  process.exit(1);
}
console.log(`syntax_check: ${files.length} file(s) ok`);
