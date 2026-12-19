import { test } from "node:test";
import assert from "node:assert/strict";
import schema from "./flowprobe.schema.json" with { type: "json" };

test("schema meta", () => {
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
});