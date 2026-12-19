// scripts/ts_resolve_hook.mjs — Node ESM loader that remaps `.js` import
// specifiers in `.ts` files to their `.ts` counterpart on disk.
//
// Some FlowProbe workspace packages (replay-engine, pi-adapter, common)
// write NodeNext-compliant `.js` import specifiers that resolve to `.ts`
// files. When `--experimental-strip-types` is enabled, Node still looks
// for `.js` on disk — this loader bridges the gap without rebuilding any
// sibling package. Bare specifiers (`node:fs`, `ajv`, …) pass through.

import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  dirname as pathDirname,
  isAbsolute,
  resolve as pathResolve,
} from "node:path";

const TS_EXTS = new Set([".ts", ".mts", ".cts"]);

export async function resolve(specifier, context, nextResolve) {
  if (
    specifier.startsWith("node:") ||
    specifier.startsWith("data:") ||
    specifier.startsWith("file:")
  ) {
    return nextResolve(specifier, context);
  }
  const parentURL = context.parentURL;
  if (!parentURL) {
    return nextResolve(specifier, context);
  }
  const parentDir = pathDirname(fileURLToPath(parentURL));
  let absTarget;
  try {
    if (isAbsolute(specifier)) {
      absTarget = specifier;
    } else {
      absTarget = pathResolve(parentDir, specifier);
    }
  } catch {
    return nextResolve(specifier, context);
  }
  const parentIsTs =
    parentURL.endsWith(".ts") ||
    parentURL.endsWith(".mts") ||
    parentURL.endsWith(".cts");
  if (parentIsTs && absTarget.endsWith(".js")) {
    const tsCandidate = absTarget.slice(0, -3) + ".ts";
    if (existsSync(tsCandidate)) {
      return nextResolve(pathToFileURL(tsCandidate).href, context);
    }
    const mtsCandidate = absTarget.slice(0, -3) + ".mts";
    if (existsSync(mtsCandidate)) {
      return nextResolve(pathToFileURL(mtsCandidate).href, context);
    }
  }
  if (
    parentIsTs &&
    !absTarget.endsWith(".js") &&
    !absTarget.endsWith(".ts") &&
    !absTarget.endsWith(".mjs") &&
    !absTarget.endsWith(".cjs")
  ) {
    for (const ext of TS_EXTS) {
      const cand = absTarget + ext;
      if (existsSync(cand)) {
        return nextResolve(pathToFileURL(cand).href, context);
      }
    }
  }
  return nextResolve(specifier, context);
}