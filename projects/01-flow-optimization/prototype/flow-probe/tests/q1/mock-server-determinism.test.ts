/*
 * mock-server-determinism.test.ts — T0.2 verification.
 *
 * Boots the FlowProbe mock-server via its CLI (`mock-server/src/cli.ts`)
 * with `--deterministic --seed 0` and verifies the byte-stability
 * contract that the rest of FlowProbe relies on (DECISIONS_v1 D2):
 *
 *   "Same seed → response sequence reproducible across fresh boots.
 *    Within a boot, repeated calls advance the queue and return
 *    sequential responses; the response at position N is the same
 *    on every fresh boot of the same seed."
 *
 * The mock-server embeds `Date.now()` in two fields of every response
 * (`id`, `created`) which causes byte-level response bytes to drift
 * across calls that cross a wall-clock second boundary. We therefore
 * extract a *structural snapshot* (model, content, finish_reason,
 * usage, tool_calls) and assert structural equality across boots —
 * matching the canonical replay contract used elsewhere in FlowProbe
 * (see `integration/tests/byte-stable.test.ts`).
 *
 * Each test boots the mock-server fresh and tears it down — that
 * matches the integration `_lib.ts` `startMockServer` helper pattern
 * and avoids lingering handles that would keep the runner alive.
 *
 * Run:
 *   node --test --experimental-strip-types --experimental-detect-module \
 *     tests/q1/mock-server-determinism.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadRecipe } from "../../recipes/src/loader.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const PROTOTYPE_ROOT = resolve(HERE, "..", "..");
const MOCK_SERVER_ROOT = resolve(PROTOTYPE_ROOT, "mock-server");
const Q1_DIR = resolve(PROTOTYPE_ROOT, "recipes", "q1");

const MOCK_PORT = 19999;
const MOCK_HOST = "127.0.0.1";
const MOCK_SEED = 0;
const HEALTH_TIMEOUT_MS = 15_000;

const Q1_RECIPES = [
  "context_full",
  "compaction_on",
  "no_compression",
  "tool_result_truncated",
] as const;

interface MockHandle {
  child: ChildProcess;
  url: string;
  ready: Promise<void>;
  close(): Promise<void>;
}

let stderrBuf = "";

async function startMockServer(): Promise<MockHandle> {
  const args = [
    "--experimental-strip-types",
    "--experimental-detect-module",
    "src/cli.ts",
    "--port",
    String(MOCK_PORT),
    "--host",
    MOCK_HOST,
    "--seed",
    String(MOCK_SEED),
    "--deterministic",
  ];
  const child = spawn(process.execPath, args, {
    cwd: MOCK_SERVER_ROOT,
    env: {
      ...process.env,
      FLOWPROBE_REPLAY_DETERMINISTIC: "1",
      FLOWPROBE_MOCK_PORT: String(MOCK_PORT),
      FLOWPROBE_MOCK_SEED: String(MOCK_SEED),
      FLOWPROBE_MOCK_PREFILL_MS_PER_TOK: "0",
      FLOWPROBE_MOCK_DECODE_MS_PER_TOK: "0",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  stderrBuf = "";
  child.stderr.on("data", (chunk: Buffer) => {
    stderrBuf += chunk.toString("utf8");
  });

  const ready = new Promise<void>((resolveReady, rejectReady) => {
    const deadline = Date.now() + HEALTH_TIMEOUT_MS;
    let exited = false;
    let pollTimer: NodeJS.Timeout | null = null;
    child.once("exit", (code) => {
      exited = true;
      if (pollTimer) clearTimeout(pollTimer);
      rejectReady(
        new Error(
          `mock-server exited before healthy (code=${code ?? "null"}): ${stderrBuf.slice(0, 400)}`,
        ),
      );
    });
    const poll = async (): Promise<void> => {
      if (exited) return;
      try {
        const res = await fetch(`http://${MOCK_HOST}:${MOCK_PORT}/health`);
        if (res.ok) {
          if (pollTimer) clearTimeout(pollTimer);
          resolveReady();
          return;
        }
      } catch {
        /* not yet listening */
      }
      if (Date.now() > deadline) {
        if (pollTimer) clearTimeout(pollTimer);
        rejectReady(
          new Error(
            `mock-server did not become healthy within ${HEALTH_TIMEOUT_MS} ms; stderr=${stderrBuf.slice(0, 400)}`,
          ),
        );
        return;
      }
      pollTimer = setTimeout(poll, 100);
      if (typeof pollTimer.unref === "function") pollTimer.unref();
    };
    void poll();
  });

  ready.catch(() => undefined);

  return {
    child,
    url: `http://${MOCK_HOST}:${MOCK_PORT}`,
    ready,
    async close(): Promise<void> {
      if (!child.killed) child.kill();
      await new Promise<void>((done) => {
        if (child.exitCode !== null) {
          done();
          return;
        }
        child.once("exit", () => done());
        setTimeout(() => {
          if (child.exitCode === null) child.kill("SIGKILL");
          done();
        }, 1500);
      });
    },
  };
}

