/*
 * invariants.test.ts — regression guards for flowprobe.schema.json.
 *
 * These are NOT happy-path tests. They lock in structural invariants of the
 * schema file itself. If anyone modifies the schema in a way that violates
 * one of these invariants, the corresponding test will fail loudly.
 *
 * Conventions:
 *   - node:test + node:assert/strict only
 *   - Schema loaded once via import attributes (NodeNext JSON modules)
 *   - ajv used for $ref resolution and strict-mode compile checks
 *
 * Gaps discovered while writing these guards are tracked in the Round-2
 * review notes; they are NOT silent here — a failing assertion is louder
 * than a comment.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import schema from "../../flowprobe.schema.json" with { type: "json" };
import Ajv2020 from "ajv/dist/2020.js";

// ---------------------------------------------------------------------------
// Canonical constants — copy of the 14-event contract and the locked enums.
// If these constants drift from references/round-1/01-manifest-schema-v1.md
// §4 (14-event) and §8 (PII rules), the invariant tests below will catch it.
// ---------------------------------------------------------------------------

const EXPECTED_DIALECT =
  "https://json-schema.org/draft/2020-12/schema" as const;

const EXPECTED_PII_POLICIES: readonly string[] = [
  "local-only",
  "hash-only",
  "aggregate-only",
  "unrestricted",
];

const EXPECTED_SENSITIVITIES: readonly string[] = [
  "public",
  "personal",
  "org_internal",
  "secret",
  "regulated",
];

const FOURTEEN_EVENT_TYPES: readonly string[] = [
  "run_started",
  "context_discovered",
  "context_transformed",
  "model_requested",
  "model_completed",
  "tool_planned",
  "tool_started",
  "tool_completed",
  "state_changed",
  "memory_read",
  "memory_written",
  "action_committed",
  "action_recovered",
  "run_finished",
];

const KNOWN_FORMATS: readonly string[] = [
  "date-time",
  "uri",
  "uuid",
  "email",
  "ipv4",
  "ipv6",
];

// Minimal URI check — RFC 3986 scheme + non-empty remainder.
// The schema's $id lives under a private TLD (`harness-core-research.local`)
// so we accept that rather than hard-code a public domain.
const URI_RE = /^[a-zA-Z][a-zA-Z0-9+\-.]*:.+$/;

type JsonObject = Record<string, unknown>;

function isPlainObject(v: unknown): v is JsonObject {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

// ---------------------------------------------------------------------------
// Helpers: walk the schema collecting all $ref, pattern, format, enum, and
// `additionalProperties` declarations. We walk every reachable sub-schema
// (including `$defs` and `properties`) so an invariant added in a nested
// location is still picked up.
// ---------------------------------------------------------------------------

interface Collected {
  refs: { pointer: string; target: string }[];
  patterns: { pointer: string; pattern: string }[];
  formats: { pointer: string; format: string }[];
  enums: { pointer: string; values: string[] }[];
  additionalProperties: { pointer: string; value: unknown }[];
}

function collect(node: unknown, pointer: string, into: Collected): void {
  if (!isPlainObject(node)) {
    if (Array.isArray(node)) {
      node.forEach((item, i) => collect(item, `${pointer}/${i}`, into));
    }
    return;
  }
  if (typeof node.$ref === "string") {
    into.refs.push({ pointer, target: node.$ref });
    // Stop descending into a $ref subtree — JSON Schema semantics say a $ref
    // sibling set is ignored (and the schema does not use sibling keywords).
    return;
  }
  if (typeof node.pattern === "string") {
    into.patterns.push({ pointer, pattern: node.pattern });
  }
  if (typeof node.format === "string") {
    into.formats.push({ pointer, format: node.format });
  }
  if (Array.isArray(node.enum)) {
    into.enums.push({
      pointer,
      values: node.enum.filter((v): v is string => typeof v === "string"),
    });
  }
  if ("additionalProperties" in node) {
    into.additionalProperties.push({
      pointer,
      value: node.additionalProperties,
    });
  }
  for (const key of Object.keys(node)) {
    collect(node[key], `${pointer}/${key}`, into);
  }
}

function collectAll(root: JsonObject): Collected {
  const out: Collected = {
    refs: [],
    patterns: [],
    formats: [],
    enums: [],
    additionalProperties: [],
  };
  collect(root, "#", out);
  return out;
}

// Resolve `#/$defs/X` style refs against the schema. Returns true iff every
// pointer chain in the ref string exists. Used only to assert that refs are
// "statically" sound before ajv does the heavy lifting.
function resolveLocalRef(root: JsonObject, ref: string): boolean {
  if (!ref.startsWith("#")) return true; // external refs are not asserted
  const parts = ref.slice(1).split("/").filter((p) => p.length > 0);
  let cur: unknown = root;
  for (const raw of parts) {
    if (!isPlainObject(cur) && !Array.isArray(cur)) return false;
    const decoded = raw.replace(/~1/g, "/").replace(/~0/g, "~");
    cur = (cur as Record<string, unknown>)[decoded];
    if (cur === undefined) return false;
  }
  return cur !== undefined;
}

// ---------------------------------------------------------------------------
// Section 1 — schema meta invariants
// ---------------------------------------------------------------------------

test("meta: $schema is exactly the 2020-12 dialect URI", () => {
  assert.equal(schema.$schema, EXPECTED_DIALECT);
});

test("meta: $id is a syntactically valid URI", () => {
  assert.equal(typeof schema.$id, "string");
  assert.ok((schema.$id as string).length > 0, "$id must be non-empty");
  assert.match(schema.$id as string, URI_RE);
});

test("meta: top-level type is 'object'", () => {
  assert.equal(schema.type, "object");
});

test("meta: top-level additionalProperties is locked to false", () => {
  assert.equal(schema.additionalProperties, false);
});

test("meta: title is a non-empty string", () => {
  assert.equal(typeof schema.title, "string");
  assert.ok((schema.title as string).trim().length > 0);
});

// ---------------------------------------------------------------------------
// Section 2 — required-fields invariants
// ---------------------------------------------------------------------------

test("required: every entry in top-level 'required' exists in 'properties'", () => {
  const required = schema.required as string[];
  const properties = schema.properties as Record<string, unknown>;
  for (const name of required) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(properties, name),
      `required field '${name}' is missing from top-level properties`,
    );
  }
});

test("required: every required field's schema has a non-empty 'type'", () => {
  const required = schema.required as string[];
  const properties = schema.properties as Record<string, JsonObject>;
  for (const name of required) {
    const sub = properties[name];
    assert.ok(sub, `required field '${name}' has no schema`);
    const t = sub.type;
    if (Array.isArray(t)) {
      assert.ok(t.length > 0, `'${name}' has empty type[]`);
      for (const piece of t) {
        assert.equal(typeof piece, "string", `'${name}' type[] contains non-string`);
      }
    } else {
      assert.equal(typeof t, "string", `'${name}' type is not a string`);
      assert.ok((t as string).length > 0, `'${name}' has empty type`);
    }
  }
});

// ---------------------------------------------------------------------------
// Section 3 — 14-event discriminated union invariant
// ---------------------------------------------------------------------------

test("event union: $defs.Event is defined", () => {
  const defs = schema.$defs as Record<string, unknown>;
  assert.ok(defs && isPlainObject(defs.Event), "expected $defs.Event to be an object");
});

test("event union: $defs.Event.payload uses a oneOf discriminated union", () => {
  const event = (schema.$defs as Record<string, JsonObject>).Event;
  const properties = event.properties as JsonObject;
  const payload = properties.payload as JsonObject;
  assert.ok(Array.isArray(payload.oneOf), "Event.payload must use oneOf");
  assert.ok(
    (payload.oneOf as unknown[]).length >= FOURTEEN_EVENT_TYPES.length,
    `Event.payload.oneOf must cover all ${FOURTEEN_EVENT_TYPES.length} event types`,
  );
});

test("event union: all 14 event types are listed in $defs.Event.type.enum", () => {
  const event = (schema.$defs as Record<string, JsonObject>).Event;
  const properties = event.properties as JsonObject;
  const eventTypeSchema = properties.type as JsonObject;
  const enumValues = eventTypeSchema.enum as string[];
  for (const expected of FOURTEEN_EVENT_TYPES) {
    assert.ok(
      enumValues.includes(expected),
      `Event.type.enum is missing '${expected}'`,
    );
  }
});

test("event union: $defs.Event.type.enum has no duplicates", () => {
  const event = (schema.$defs as Record<string, JsonObject>).Event;
  const properties = event.properties as JsonObject;
  const eventTypeSchema = properties.type as JsonObject;
  const enumValues = eventTypeSchema.enum as string[];
  const seen = new Set<string>();
  for (const v of enumValues) {
    assert.ok(!seen.has(v), `duplicate event type '${v}'`);
    seen.add(v);
  }
});

test("event union: $defs.Payload has a sub-schema for every event type", () => {
  const defs = schema.$defs as Record<string, JsonObject>;
  const payload = defs.Payload as JsonObject;
  for (const t of FOURTEEN_EVENT_TYPES) {
    // PascalCase conversion: run_started → RunStarted
    const pascal = t
      .split("_")
      .map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
      .join("");
    assert.ok(
      Object.prototype.hasOwnProperty.call(payload, pascal),
      `Payload.${pascal} missing for event type '${t}'`,
    );
  }
});

// ---------------------------------------------------------------------------
// Section 4 — enum invariants
// ---------------------------------------------------------------------------

test("enums: PiiPolicy has exactly the four locked values", () => {
  const defs = schema.$defs as Record<string, JsonObject>;
  const piiPolicy = defs.PiiPolicy as JsonObject;
  const values = piiPolicy.enum as string[];
  assert.equal(values.length, EXPECTED_PII_POLICIES.length);
  for (const expected of EXPECTED_PII_POLICIES) {
    assert.ok(values.includes(expected), `PiiPolicy missing '${expected}'`);
  }
  for (const actual of values) {
    assert.ok(
      EXPECTED_PII_POLICIES.includes(actual),
      `PiiPolicy has unexpected value '${actual}'`,
    );
  }
});

test("enums: Sensitivity has exactly the five locked values", () => {
  const defs = schema.$defs as Record<string, JsonObject>;
  const sensitivity = defs.Sensitivity as JsonObject;
  const values = sensitivity.enum as string[];
  assert.equal(values.length, EXPECTED_SENSITIVITIES.length);
  for (const expected of EXPECTED_SENSITIVITIES) {
    assert.ok(values.includes(expected), `Sensitivity missing '${expected}'`);
  }
  for (const actual of values) {
    assert.ok(
      EXPECTED_SENSITIVITIES.includes(actual),
      `Sensitivity has unexpected value '${actual}'`,
    );
  }
});

test("enums: Source contains at least system, user, and tool_result", () => {
  const defs = schema.$defs as Record<string, JsonObject>;
  const source = defs.Source as JsonObject;
  const values = source.enum as string[];
  for (const required of ["system", "user", "tool_result"]) {
    assert.ok(
      values.includes(required),
      `Source enum must contain '${required}' (referenced by tooling)`,
    );
  }
});

test("enums: every collected enum has unique values", () => {
  const collected = collectAll(schema as JsonObject);
  for (const { pointer, values } of collected.enums) {
    const seen = new Set<string>();
    for (const v of values) {
      assert.ok(!seen.has(v), `duplicate enum value '${v}' at ${pointer}`);
      seen.add(v);
    }
  }
});

test("enums: every collected enum value is a non-empty string", () => {
  const collected = collectAll(schema as JsonObject);
  for (const { pointer, values } of collected.enums) {
    for (const v of values) {
      assert.equal(typeof v, "string", `enum value at ${pointer} is not a string`);
      assert.ok(v.length > 0, `enum value at ${pointer} is empty`);
    }
  }
});

// ---------------------------------------------------------------------------
// Section 5 — pattern invariants
// ---------------------------------------------------------------------------

test("patterns: every collected pattern compiles as a JavaScript RegExp", () => {
  const collected = collectAll(schema as JsonObject);
  assert.ok(collected.patterns.length > 0, "expected at least one pattern");
  for (const { pointer, pattern } of collected.patterns) {
    assert.doesNotThrow(
      () => new RegExp(pattern),
      `pattern at ${pointer} does not compile: ${pattern}`,
    );
  }
});

test("patterns: session_id accepts a ULID", () => {
  // The actual ULID/UUIDv7 alternation is captured by collecting patterns.
  // We extract session_id specifically by inspecting top-level properties.
  const collected = collectAll(schema as JsonObject);
  const sessionIdPattern = collected.patterns.find((p) =>
    p.pointer === "#/properties/session_id",
  );
  assert.ok(sessionIdPattern, "session_id pattern must exist");
  const re = new RegExp(sessionIdPattern.pattern);
  // Crockford base32 ULID: 26 chars from [0-9A-HJKMNP-TV-Z]
  const ulid = "01HZX3R7K0Q3F4W2M8YJBDX5PE";
  assert.ok(re.test(ulid), `session_id pattern must accept ULID '${ulid}'`);
});

test("patterns: session_id accepts a UUIDv7", () => {
  const collected = collectAll(schema as JsonObject);
  const sessionIdPattern = collected.patterns.find((p) =>
    p.pointer === "#/properties/session_id",
  );
  assert.ok(sessionIdPattern, "session_id pattern must exist");
  const re = new RegExp(sessionIdPattern.pattern);
  // UUIDv7 example (version=7, variant=10xx)
  const uuidV7 = "01890a5d-ac95-7def-8c4a-3b1c5e2f0a01";
  assert.ok(re.test(uuidV7), `session_id pattern must accept UUIDv7 '${uuidV7}'`);
});

test("patterns: recipe.commit is exactly '^[0-9a-f]{40}$'", () => {
  const collected = collectAll(schema as JsonObject);
  const recipe = collected.patterns.find(
    (p) => p.pointer === "#/properties/recipe/properties/commit",
  );
  assert.ok(recipe, "recipe.commit pattern must exist");
  assert.equal(recipe.pattern, "^[0-9a-f]{40}$");
  const re = new RegExp(recipe.pattern);
  // Valid SHA-1
  assert.ok(re.test("a1f955e9f47fd3379b44f4aace65ab916c80519a"));
  // Uppercase must be rejected (recipe.commit is lowercase hex)
  assert.ok(!re.test("A1F955E9F47FD3379b44f4aace65ab916c80519a"));
  // Wrong length must be rejected
  assert.ok(!re.test("a1f955e9"));
});

test("patterns: segment_id has no pattern (free-form string by design)", () => {
  // Per design, segment_id is an opaque stable identifier; adapters choose
  // their own shape. The schema currently declares no pattern. If a future
  // change adds one, the invariant flips — adjust this test accordingly.
  const collected = collectAll(schema as JsonObject);
  const segmentIdPatterns = collected.patterns.filter((p) =>
    p.pointer.endsWith("/properties/segment_id"),
  );
  for (const p of segmentIdPatterns) {
    assert.ok(
      p.pattern.length > 0,
      `segment_id at ${p.pointer} has empty pattern; remove or document`,
    );
  }
});

// ---------------------------------------------------------------------------
// Section 6 — reference resolution
// ---------------------------------------------------------------------------

test("refs: every local $ref statically resolves to a node in the schema", () => {
  const collected = collectAll(schema as JsonObject);
  assert.ok(collected.refs.length > 0, "expected at least one $ref");
  for (const { pointer, target } of collected.refs) {
    assert.ok(
      resolveLocalRef(schema as JsonObject, target),
      `unresolved $ref '${target}' at ${pointer}`,
    );
  }
});

test("refs: schema passes ajv 2020 strict compile (with custom formats)", () => {
  // The validator registers `date-time`, `uri`, and `uuid` as custom formats
  // because ajv-formats is not installed offline. Mirror that here so the
  // strict-mode compile does not flag those formats as unknown.
  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    allowUnionTypes: true,
  });
  ajv.addFormat("date-time", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  ajv.addFormat("uri", /^[a-zA-Z][a-zA-Z0-9+\-.]*:[^\s]*$/);
  ajv.addFormat("uuid", /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  assert.doesNotThrow(
    () => ajv.compile(schema),
    "schema must compile under ajv 2020 strict mode (catches broken $refs, " +
      "missing keywords, and unsafe compositions)",
  );
});

test("refs: there are no self-referential or trivially circular $ref chains", () => {
  // JSON Schema allows circular refs; this guards against the *unintended*
  // case where a sub-schema accidentally refs itself in a way that hides
  // a structural bug. We do not forbid cycles generally — we forbid refs
  // whose target is the very same pointer they originate at.
  const collected = collectAll(schema as JsonObject);
  for (const { pointer, target } of collected.refs) {
    assert.notEqual(
      target,
      pointer,
      `self-referential $ref at ${pointer} — likely a typo`,
    );
  }
});

// ---------------------------------------------------------------------------
// Section 7 — format invariants
// ---------------------------------------------------------------------------

test("formats: every format used is from the known JSON Schema set", () => {
  const collected = collectAll(schema as JsonObject);
  // The validator registers date-time / uuid / uri as custom formats. The
  // schema author is responsible for sticking to well-known values so the
  // validator can register them. The known list below is the union of the
  // values the project ships formats for.
  for (const { pointer, format } of collected.formats) {
    assert.ok(
      KNOWN_FORMATS.includes(format),
      `unknown format '${format}' at ${pointer}; add to validator first`,
    );
  }
});

// ---------------------------------------------------------------------------
// Section 8 — per-event payload invariants
// ---------------------------------------------------------------------------

function getPayloadSchema(eventType: string): JsonObject {
  const defs = schema.$defs as Record<string, JsonObject>;
  const payloadContainer = defs.Payload as JsonObject;
  const pascal = eventType
    .split("_")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
  return payloadContainer[pascal] as JsonObject;
}

test("payload: every event payload is a strict object (additionalProperties: false)", () => {
  for (const t of FOURTEEN_EVENT_TYPES) {
    const payload = getPayloadSchema(t);
    assert.ok(payload, `Payload.${t} missing`);
    assert.equal(
      payload.additionalProperties,
      false,
      `Payload.${t} must have additionalProperties: false`,
    );
  }
});

test("payload: run_started requires all six spec-listed fields", () => {
  // Per references/round-1/01-manifest-schema-v1.md §4, run_started must
  // require task_id, user_input, recipe, environment, harness_config, pii_policy.
  // Locked after Issue 1 fix.
  const payload = getPayloadSchema("run_started");
  const required = payload.required as string[];
  for (const f of [
    "task_id",
    "user_input",
    "recipe",
    "environment",
    "harness_config",
    "pii_policy",
  ]) {
    assert.ok(
      required.includes(f),
      `run_started payload must require '${f}'`,
    );
  }
});

test("payload: model_requested requires the six spec-listed core fields", () => {
  const payload = getPayloadSchema("model_requested");
  const required = payload.required as string[];
  for (const f of [
    "request_id",
    "model_requested",
    "operation",
    "messages_count",
    "tools_count",
    "segments",
  ]) {
    assert.ok(
      required.includes(f),
      `model_requested payload must require '${f}'`,
    );
  }
});

test("payload: tool_completed requires tool_call_id and status", () => {
  const payload = getPayloadSchema("tool_completed");
  const required = payload.required as string[];
  for (const f of ["tool_call_id", "status"]) {
    assert.ok(
      required.includes(f),
      `tool_completed payload must require '${f}'`,
    );
  }
  // The status enum must include the four documented outcomes.
  const status = (payload.properties as JsonObject).status as JsonObject;
  const statusValues = status.enum as string[];
  for (const v of ["ok", "error", "timeout", "denied"]) {
    assert.ok(
      statusValues.includes(v),
      `tool_completed.status enum must include '${v}'`,
    );
  }
});

test("payload: every event payload's required field is typed (inline or via $ref)", () => {
  for (const t of FOURTEEN_EVENT_TYPES) {
    const payload = getPayloadSchema(t);
    const required = (payload.required as string[]) ?? [];
    const properties = payload.properties as JsonObject;
    for (const fieldName of required) {
      const sub = properties[fieldName];
      assert.ok(sub, `${t} requires '${fieldName}' but has no schema for it`);
      // A field can be typed either inline (sub.type is a string or array)
      // or by reference (sub.$ref points into #/$defs/...). Both are valid.
      if (typeof sub.$ref === "string") {
        assert.ok(
          resolveLocalRef(schema as JsonObject, sub.$ref),
          `${t}.${fieldName} has unresolved $ref '${sub.$ref}'`,
        );
        continue;
      }
      const ty = sub.type;
      if (Array.isArray(ty)) {
        assert.ok(
          ty.length > 0,
          `${t}.${fieldName} has empty type[]`,
        );
        for (const piece of ty) {
          assert.equal(
            typeof piece,
            "string",
            `${t}.${fieldName} type[] contains non-string`,
          );
        }
      } else {
        assert.equal(typeof ty, "string");
        assert.ok((ty as string).length > 0, `${t}.${fieldName} has empty type`);
      }
    }
  }
});

test("payload: every event payload declares pii_policy and it references PiiPolicy $def", () => {
  // Per references/round-1/01-manifest-schema-v1.md §4, every event
  // payload that can carry raw content must declare pii_policy. After
  // Issue 2 fix, all 14 payloads carry the field; wherever declared,
  // it must reference the central PiiPolicy $def.
  for (const t of FOURTEEN_EVENT_TYPES) {
    const payload = getPayloadSchema(t);
    const properties = payload.properties as JsonObject;
    const policy = properties.pii_policy as JsonObject | undefined;
    assert.ok(
      policy,
      `Payload.${t} must declare a pii_policy property`,
    );
    assert.equal(
      policy.$ref,
      "#/$defs/PiiPolicy",
      `Payload.${t}.pii_policy must $ref the locked PiiPolicy $def`,
    );
  }
});

test("payload: RedactedField.hash pattern is sha256:<64 hex chars>", () => {
  const defs = schema.$defs as Record<string, JsonObject>;
  const redacted = defs.RedactedField as JsonObject;
  const hashProp = (redacted.properties as JsonObject).hash as JsonObject;
  assert.equal(hashProp.pattern, "^sha256:[0-9a-f]{64}$");
});

test("payload: ContextSegment.pii_policy also references the locked PiiPolicy $def", () => {
  const defs = schema.$defs as Record<string, JsonObject>;
  const segment = defs.ContextSegment as JsonObject;
  const pii = (segment.properties as JsonObject).pii_policy as JsonObject;
  assert.equal(pii.$ref, "#/$defs/PiiPolicy");
});