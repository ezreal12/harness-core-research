// scripts/ts-resolve-loader.mjs
//
// Node ESM loader that lets the cursor-adapter prototype run with
// `node src/cli.ts` BEFORE the upstream `common/` and `schema/`
// workspaces have been compiled to `.js`.
//
// What it does:
//   When an import specifier ends in `.js` and the corresponding `.js`
//   file does not exist, look for a sibling `.ts` (or `.mts`/`.cts`)
//   and redirect resolution to it. The loader returns the format
//   `module-typescript` so Node 24's `--experimental-strip-types`
//   strips all the TypeScript syntax (annotations, `import type`,
//   `interface` blocks, `type` aliases) from that redirected file.
//
// All FlowProbe source files use the TypeScript NodeNext convention
// of `.js` extensions on relative imports, so this loader is enough to
// run the prototype end-to-end without a `tsc` build.
//
// Usage:
//   node --experimental-strip-types \
//        --no-warnings \
//        --loader file:///.../scripts/ts-resolve-loader.mjs \
//        src/cli.ts --hook beforeSubmitPrompt < payload.json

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
