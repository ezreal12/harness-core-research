// scripts/syntax_check.mjs — invoke `node --check --experimental-strip-types`
// across every TypeScript source file under src/ and tests/. Used by CI
// before the runtime tests start; surfaces parse errors without compiling.

import { readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (entry.isFile() && /\.ts$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const files = [
  ...walk(resolve(root, "src")),
  ...walk(resolve(root, "tests")),
];

let failed = 0;
for (const f of files) {
  const rel = relative(root, f).replaceAll("\\", "/");
  const res = spawnSync(
    process.execPath,
    ["--check", "--experimental-strip-types", f],
    { stdio: ["ignore", "inherit", "inherit"] },
  );
  if (res.status !== 0) {
    console.error(`SYNTAX FAIL: ${rel}`);
    failed++;
  } else {
    console.log(`ok  ${rel}`);
  }
}

if (failed > 0) {
  console.error(`${failed} file(s) failed syntax check`);
  process.exit(1);
}
console.log(`syntax check passed (${files.length} files)`);
