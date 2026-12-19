// scripts/ts-resolve-loader.mjs
//
// Node ESM loader for the claude-code-adapter prototype. Mirrors the
// cursor-adapter loader so this package can run with
// `node src/cli.ts` BEFORE the upstream `common/` and `schema/`
// workspaces have been compiled to `.js`.
//
// Behaviour: when an import specifier ends in `.js` and the corresponding
// `.js` file does not exist, look for a sibling `.ts` (or `.mts`/`.cts`)
// and redirect resolution to it. The loader returns the format
// `module-typescript` so Node 24's `--experimental-strip-types`
// strips all TypeScript syntax from that redirected file.
//
// Usage:
//   node --experimental-strip-types \
//        --no-warnings \
//        --loader file:///.../scripts/ts-resolve-loader.mjs \
//        src/cli.ts < payload.json

import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const TS_EXTS = [".ts", ".mts", ".cts"];

function tryTsFallback(parentURL, specifier) {
  if (!parentURL) return null;
  if (typeof specifier !== "string") return null;
  if (!specifier.endsWith(".js")) return null;
  const parentDir = path.dirname(fileURLToPath(parentURL));
  const withoutJs = specifier.slice(0, -3);
  for (const ext of TS_EXTS) {
    const candidate = path.resolve(parentDir, withoutJs + ext);
    if (existsSync(candidate)) {
      return pathToFileURL(candidate).href;
    }
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  if (
    typeof specifier === "string" &&
    (specifier.startsWith("node:") || specifier.startsWith("data:"))
  ) {
    return nextResolve(specifier, context);
  }
  const tsUrl = tryTsFallback(context.parentURL, specifier);
  if (tsUrl) {
    return { url: tsUrl, shortCircuit: true, format: "module-typescript" };
  }
  return nextResolve(specifier, context);
}