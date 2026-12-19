#!/usr/bin/env node
/*
 * scripts/verify.mjs — offline structural sanity check.
 *
 * Walks the src/ tree and runs `node --check --experimental-strip-types`
 * on every .ts file. Exits 0 if all pass, 1 otherwise. Mirrors the
 * verification step required by the Codex adapter task brief.
 */

import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const SRC_DIR = join(import.meta.dirname, "..", "src");
const TESTS_DIR = join(import.meta.dirname, "..", "tests");

function listTs(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const s = statSync(p);
    if (s.isDirectory()) {
      if (entry === "node_modules" || entry === "dist") continue;
      out.push(...listTs(p));
    } else if (entry.endsWith(".ts")) {
      out.push(p);
    }
  }
  return out;
}

const files = [...listTs(SRC_DIR), ...listTs(TESTS_DIR)];
let failed = 0;

for (const f of files) {
  const r = spawnSync(process.execPath, ["--check", "--experimental-strip-types", f], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (r.status !== 0) {
    console.error(`FAIL: ${f}`);
    console.error(r.stdout?.toString() ?? "");
    console.error(r.stderr?.toString() ?? "");
    failed += 1;
  } else {
    console.log(`ok   ${f}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} file(s) failed syntax check.`);
  process.exit(1);
} else {
  console.log(`\nAll ${files.length} .ts file(s) pass syntax check.`);
  process.exit(0);
}
