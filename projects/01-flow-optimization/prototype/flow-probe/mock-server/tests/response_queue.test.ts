import { test } from "node:test";
import assert from "node:assert/strict";
import { ResponseQueue } from "../src/response_queue.ts";

test("ResponseQueue returns queued items in FIFO order", () => {
  const q = new ResponseQueue(0, [
    { content: "first" },
    { content: "second" },
    { content: "third" },
  ]);
  assert.equal(q.next().content, "first");
  assert.equal(q.next().content, "second");
  assert.equal(q.next().content, "third");
});

test("ResponseQueue normalizes string shorthand", () => {
  const q = new ResponseQueue(0, ["alpha", "beta"]);
  assert.deepEqual(q.next(), { content: "alpha" });
  assert.deepEqual(q.next(), { content: "beta" });
});

test("ResponseQueue generates deterministic fallback when exhausted", () => {
  const q = new ResponseQueue(42, [{ content: "queued" }]);
  assert.equal(q.next().content, "queued");
  const fallback1 = q.next();
  const fallback2 = q.next();
  assert.match(fallback1.content, /^\[mock\] response 42\.1 /);
  assert.match(fallback2.content, /^\[mock\] response 42\.2 /);
});

test("ResponseQueue same seed produces identical fallback sequences", () => {
  const a = new ResponseQueue(7);
  const b = new ResponseQueue(7);
  for (let i = 0; i < 10; i++) {
    assert.equal(a.next().content, b.next().content);
  }
});

test("ResponseQueue different seeds produce different fallback sequences", () => {
  const a = new ResponseQueue(1);
  const b = new ResponseQueue(2);
  for (let i = 0; i < 5; i++) {
    assert.notEqual(a.next().content, b.next().content);
  }
});

test("ResponseQueue fallback counter resets on reset()", () => {
  const q = new ResponseQueue(0, ["only"]);
  assert.equal(q.next().content, "only");
  const fb = q.next();
  assert.match(fb.content, /^\[mock\] response 0\.1 /);
  q.reset(0, ["only2"]);
  assert.equal(q.next().content, "only2");
  const fb2 = q.next();
  assert.match(fb2.content, /^\[mock\] response 0\.1 /);
});

test("ResponseQueue reset replaces queue and seed", () => {
  const q = new ResponseQueue(0, ["a", "b"]);
  q.next(); // consume a
  q.reset(99, ["x"]);
  assert.equal(q.getSeed(), 99);
  assert.equal(q.remaining(), 1);
  assert.equal(q.next().content, "x");
  const fb = q.next();
  assert.match(fb.content, /99\.1 /);
});

test("ResponseQueue size and remaining track correctly", () => {
  const q = new ResponseQueue(0, ["a", "b", "c"]);
  assert.equal(q.size(), 3);
  assert.equal(q.remaining(), 3);
  q.next();
  assert.equal(q.remaining(), 2);
  q.next();
  q.next();
  assert.equal(q.remaining(), 0);
  // Fallback generation does not change queue size.
  q.next();
  assert.equal(q.size(), 3);
});

test("ResponseQueue tool_call items round-trip with stable id when given", () => {
  const q = new ResponseQueue(0, [
    {
      content: "",
      tool_call: {
        id: "call_abc",
        name: "echo",
        arguments: { message: "hi" },
      },
    },
  ]);
  const item = q.next();
  assert.ok(item.tool_call);
  assert.equal(item.tool_call.id, "call_abc");
  assert.equal(item.tool_call.name, "echo");
  assert.deepEqual(item.tool_call.arguments, { message: "hi" });
});

test("ResponseQueue tool_call items derive a stable id when omitted", () => {
  const q = new ResponseQueue(0, [
    {
      content: "",
      tool_call: { name: "echo", arguments: { x: 1 } },
    },
  ]);
  const first = q.next();
  // Re-create queue and read the same item — derived id must be stable.
  const q2 = new ResponseQueue(0, [
    {
      content: "",
      tool_call: { name: "echo", arguments: { x: 1 } },
    },
  ]);
  const second = q2.next();
  assert.ok(first.tool_call);
  assert.ok(second.tool_call);
  assert.equal(first.tool_call.id, second.tool_call.id);
});