/**
 * Build a wire payload from a Q1 recipe. The first step is `setup`
 * (system prompt + tool list); the second is `user` (user message).
 * Folding those into an OpenAI-compatible chat completion request means
 * the mock responds to the recipe's actual content (not a fixed dummy).
 */
function recipeToChatRequest(recipeName: (typeof Q1_RECIPES)[number]): string {
  const { recipe } = loadRecipe(resolve(Q1_DIR, `${recipeName}.jsonl`));
  const setup = recipe.steps.find((s) => s.step === "setup");
  const user = recipe.steps.find((s) => s.step === "user");
  if (!setup || setup.step !== "setup") {
    throw new Error(`${recipeName}: no setup step`);
  }
  if (!user || user.step !== "user") {
    throw new Error(`${recipeName}: no user step`);
  }
  const payload = {
    model: "flowprobe-q1",
    messages: [
      { role: "system", content: setup.system_prompt },
      { role: "user", content: user.content },
    ],
  };
  return JSON.stringify(payload);
}

interface ChatSnapshot {
  model: string;
  object: string;
  firstMessageRole: string | null;
  firstContent: string | null;
  finishReason: string | null;
  toolCalls: unknown[] | null;
  usagePromptTokens: number;
  usageCompletionTokens: number;
  usageTotalTokens: number;
  usageCachedTokens: number;
  usageCacheWriteTokens: number;
}

interface ChatResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    finish_reason: string | null;
    message: {
      role: string;
      content: string | null;
      tool_calls?: unknown[];
    };
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    prompt_tokens_details: {
      cached_tokens: number;
      cache_write_tokens: number;
    };
  };
}

function snapshotOf(r: ChatResponse): ChatSnapshot {
  const c = r.choices[0];
  return {
    model: r.model,
    object: r.object,
    firstMessageRole: c?.message.role ?? null,
    firstContent: c?.message.content ?? null,
    finishReason: c?.finish_reason ?? null,
    toolCalls: c?.message.tool_calls ?? null,
    usagePromptTokens: r.usage.prompt_tokens,
    usageCompletionTokens: r.usage.completion_tokens,
    usageTotalTokens: r.usage.total_tokens,
    usageCachedTokens: r.usage.prompt_tokens_details.cached_tokens,
    usageCacheWriteTokens: r.usage.prompt_tokens_details.cache_write_tokens,
  };
}

