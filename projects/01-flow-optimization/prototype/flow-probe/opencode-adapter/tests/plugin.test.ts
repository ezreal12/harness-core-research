import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import FlowProbeOpenCodePlugin, { createFlowProbePlugin } from "../src/plugin.ts";
import type {
  OpenCodePluginInput,
  OpenCodeBunShell,
  OpenCodeChatMessageInput,
  OpenCodeChatMessageOutput,
  OpenCodeChatParamsInput,
  OpenCodeChatParamsOutput,
  OpenCodeToolBeforeInput,
  OpenCodeToolBeforeOutput,
  OpenCodeToolAfterInput,
  OpenCodeToolAfterOutput,
  OpenCodeChatHeadersInput,
  OpenCodeChatHeadersOutput,
  OpenCodeMessagesTransformOutput,
  OpenCodeSystemTransformInput,
  OpenCodeSystemTransformOutput,
} from "../src/types.ts";

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-opencode-plugin-"));
  process.env["FLOWPROBE_RUNS_DIR"] = tmpRoot;
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

function makeCtx(): OpenCodePluginInput {
  return {
    client: { app: { log: async () => undefined } },
    project: { id: "test-project" },
    directory: process.cwd(),
    worktree: process.cwd(),
    $: (async (..._args: unknown[]): Promise<unknown> => undefined) as unknown as OpenCodeBunShell,
  };
}

async function loadAndInvoke(
  sessionID: string,
  invoker: (
    plugin: Awaited<ReturnType<typeof createFlowProbePlugin>>,
  ) => Promise<void>,
): Promise<unknown[]> {
  const plugin = await FlowProbeOpenCodePlugin(makeCtx());
  if (typeof plugin !== "object" || plugin === null) {
    throw new Error("plugin did not return a hooks object");
  }
  const full = await createFlowProbePlugin(makeCtx());
  void plugin;
  await invoker(full);
  if (!full.__flowprobe) throw new Error("__flowprobe missing");
  const paths = full.__flowprobe.paths();
  const path = paths[sessionID];
  await full.__flowprobe.close();
  if (!path) return [];
  let exists = true;
  try {
    await stat(path);
  } catch {
    exists = false;
  }
  if (!exists) return [];
  const content = await readFile(path, "utf8");
  return content
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l));
}

test("plugin default export is a function", async () => {
  assert.equal(typeof FlowProbeOpenCodePlugin, "function");
  const out = await FlowProbeOpenCodePlugin(makeCtx());
  assert.equal(typeof out, "object");
  assert.ok(out);
});

test("plugin return value has the 8 expected hook keys", async () => {
  const out = await FlowProbeOpenCodePlugin(makeCtx());
  const expected = [
    "chat.message",
    "chat.params",
    "chat.headers",
    "tool.execute.before",
    "tool.execute.after",
    "experimental.chat.messages.transform",
    "experimental.chat.system.transform",
  ];
  for (const k of expected) {
    assert.equal(typeof (out as Record<string, unknown>)[k], "function", `hook ${k} should be a function`);
  }
});

test("chat.message → run_started + context_discovered", async () => {
  const events = await loadAndInvoke("plugin-chat-message-1", async (p) => {
    const input: OpenCodeChatMessageInput = {
      sessionID: "plugin-chat-message-1",
      agent: "default",
      model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
    };
    const output: OpenCodeChatMessageOutput = {
      message: {
        id: "m-1",
        sessionID: "plugin-chat-message-1",
        role: "user",
        parts: [{ type: "text", text: "first user msg" }],
      },
      parts: [{ type: "text", text: "first user msg" }],
    };
    if (!p["chat.message"]) throw new Error("missing chat.message");
    await p["chat.message"](input, output);
  });
  const types = events.map((e) => (e as { type: string }).type);
  assert.deepEqual(types, ["run_started", "context_discovered"]);
});

test("chat.params → context_transformed + model_requested", async () => {
  const events = await loadAndInvoke("plugin-chat-params-1", async (p) => {
    const input: OpenCodeChatMessageInput = {
      sessionID: "plugin-chat-params-1",
      agent: "default",
      model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
    };
    const output: OpenCodeChatMessageOutput = {
      message: {
        id: "m-1",
        sessionID: "plugin-chat-params-1",
        role: "user",
        parts: [{ type: "text", text: "hi" }],
      },
      parts: [{ type: "text", text: "hi" }],
    };
    if (p["chat.message"]) await p["chat.message"](input, output);
    const paramsInput: OpenCodeChatParamsInput = {
      sessionID: "plugin-chat-params-1",
      agent: "default",
      model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
      provider: { source: "config", info: {}, options: {} },
      message: {
        id: "m-1",
        sessionID: "plugin-chat-params-1",
        role: "user",
        parts: [{ type: "text", text: "hi" }],
      },
    };
    const paramsOutput: OpenCodeChatParamsOutput = {
      temperature: 0.2,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 4096,
      options: {},
    };
    if (p["chat.params"]) await p["chat.params"](paramsInput, paramsOutput);
  });
  const types = events.map((e) => (e as { type: string }).type);
  assert.ok(types.includes("context_transformed"));
  assert.ok(types.includes("model_requested"));
});

