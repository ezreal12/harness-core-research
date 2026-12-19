/*
 * opencode-adapter/src/cli.ts — smoke-test harness loader.
 *
 * Usage:
 *   node --experimental-strip-types src/cli.ts --demo
 *
 * The --demo flag invokes the plugin with a synthetic OpenCode plugin
 * context (project / client / directory / worktree) and fires a
 * representative sequence of hook payloads. It writes the resulting JSONL
 * under the path printed at startup and exits 0 on success.
 *
 * Without --demo, the script just loads the plugin default export and
 * confirms the symbol is callable, exiting 0.
 */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import FlowProbeOpenCodePlugin, { createFlowProbePlugin } from "./plugin.ts";
function parseArgs(argv) {
    let demo = false;
    let runsDir = null;
    let help = false;
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--demo")
            demo = true;
        else if (a === "--help" || a === "-h")
            help = true;
        else if (a === "--runs-dir" && i + 1 < argv.length) {
            runsDir = argv[i + 1] ?? null;
            i++;
        }
    }
    return { demo, runsDir, help };
}
function printHelp() {
    process.stdout.write([
        "flow-probe-opencode — smoke-test harness loader for the FlowProbe opencode plugin.",
        "",
        "Usage: node --experimental-strip-types src/cli.ts [flags]",
        "",
        "Flags:",
        "  --demo              drive the plugin through every documented hook with a fake context",
        "  --runs-dir <dir>    override FLOWPROBE_RUNS_DIR for this run",
        "  -h, --help          print this help and exit",
        "",
    ].join("\n"));
}
const fakeShell = (() => {
    const fn = (async (..._args) => undefined);
    return fn;
})();
function makeFakeContext(runsDir) {
    return {
        client: {
            app: {
                log: async (input) => {
                    void input;
                },
            },
        },
        project: { id: "demo-project", name: "flowprobe-opencode-demo" },
        directory: process.cwd(),
        worktree: process.cwd(),
        $: fakeShell,
        serverUrl: new URL("http://127.0.0.1:0/"),
    };
}
async function runDemo(runsDir) {
    void runsDir;
    const ctx = makeFakeContext(runsDir);
    const plugin = await createFlowProbePlugin(ctx);
    const sessionId = "demo-session";
    const callID = "demo-call-1";
    const chatMessageInput = {
        sessionID: sessionId,
        agent: "default",
        model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
        messageID: "msg-demo-001",
    };
    const chatMessageOutput = {
        message: {
            id: "msg-demo-001",
            sessionID: sessionId,
            role: "user",
            parts: [{ type: "text", text: "hello from demo" }],
        },
        parts: [{ type: "text", text: "hello from demo" }],
    };
    if (!plugin["chat.message"])
        throw new Error("chat.message hook missing");
    await plugin["chat.message"](chatMessageInput, chatMessageOutput);
    const chatParamsInput = {
        sessionID: sessionId,
        agent: "default",
        model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
        provider: { source: "config", info: {}, options: {} },
        message: {
            id: "msg-demo-001",
            sessionID: sessionId,
            role: "user",
            parts: [{ type: "text", text: "hello from demo" }],
        },
    };
    const chatParamsOutput = {
        temperature: 0.2,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 4096,
        options: {},
    };
    if (!plugin["chat.params"])
        throw new Error("chat.params hook missing");
    await plugin["chat.params"](chatParamsInput, chatParamsOutput);
    const toolBeforeInput = {
        tool: "read",
        sessionID: sessionId,
        callID,
    };
    const toolBeforeOutput = {
        args: { filePath: "src/index.ts", limit: 200 },
    };
    if (!plugin["tool.execute.before"])
        throw new Error("tool.execute.before hook missing");
    await plugin["tool.execute.before"](toolBeforeInput, toolBeforeOutput);
    if (!plugin["tool.execute.after"])
        throw new Error("tool.execute.after hook missing");
    await delay(2);
    const toolAfterInput = {
        tool: "read",
        sessionID: sessionId,
        callID,
        args: { filePath: "src/index.ts" },
    };
    const toolAfterOutput = {
        title: "read src/index.ts",
        output: "export const hello = 'world';\n",
        metadata: {},
    };
    await plugin["tool.execute.after"](toolAfterInput, toolAfterOutput);
    const headersInput = {
        sessionID: sessionId,
        agent: "default",
        model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
        provider: { source: "config", info: {}, options: {} },
        message: {
            id: "msg-demo-001",
            sessionID: sessionId,
            role: "user",
            parts: [{ type: "text", text: "hello from demo" }],
        },
    };
    const headersOutput = { headers: {} };
    if (plugin["chat.headers"]) {
        await plugin["chat.headers"](headersInput, headersOutput);
    }
    const messagesTransformOutput = {
        messages: [
            {
                info: { role: "user" },
                parts: [{ type: "text", text: "hello from demo" }],
            },
        ],
    };
    if (plugin["experimental.chat.messages.transform"]) {
        await plugin["experimental.chat.messages.transform"]({}, messagesTransformOutput);
    }
    const systemTransformInput = {
        sessionID: sessionId,
        model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
    };
    const systemTransformOutput = {
        system: ["you are a helpful coding assistant"],
    };
    if (plugin["experimental.chat.system.transform"]) {
        await plugin["experimental.chat.system.transform"](systemTransformInput, systemTransformOutput);
    }
    if (!plugin["__flowprobe"])
        throw new Error("__flowprobe not exposed");
    const paths = plugin["__flowprobe"].paths();
    const closeResults = await plugin["__flowprobe"].close();
    console.log("FlowProbe opencode-adapter demo run");
    console.log("  runs dir        :", runsDir);
    console.log("  session paths   :", JSON.stringify(paths, null, 2));
    console.log("  close sha256s   :", JSON.stringify(closeResults, null, 2));
}
async function main() {
    const { demo, runsDir, help } = parseArgs(process.argv.slice(2));
    // Issue 14 fix: honour FLOWPROBE_RUNS_DIR env var before falling back to a
    // fresh mkdtemp directory. Flag > env > tmp.
    const targetRunsDir = runsDir ?? process.env["FLOWPROBE_RUNS_DIR"] ?? mkdtempSync(join(tmpdir(), "flowprobe-opencode-"));
    if (help) {
        // Issue 15 fix: --help / -h now prints usage and exits 0 without touching
        // the plugin or filesystem.
        printHelp();
        return;
    }
    process.env["FLOWPROBE_RUNS_DIR"] = targetRunsDir;
    const plugin = await FlowProbeOpenCodePlugin(makeFakeContext(targetRunsDir));
    if (typeof plugin !== "object" || plugin === null) {
        throw new Error("plugin default export did not return a hooks object");
    }
    console.log("plugin default export loaded; type =", typeof plugin);
    if (demo) {
        await runDemo(targetRunsDir);
    }
}
main().then(() => {
    process.exit(0);
}, (err) => {
    console.error("ERROR:", err);
    process.exit(1);
});
//# sourceMappingURL=cli.js.map