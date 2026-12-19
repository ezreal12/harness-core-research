import { test } from "node:test";
import assert from "node:assert/strict";
import { CacheSimulator } from "../src/cache_simulator.ts";
import type { ChatRequest } from "../src/types.ts";

const SAMPLE_REQUEST: ChatRequest = {
  model: "gpt-test",
  messages: [{ role: "user", content: "hello world" }],
};

test("CacheSimulator prefix hash is deterministic for identical requests", () => {
  const a = CacheSimulator.prefixHashFor(SAMPLE_REQUEST);
  const b = CacheSimulator.prefixHashFor(SAMPLE_REQUEST);
  assert.equal(a, b);
  assert.match(a, /^[0-9a-f]{64}$/);
});

test("CacheSimulator prefix hash differs when messages differ", () => {
  const a = CacheSimulator.prefixHashFor(SAMPLE_REQUEST);
  const b = CacheSimulator.prefixHashFor({
    ...SAMPLE_REQUEST,
    messages: [{ role: "user", content: "goodbye" }],
  });
  assert.notEqual(a, b);
});

test("CacheSimulator prefix hash differs when tools differ", () => {
  const a = CacheSimulator.prefixHashFor(SAMPLE_REQUEST);
  const b = CacheSimulator.prefixHashFor({
    ...SAMPLE_REQUEST,
    tools: [
      {
        type: "function",
        function: { name: "echo", description: "echo" },
      },
    ],
  });
  assert.notEqual(a, b);
});

test("CacheSimulator prefix hash differs when model differs", () => {
  const a = CacheSimulator.prefixHashFor(SAMPLE_REQUEST);
  const b = CacheSimulator.prefixHashFor({ ...SAMPLE_REQUEST, model: "other-model" });
  assert.notEqual(a, b);
});

test("CacheSimulator lookup misses a brand-new prefix and writes the full token count", () => {
  const cache = new CacheSimulator();
  const key = "abc123";
  const result = cache.lookup(key, 100);
  assert.deepEqual(result, {
    hitTokens: 0,
    writeTokens: 100,
    cacheKey: key,
  });
});

test("CacheSimulator lookup hits when the same prefix is reused", () => {
  const cache = new CacheSimulator();
  cache.lookup("key", 100);
  const result = cache.lookup("key", 100);
  assert.deepEqual(result, {
    hitTokens: 100,
    writeTokens: 0,
    cacheKey: "key",
  });
});

test("CacheSimulator lookup returns partial hit when new tokens extend the prefix", () => {
  const cache = new CacheSimulator();
  cache.lookup("key", 100);
  const result = cache.lookup("key", 130);
  assert.equal(result.hitTokens, 100);
  assert.equal(result.writeTokens, 30);
});

test("CacheSimulator lookup clamps hitTokens when totalTokens < stored length", () => {
  const cache = new CacheSimulator();
  cache.lookup("key", 200);
  const result = cache.lookup("key", 50);
  assert.equal(result.hitTokens, 50);
  assert.equal(result.writeTokens, 0);
});

test("CacheSimulator expires entries after the TTL", () => {
  const cache = new CacheSimulator({ ttlMs: 30 });
  cache.lookup("k", 100);
  // force expiry instead of waiting.
  assert.equal(cache._forceExpire("k"), true);
  const result = cache.lookup("k", 100);
  assert.equal(result.hitTokens, 0);
  assert.equal(result.writeTokens, 100);
});

test("CacheSimulator clear() removes all entries", () => {
  const cache = new CacheSimulator();
  cache.lookup("a", 10);
  cache.lookup("b", 20);
  assert.equal(cache.size(), 2);
  cache.clear();
  assert.equal(cache.size(), 0);
});

test("CacheSimulator state() exposes entries for inspection", () => {
  const cache = new CacheSimulator();
  cache.lookup("x", 50);
  const s = cache.state();
  assert.equal(s.size, 1);
  assert.equal(s.entries[0]?.key, "x");
  assert.equal(s.entries[0]?.tokens, 50);
});
