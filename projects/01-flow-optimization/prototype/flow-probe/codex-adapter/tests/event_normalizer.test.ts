/*
 * tests/event_normalizer.test.ts — verify each Codex event shape maps to
 * the correct FlowProbe 14-event type and payload.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  _resetEventCounterForTests,
  createNormalizerState,
  normalize,
} from "../src/event_normalizer.ts";
import type { CodexEvent } from "../src/types.ts";

const SESSION = "sess-norm";
const PROMPT = "summarise this file";

function withClock<T>(seed: number, fn: () => T): T {
  let counter = seed;
  const origHrtime = process.hrtime;
  (process as unknown as { hrtime: typeof process.hrtime }).hrtime = (
    sec?: number,
    nano?: number,
  ): [number, number] => {
    counter += 1_000_000; // 1ms in ns
    void sec;
    void nano;
    const seconds = Math.floor(counter / 1_000_000_000);
    const nanos = counter % 1_000_000_000;
    return [seconds, nanos];
  };
  try {
    return fn();
  } finally {
    (process as unknown as { hrtime: typeof process.hrtime }).hrtime = origHrtime;
  }
}

function withState(): ReturnType<typeof createNormalizerState> {
  return createNormalizerState(SESSION, PROMPT);
}

test("normalizer: thread.started → run_started", () => {
  _resetEventCounterForTests();
  withClock(0, () => {
    const state = withState();
    const ev: CodexEvent = {
      type: "thread.started",
      thread_id: "th-1",
      model: "codex-mini",
      harness_version: "0.57.0",
    };
    const result = normalize(ev, state);
    assert.equal(result.events.length, 1);
    const evt = result.events[0]!;
    assert.equal(evt.type, "run_started");
    assert.equal(evt.payload.task_id, `task-${SESSION}`);
    assert.deepEqual(evt.payload.recipe, {
      name: "codex-cli",
      commit: "0".repeat(40),
      source: "https://github.com/openai/codex",
    });
    assert.equal(evt.payload.user_input.redacted, true);
    assert.match(evt.payload.user_input.hash, /^sha256:[0-9a-f]{64}$/);
    assert.equal(evt.payload.environment?.["model_requested"], "codex-mini");
    assert.equal(evt.payload.environment?.["provider"], "openai");
    assert.equal(state.harnessVersion, "0.57.0");
    assert.equal(state.observedModel, "codex-mini");
    assert.equal(result.finished, undefined);
  });
});

test("normalizer: turn.started → context_discovered + model_requested", () => {
  _resetEventCounterForTests();
  withClock(100_000_000, () => {
    const state = withState();
    const result = normalize(
      { type: "turn.started", turn_id: "t-1" },
      state,
    );
    assert.equal(result.events.length, 2);
    assert.equal(result.events[0]!.type, "context_discovered");
    assert.equal(result.events[1]!.type, "model_requested");
    assert.equal(state.turn, 1);
    assert.equal(state.currentRequestId, "req-t-1");
  });
});

test("normalizer: item.created(message/user) → context_discovered", () => {
  _resetEventCounterForTests();
  withClock(200_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    const result = normalize(
      {
        type: "item.created",
        item: {
          type: "message",
          id: "msg-1",
          role: "user",
          content: "hello",
        },
      },
      state,
    );
    assert.equal(result.events.length, 1);
    const evt = result.events[0]!;
    assert.equal(evt.type, "context_discovered");
    assert.equal(evt.payload.source, "user");
    assert.deepEqual(evt.payload.segment_ids, ["seg-msg-1"]);
  });
});

test("normalizer: item.created(tool_call) → tool_planned (with risk_class)", () => {
  _resetEventCounterForTests();
  withClock(300_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    const result = normalize(
      {
        type: "item.created",
        item: {
          type: "tool_call",
          id: "tc-1",
          call_id: "call-1",
          name: "shell",
          arguments: { command: "ls" },
        },
      },
      state,
    );
    assert.equal(result.events.length, 1);
    const evt = result.events[0]!;
    assert.equal(evt.type, "tool_planned");
    assert.equal(evt.payload.tool_call_id, "call-1");
    assert.equal(evt.payload.tool_name, "shell");
    assert.equal(evt.payload.parent_request_id, "req-t-1");
    assert.equal(evt.payload.risk_class, "execute");
    assert.match(
      evt.payload.arguments_redacted.hash,
      /^sha256:[0-9a-f]{64}$/,
    );
    assert.deepEqual(evt.payload.arguments_redacted.arg_keys, ["command"]);
    assert.equal(state.totalUsage.tool_calls, 1);
  });
});

test("normalizer: item.created(tool_call read_file) → risk_class=read", () => {
  _resetEventCounterForTests();
  withClock(300_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    const result = normalize(
      {
        type: "item.created",
        item: {
          type: "tool_call",
          id: "tc-r",
          call_id: "call-r",
          name: "read_file",
          arguments: { path: "/tmp/x" },
        },
      },
      state,
    );
    const evt = result.events[0]!;
    assert.equal(evt.type, "tool_planned");
    assert.equal(evt.payload.risk_class, "read");
  });
});

test("normalizer: item.created(reasoning) → context_discovered (source=system)", () => {
  _resetEventCounterForTests();
  withClock(350_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    const result = normalize(
      {
        type: "item.created",
        item: { type: "reasoning", id: "r-1", text: "thinking" },
      },
      state,
    );
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0]!.payload.source, "system");
  });
});

test("normalizer: item.created(tool_call) and item.completed(tool_result) pair → started+completed", () => {
  _resetEventCounterForTests();
  withClock(400_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    normalize(
      {
        type: "item.created",
        item: {
          type: "tool_call",
          id: "tc-1",
          call_id: "call-1",
          name: "shell",
          arguments: {},
        },
      },
      state,
    );
    const result = normalize(
      {
        type: "item.completed",
        item: {
          type: "tool_result",
          id: "tr-1",
          call_id: "call-1",
          output: "ok",
          status: "ok",
          latency_ms: 8,
        },
      },
      state,
    );
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0]!.type, "tool_completed");
  });
});

test("normalizer: turn.completed → model_completed with usage", () => {
  _resetEventCounterForTests();
  withClock(500_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    normalize(
      {
        type: "turn.completed",
        turn_id: "t-1",
        usage: { input_tokens: 100, output_tokens: 42 },
        finish_reason: "stop",
      },
      state,
    );
    const result = normalize(
      {
        type: "turn.completed",
        turn_id: "t-1",
        usage: { input_tokens: 100, output_tokens: 42 },
        finish_reason: "stop",
      },
      state,
    );
    assert.equal(result.events.length, 1);
    const evt = result.events[0]!;
    assert.equal(evt.type, "model_completed");
    assert.equal(evt.payload.usage.input_tokens, 100);
    assert.equal(evt.payload.usage.output_tokens, 42);
    assert.equal(evt.payload.finish_reason, "end_turn");
    assert.equal(state.totalUsage.input_tokens, 200);
    assert.equal(state.totalUsage.output_tokens, 84);
  });
});

test("normalizer: thread.completed → run_finished (terminal)", () => {
  _resetEventCounterForTests();
  withClock(600_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    normalize(
      {
        type: "turn.completed",
        turn_id: "t-1",
        usage: { input_tokens: 10, output_tokens: 5 },
        finish_reason: "stop",
      },
      state,
    );
    const result = normalize(
      {
        type: "thread.completed",
        thread_id: "th-1",
        status: "success",
        total_cost_usd: 0.00042,
      },
      state,
    );
    assert.equal(result.events.length, 0);
    assert.ok(result.finished);
    assert.equal(result.finished!.status, "success");
    assert.equal(result.finished!.total_usage.input_tokens, 10);
    assert.equal(result.finished!.total_usage.output_tokens, 5);
    assert.equal(result.finished!.total_cost_usd, 0.00042);
    assert.equal(result.finished!.exit_reason, "codex.success");
    assert.ok(result.finished!.summary_redacted?.hash.startsWith("sha256:"));
  });
});

test("normalizer: error → state_changed", () => {
  _resetEventCounterForTests();
  withClock(700_000_000, () => {
    const state = withState();
    const result = normalize(
      { type: "error", message: "rate limited" },
      state,
    );
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0]!.type, "state_changed");
  });
});

test("normalizer: log events are dropped (no events emitted)", () => {
  _resetEventCounterForTests();
  withClock(750_000_000, () => {
    const state = withState();
    const result = normalize(
      { type: "log", level: "info", message: "starting turn" },
      state,
    );
    assert.equal(result.events.length, 0);
    assert.equal(result.finished, undefined);
  });
});

test("normalizer: a full happy-path sequence produces the expected event types in order", () => {
  _resetEventCounterForTests();
  withClock(800_000_000, () => {
    const state = withState();
    const events: CodexEvent[] = [
      { type: "thread.started", thread_id: "th-1", model: "codex-mini" },
      { type: "turn.started", turn_id: "t-1" },
      {
        type: "item.created",
        item: {
          type: "message",
          id: "msg-u",
          role: "user",
          content: "hi",
        },
      },
      {
        type: "item.created",
        item: {
          type: "tool_call",
          id: "tc-1",
          call_id: "call-1",
          name: "shell",
          arguments: { cmd: "echo hi" },
        },
      },
      {
        type: "item.completed",
        item: {
          type: "tool_result",
          id: "tr-1",
          call_id: "call-1",
          output: "hi",
          status: "ok",
          latency_ms: 5,
        },
      },
      {
        type: "turn.completed",
        turn_id: "t-1",
        usage: { input_tokens: 5, output_tokens: 3 },
        finish_reason: "stop",
      },
      { type: "thread.completed", thread_id: "th-1", status: "success" },
    ];
    const out: string[] = [];
    for (const e of events) {
      const r = normalize(e, state);
      for (const v of r.events) out.push(v.type);
    }
    assert.deepEqual(out, [
      "run_started",
      "context_discovered",
      "model_requested",
      "context_discovered",
      "tool_planned",
      "tool_completed",
      "model_completed",
    ]);
    assert.ok(state.totalUsage.tool_calls === 1);
  });
});

test("normalizer: tool_call with explicit risk_class passes through", () => {
  _resetEventCounterForTests();
  withClock(900_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    const result = normalize(
      {
        type: "item.created",
        item: {
          type: "tool_call",
          id: "tc-x",
          call_id: "call-x",
          name: "shell",
          arguments: {},
          risk_class: "execute",
        },
      },
      state,
    );
    assert.equal(result.events[0]!.payload.risk_class, "execute");
  });
});

test("normalizer: tool_result without matching tool_call drops the event", () => {
  _resetEventCounterForTests();
  withClock(1_000_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    const result = normalize(
      {
        type: "item.completed",
        item: {
          type: "tool_result",
          id: "tr-orphan",
          call_id: "call-unknown",
          output: "x",
          status: "ok",
        },
      },
      state,
    );
    assert.equal(result.events.length, 0);
  });
});

test("normalizer: finish_reason mapping covers error and tool_use", () => {
  _resetEventCounterForTests();
  withClock(1_100_000_000, () => {
    const state = withState();
    normalize({ type: "turn.started", turn_id: "t-1" }, state);
    const r1 = normalize(
      {
        type: "turn.completed",
        turn_id: "t-1",
        usage: { input_tokens: 1, output_tokens: 1 },
        finish_reason: "error",
      },
      state,
    );
    assert.equal(r1.events[0]!.payload.finish_reason, "error");

    normalize({ type: "turn.started", turn_id: "t-2" }, state);
    const r2 = normalize(
      {
        type: "turn.completed",
        turn_id: "t-2",
        usage: { input_tokens: 1, output_tokens: 1 },
        finish_reason: "tool_use",
      },
      state,
    );
    assert.equal(r2.events[0]!.payload.finish_reason, "tool_use");
  });
});