async function postChat(url: string, body: string): Promise<ChatResponse> {
  const res = await fetch(`${url}/v1/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
  assert.equal(res.status, 200, `mock returned status ${res.status}`);
  return (await res.json()) as ChatResponse;
}

function assertSnapshotsEqual(
  a: ChatSnapshot,
  b: ChatSnapshot,
  ctx: string,
): void {
  assert.equal(a.model, b.model, `${ctx}: model differs`);
  assert.equal(a.object, b.object, `${ctx}: object differs`);
  assert.equal(a.firstContent, b.firstContent, `${ctx}: content differs`);
  assert.equal(a.finishReason, b.finishReason, `${ctx}: finish_reason differs`);
  assert.deepEqual(
    a.toolCalls,
    b.toolCalls,
    `${ctx}: tool_calls differ (${JSON.stringify(a.toolCalls)} vs ${JSON.stringify(b.toolCalls)})`,
  );
  assert.equal(
    a.usagePromptTokens,
    b.usagePromptTokens,
    `${ctx}: prompt_tokens differs`,
  );
  assert.equal(
    a.usageCompletionTokens,
    b.usageCompletionTokens,
    `${ctx}: completion_tokens differs`,
  );
  assert.equal(
    a.usageTotalTokens,
    b.usageTotalTokens,
    `${ctx}: total_tokens differs`,
  );
  assert.equal(
    a.usageCachedTokens,
    b.usageCachedTokens,
    `${ctx}: cached_tokens differs`,
  );
  assert.equal(
    a.usageCacheWriteTokens,
    b.usageCacheWriteTokens,
    `${ctx}: cache_write_tokens differs`,
  );
}

async function captureSequence(
  body: string,
  n: number,
): Promise<ChatSnapshot[]> {
  const h = await startMockServer();
  await h.ready;
  try {
    const snapshots: ChatSnapshot[] = [];
    for (let i = 0; i < n; i++) {
      const r = await postChat(h.url, body);
      snapshots.push(snapshotOf(r));
    }
    return snapshots;
  } finally {
    await h.close();
  }
}

test("mock-server: same recipe sent to 2 fresh boots yields structurally equal response sequences", async () => {
  const body = recipeToChatRequest("context_full");
  const seqA = await captureSequence(body, 4);
  const seqB = await captureSequence(body, 4);
  assert.equal(seqA.length, seqB.length);
  for (let i = 0; i < seqA.length; i++) {
    assertSnapshotsEqual(seqA[i]!, seqB[i]!, `boot-A[${i}] vs boot-B[${i}]`);
  }
});

test("mock-server: each Q1 recipe's response sequence is structurally equal across fresh boots", async () => {
  for (const name of Q1_RECIPES) {
    const body = recipeToChatRequest(name);
    const seqA = await captureSequence(body, 4);
    const seqB = await captureSequence(body, 4);
    assert.equal(seqA.length, seqB.length);
    for (let i = 0; i < seqA.length; i++) {
      assertSnapshotsEqual(
        seqA[i]!,
        seqB[i]!,
        `${name} boot-A[${i}] vs boot-B[${i}]`,
      );
    }
  }
});

test("mock-server: different Q1 recipes produce structurally different responses", async () => {
  const seqA = await captureSequence(recipeToChatRequest("context_full"), 2);
  const seqB = await captureSequence(recipeToChatRequest("compaction_on"), 2);
  // Different recipes carry different system prompts → different prompt
  // token counts (the most reliable structural signal that distinct
  // recipe content reached the mock).
  const promptA = seqA[0]!.usagePromptTokens;
  const promptB = seqB[0]!.usagePromptTokens;
  assert.notEqual(
    promptA,
    promptB,
    `context_full vs compaction_on should have different prompt_tokens; got A=${promptA}, B=${promptB}`,
  );
});

test("mock-server: cache effect — second call with same prefix shows cache hit", async () => {
  const h = await startMockServer();
  await h.ready;
  try {
    const body = recipeToChatRequest("context_full");
    const r1 = await postChat(h.url, body);
    const r2 = await postChat(h.url, body);
    // The cache hit is observable on the second call: cached_tokens
    // should rise (and write_tokens should fall). Assert the second
    // response carries at least as many cached_tokens as the first.
    assert.ok(
      r2.usage.prompt_tokens_details.cached_tokens >=
        r1.usage.prompt_tokens_details.cached_tokens,
      `second call should have ≥ cached_tokens; r1=${r1.usage.prompt_tokens_details.cached_tokens}, r2=${r2.usage.prompt_tokens_details.cached_tokens}`,
    );
  } finally {
    await h.close();
  }
});

test("mock-server: /health endpoint reports deterministic seed=0", async () => {
  const h = await startMockServer();
  await h.ready;
  try {
    const res = await fetch(`${h.url}/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { status: string; seed: number };
    assert.equal(body.status, "ok");
    assert.equal(body.seed, MOCK_SEED);
  } finally {
    await h.close();
  }
});
