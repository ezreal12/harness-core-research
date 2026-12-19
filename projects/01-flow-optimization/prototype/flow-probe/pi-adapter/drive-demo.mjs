import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { FlowProbeExtension } from "./src/extension.ts";

const tmp = await mkdtemp(join(tmpdir(), "fp-runs-"));
const ext = new FlowProbeExtension({
  runsDir: tmp,
  sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  userInput: "Add a flowProbeVersion field to the README.",
});
const ctx = {
  sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  cwd: "/home/user/project",
  agentDir: "/home/user/.pi/agent",
  systemPrompt:
    "You are a coding agent. Tools: read, write. AGENTS.md rules apply.",
  messages: [{ role: "user", content: "Add a flowProbeVersion field to the README.", timestamp: "2026-08-26T01:23:46.000Z" }],
  tools: [{ name: "read_file", description: "Read a file from disk.", parameters: {} }],
  model: { id: "claude-haiku-4-5", provider: "anthropic", maxTokens: 4096 },
  systemPromptOptions: {
    contextFiles: [
      { path: "/home/user/project/AGENTS.md", content: "Always run tests before committing." },
    ],
    skills: [],
  },
};

await ext.onSessionStart(ctx);
await ext.onContextChange(ctx.messages ?? [], ctx);
await ext.before_provider_request_async({ model: "claude-haiku-4-5", messages: [], tools: [], system: "You are a coding agent." }, ctx);
await ext.onToolCall_async({ toolCallId: "tc-001", toolName: "read_file", input: { path: "/home/user/project/README.md" } }, ctx);
await ext.onToolResult_async({ toolCallId: "tc-001", toolName: "read_file", content: "# README\n", latencyMs: 12 }, ctx);
await ext.onSessionEnd(ctx);

const path = ext.jsonlPath();
const content = await readFile(path, "utf8");

// Write to a stable location for replay-engine to pick up
const stablePath = "<HOME>/AppData/Local/Temp/fp-pi-output.jsonl";
await writeFile(stablePath, content, "utf8");
console.log("Wrote", stablePath);

await rm(tmp, { recursive: true, force: true });