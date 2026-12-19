// scripts/register_loader.mjs — registers the ts_resolve_hook as a module
// loader. Run via `node --import` (or `--experimental-vm-modules`) to
// hook ESM resolution before user code runs.
//
// Usage:
//   node --import "file:///$PWD/scripts/register_loader.mjs" --test tests/replayer.test.ts
//   node --import "file:///$PWD/scripts/register_loader.mjs" src/cli.ts

import { register } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const loaderPath = resolve(here, "ts_resolve_hook.mjs");
register(pathToFileURL(loaderPath).href);
