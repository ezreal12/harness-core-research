// scripts/ts_resolve_hook.mjs — Node ESM loader that remaps `.js` import
// specifiers in `.ts` files to their `.ts` counterpart on disk.
//
// Common reason for the hook: the FlowProbe common package uses the
// NodeNext convention of writing `.js` extensions in `.ts` source (so
// the compiled output can resolve them). When running with Node 24's
// `--experimental-strip-types` flag we still have `.ts` files on disk,
// not `.js`. This hook bridges the gap without forking or rebuilding
// the common package.
//
// Only remaps specifiers that resolve relative paths to existing `.ts`
// files. Bare specifiers (`node:fs`, `ajv`, etc.) pass through.

import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname as pathDirname, isAbsolute, resolve as pathResolve } from "node:path";

const TS_EXTS = new Set([".ts", ".mts", ".cts"]);

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("node:") || specifier.startsWith("data:") || specifier.startsWith("file:")) {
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
  const parentIsTs = parentURL.endsWith(".ts") || parentURL.endsWith(".mts") || parentURL.endsWith(".cts");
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
  if (parentIsTs && !absTarget.endsWith(".js") && !absTarget.endsWith(".ts")) {
    for (const ext of TS_EXTS) {
      const cand = absTarget + ext;
      if (existsSync(cand)) {
        return nextResolve(pathToFileURL(cand).href, context);
      }
    }
  }
  return nextResolve(specifier, context);
}

