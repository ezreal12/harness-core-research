/*
 * opencode-adapter/src/plugin.ts — OpenCode plugin default export.
 *
 * Adapter attaches via OpenCode's plugin system (anomalyco/opencode). The
 * function returned here is invoked once at startup with the standard
 * `{ project, client, $, directory, worktree }` context, and must return
 * an object containing hook handlers.
 *
 * Per OpenCode plugin docs:
 *   https://opencode.ai/docs/plugins/
 *
 * All hook handlers are read-only — the input/output objects are never
 * mutated. Event emission goes through OpenCodeEventEmitter which writes
 * one JSONL file per session to ${runsDir}/opencode/<session_id>.jsonl.
 */
import { getEnv, clearEnvCache } from "../../common/dist/index.js";
import { OpenCodeEventEmitter } from "./event_emitter.ts";
const OPENCODE_PLUGIN_VERSION = "0.1.0";
const DEFAULT_HARNESS_VERSION = "dev";
const DEFAULT_RECIPE = {
    name: "opencode",
    commit: "0000000000000000000000000000000000000000",
    source: "https://github.com/anomalyco/opencode",
};
const HARNESS_NAME = "opencode";
function makeRegistry() {
    return { bySession: new Map() };
}
function resolveRecipe() {
    return {
        name: DEFAULT_RECIPE.name,
        commit: DEFAULT_RECIPE.commit,
        source: DEFAULT_RECIPE.source,
    };
}
function getOrCreateEmitter(reg, sessionId) {
    const existing = reg.bySession.get(sessionId);
    if (existing)
        return existing;
    const emitter = new OpenCodeEventEmitter({
        runsDir: getEnv().RUNS_DIR || "runs",
        harness: HARNESS_NAME,
        sessionId,
        recipe: resolveRecipe(),
        flowProbeVersion: OPENCODE_PLUGIN_VERSION,
        harnessVersion: DEFAULT_HARNESS_VERSION,
    });
    reg.bySession.set(sessionId, emitter);
    return emitter;
}
export async function createFlowProbePlugin(ctx) {
    void ctx;
    clearEnvCache();
    const registry = makeRegistry();
    const hooks = {
        "chat.message": async (input, output) => {
            const e = getOrCreateEmitter(registry, input.sessionID);
            await e.onChatMessage(input, output);
        },
        "chat.params": async (input, output) => {
            const e = getOrCreateEmitter(registry, input.sessionID);
            await e.onChatParams(input, output);
        },
        "chat.headers": async (_input, _output) => {
            return;
        },
        "tool.execute.before": async (input, output) => {
            const e = getOrCreateEmitter(registry, input.sessionID);
            await e.onToolExecuteBefore(input, output);
        },
        "tool.execute.after": async (input, output) => {
            const e = getOrCreateEmitter(registry, input.sessionID);
            await e.onToolExecuteAfter(input, output);
        },
        "experimental.chat.messages.transform": async (_input, _output) => {
            return;
        },
        "experimental.chat.system.transform": async (_input, _output) => {
            return;
        },
        __flowprobe: {
            version: OPENCODE_PLUGIN_VERSION,
            close: async () => {
                const out = {};
                for (const [sid, e] of registry.bySession) {
                    out[sid] = await e.close();
                }
                return out;
            },
            paths: () => {
                const out = {};
                for (const [sid, e] of registry.bySession)
                    out[sid] = e.path();
                return out;
            },
            registry,
        },
    };
    return hooks;
}
export default async function FlowProbeOpenCodePlugin(ctx) {
    const plugin = await createFlowProbePlugin(ctx);
    const hooks = {
        "chat.message": plugin["chat.message"],
        "chat.params": plugin["chat.params"],
        "chat.headers": plugin["chat.headers"],
        "tool.execute.before": plugin["tool.execute.before"],
        "tool.execute.after": plugin["tool.execute.after"],
        "experimental.chat.messages.transform": plugin["experimental.chat.messages.transform"],
        "experimental.chat.system.transform": plugin["experimental.chat.system.transform"],
    };
    return hooks;
}
export { FlowProbeOpenCodePlugin };
export { OpenCodeEventEmitter } from "./event_emitter.ts";
export { buildToolPlanned, buildToolCompleted, mapRiskClass, redactArguments, riskRequiresApproval, } from "./tool_mapper.ts";
export { messagesToSegments, systemPromptToSegments, messageToSegment, toolResultToSegment, roleToSource, tierForSource, } from "./context_mapper.ts";
//# sourceMappingURL=plugin.js.map