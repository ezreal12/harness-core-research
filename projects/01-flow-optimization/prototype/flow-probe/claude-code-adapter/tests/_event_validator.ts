// tests/_event_validator.ts — internal helper used by every test file
// that wants to verify a Claude Code-emitted Event validates against the
// v1 schema.
//
// Strategy: build an Ajv 2020 instance identical to schema/src/validator.ts,
// point it at $defs/Event via the existing schema root (so $def lookups
// resolve), and expose a single `assertEventValid(event)` function.
//
// We deliberately re-implement the format registration inline rather than
// import it from schema/src/validator.ts so this test stays decoupled
// from the schema package's internal layout.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import Ajv2020 from "ajv/dist/2020.js";

import type { Event } from "../../schema/src/types.js";

const ISO_8601_DATETIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const URI_GENERIC = /^[a-zA-Z][a-zA-Z0-9+\-.]*:[^\s]*$/;

const ajv = new Ajv2020({
  allErrors: true,
  strict: false,
  allowUnionTypes: true,
});
ajv.addFormat("date-time", ISO_8601_DATETIME);
ajv.addFormat("uri", URI_GENERIC);

const here = dirname(fileURLToPath(import.meta.url));
const schemaPath = resolve(
  here,
  "..",
  "..",
  "schema",
  "flowprobe.schema.json",
);
const schemaJson = JSON.parse(
  readFileSync(schemaPath, "utf8"),
) as Record<string, unknown>;
const rootId = schemaJson["$id"] as string;
ajv.addSchema(schemaJson, rootId);

const EVENT_REF = `${rootId}#/$defs/Event`;
const validateEvent = ajv.getSchema(EVENT_REF) as
  | ((data: unknown) => boolean)
  | undefined;

if (!validateEvent) {
  throw new Error(`could not resolve $defs/Event at ${EVENT_REF}`);
}

export function assertEventValid(event: Event): void {
  const ok = validateEvent!(event);
  if (!ok) {
    const errs = (validateEvent!.errors ?? [])
      .map(
        (e) =>
          `${e.instancePath || "/"} ${e.message ?? ""} (${e.keyword ?? "?"})`,
      )
      .join("\n  ");
    throw new Error(
      `Event failed schema validation:\n  ${errs}\nEvent: ${JSON.stringify(event, null, 2)}`,
    );
  }
}