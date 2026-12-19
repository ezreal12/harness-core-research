import { test } from "node:test";
import assert from "node:assert/strict";
import {
  countMessageContent,
  countTokens,
} from "../src/token_estimator.ts";

test("countTokens returns 0 for empty / whitespace input", () => {
  assert.equal(countTokens(""), 0);
  assert.equal(countTokens("   \n\t "), 0);
});

test("countTokens is deterministic", () => {
  const a = countTokens("the quick brown fox jumps over the lazy dog");
  const b = countTokens("the quick brown fox jumps over the lazy dog");
  assert.equal(a, b);
});

test("countTokens grows monotonically with length", () => {
  const short = countTokens("hello world");
  const medium = countTokens("hello world this is a longer sentence");
  const long = countTokens(
    "hello world this is a longer sentence that contains more words and characters than the previous examples combined",
  );
  assert.ok(short < medium, `expected ${short} < ${medium}`);
  assert.ok(medium < long, `expected ${medium} < ${long}`);
});

test("countTokens returns at least 1 for non-empty input", () => {
  assert.ok(countTokens("a") >= 1);
  assert.ok(countTokens("hi") >= 1);
});

test("countMessageContent handles string content", () => {
  assert.equal(countMessageContent("hello world"), countTokens("hello world"));
  assert.equal(countMessageContent(""), 0);
  assert.equal(countMessageContent(null), 0);
  assert.equal(countMessageContent(undefined), 0);
});

test("countMessageContent sums text parts in an array payload", () => {
  const parts = [
    { type: "text", text: "hello" },
    { type: "text", text: "world" },
  ] as const;
  const total = countMessageContent(parts);
  assert.equal(total, countTokens("hello") + countTokens("world"));
});

test("countMessageContent ignores non-text parts", () => {
  const parts = [
    { type: "text", text: "hello" },
    // @ts-expect-error: testing runtime robustness
    { type: "image", text: 42 },
  ];
  assert.equal(countMessageContent(parts), countTokens("hello"));
});