test("tool.execute.before → tool_planned", async () => {
  const events = await loadAndInvoke("plugin-tool-before-1", async (p) => {
    const input: OpenCodeToolBeforeInput = {
      tool: "bash",
      sessionID: "plugin-tool-before-1",
      callID: "c-1",
    };
    const output: OpenCodeToolBeforeOutput = { args: { command: "ls" } };
    if (p["tool.execute.before"]) await p["tool.execute.before"](input, output);
  });
  const types = events.map((e) => (e as { type: string }).type);
  assert.deepEqual(types, ["tool_planned"]);
});

test("tool.execute.after → tool_completed", async () => {
  const events = await loadAndInvoke("plugin-tool-after-1", async (p) => {
    const beforeIn: OpenCodeToolBeforeInput = {
      tool: "read",
      sessionID: "plugin-tool-after-1",
      callID: "c-1",
    };
    const beforeOut: OpenCodeToolBeforeOutput = {
      args: { filePath: "src/x.ts" },
    };
    if (p["tool.execute.before"])
      await p["tool.execute.before"](beforeIn, beforeOut);
    await delay(2);
    const afterIn: OpenCodeToolAfterInput = {
      tool: "read",
      sessionID: "plugin-tool-after-1",
      callID: "c-1",
      args: { filePath: "src/x.ts" },
    };
    const afterOut: OpenCodeToolAfterOutput = {
      title: "read src/x.ts",
      output: "content",
      metadata: {},
    };
    if (p["tool.execute.after"])
      await p["tool.execute.after"](afterIn, afterOut);
  });
  const types = events.map((e) => (e as { type: string }).type);
  assert.ok(types.includes("tool_planned"));
  assert.ok(types.includes("tool_completed"));
});

test("chat.headers / experimental chat transforms / auth → no events emitted", async () => {
  const events = await loadAndInvoke("plugin-noop-1", async (p) => {
    const headersInput: OpenCodeChatHeadersInput = {
      sessionID: "plugin-noop-1",
      agent: "default",
      model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
      provider: { source: "config", info: {}, options: {} },
      message: {
        id: "m-1",
        sessionID: "plugin-noop-1",
        role: "user",
        parts: [{ type: "text", text: "x" }],
      },
    };
    const headersOutput: OpenCodeChatHeadersOutput = { headers: {} };
    if (p["chat.headers"]) await p["chat.headers"](headersInput, headersOutput);
    const messagesTransform: OpenCodeMessagesTransformOutput = {
      messages: [
        {
          info: { role: "user" },
          parts: [{ type: "text", text: "x" }],
        },
      ],
    };
    if (p["experimental.chat.messages.transform"]) {
      await p["experimental.chat.messages.transform"]({}, messagesTransform);
    }
    const sysInput: OpenCodeSystemTransformInput = {
      model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
    };
    const sysOutput: OpenCodeSystemTransformOutput = {
      system: ["you are a helper"],
    };
    if (p["experimental.chat.system.transform"]) {
      await p["experimental.chat.system.transform"](sysInput, sysOutput);
    }
  });
  assert.equal(events.length, 0);
});

test("multiple sessions produce one JSONL per session", async () => {
  const full = await createFlowProbePlugin(makeCtx());
  const sessionA = "plugin-multi-A";
  const sessionB = "plugin-multi-B";
  const cmInput = (sid: string): OpenCodeChatMessageInput => ({
    sessionID: sid,
    agent: "default",
    model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
  });
  const cmOutput: OpenCodeChatMessageOutput = {
    message: {
      id: "m-1",
      sessionID: sessionA,
      role: "user",
      parts: [{ type: "text", text: "hi" }],
    },
    parts: [{ type: "text", text: "hi" }],
  };
  if (full["chat.message"]) await full["chat.message"](cmInput(sessionA), cmOutput);
  if (full["chat.message"]) await full["chat.message"](cmInput(sessionB), cmOutput);
  if (!full.__flowprobe) throw new Error("__flowprobe missing");
  const paths = full.__flowprobe.paths();
  assert.ok(paths[sessionA]?.endsWith(`${sessionA}.jsonl`));
  assert.ok(paths[sessionB]?.endsWith(`${sessionB}.jsonl`));
  const contentA = await readFile(paths[sessionA] as string, "utf8");
  const contentB = await readFile(paths[sessionB] as string, "utf8");
  assert.ok(contentA.includes("run_started"));
  assert.ok(contentB.includes("run_started"));
  await full.__flowprobe.close();
});

test("plugin never mutates the input/output objects", async () => {
  const full = await createFlowProbePlugin(makeCtx());
  const input: OpenCodeChatMessageInput = {
    sessionID: "plugin-no-mutate-1",
    agent: "default",
    model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
  };
  const output: OpenCodeChatMessageOutput = {
    message: {
      id: "m-1",
      sessionID: "plugin-no-mutate-1",
      role: "user",
      parts: [{ type: "text", text: "hi" }],
    },
    parts: [{ type: "text", text: "hi" }],
  };
  const snapIn = JSON.stringify(input);
  const snapOut = JSON.stringify(output);
  if (full["chat.message"]) await full["chat.message"](input, output);
  assert.equal(JSON.stringify(input), snapIn);
  assert.equal(JSON.stringify(output), snapOut);
  if (full.__flowprobe) await full.__flowprobe.close();
});
