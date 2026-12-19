// flowprobe-schema — Ajv-backed validator for the 14-event manifest.
// Uses ajv 2020-12 dialect (ajv/dist/2020). Does NOT depend on ajv-formats.
// Formats `date-time`, `uuid`, and `uri` are registered manually via regex
// because the offline install does not include ajv-formats and the schema uses
// `format: "date-time"` and `format: "uri"` in a small number of places.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import Ajv2020, {
  type ErrorObject,
  type SchemaObject,
  type ValidateFunction,
} from "ajv/dist/2020.js";

import type { Manifest } from "./types.js";

export type AjvError = ErrorObject;

export type ValidationResult =
  | { valid: true; data: Manifest }
  | { valid: false; errors: AjvError[] };

const ISO_8601_DATETIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const URI_GENERIC = /^[a-zA-Z][a-zA-Z0-9+\-.]*:[^\s]*$/;

export function registerCustomFormats(
  ajv: Pick<Ajv2020, "addFormat">,
): void {
  ajv.addFormat("date-time", ISO_8601_DATETIME);
  ajv.addFormat("uuid", UUID_V4);
  ajv.addFormat("uri", URI_GENERIC);
}

function loadSchema(): unknown {
  const here = dirname(fileURLToPath(import.meta.url));
  const schemaPath = resolve(here, "..", "flowprobe.schema.json");
  const raw = readFileSync(schemaPath, "utf8");
  return JSON.parse(raw) as unknown;
}

const schemaJson: unknown = loadSchema();

const ajv = new Ajv2020({
  allErrors: true,
  strict: false,
  allowUnionTypes: true,
});
registerCustomFormats(ajv);

export const validator: ValidateFunction<Manifest> =
  ajv.compile<Manifest>(schemaJson as SchemaObject);

export function validateManifest(data: unknown): ValidationResult {
  if (validator(data)) {
    return { valid: true, data: data as Manifest };
  }
  return {
    valid: false,
    errors: (validator.errors ?? []) as AjvError[],
  };
}
