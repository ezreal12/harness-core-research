import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDirectory, "..");
const targetPath = resolve(projectRoot, "research", "llm-agent-efficiency-accuracy-mindmap.html");
const serverEntry = resolve(projectRoot, "node_modules", "@playwright", "mcp", "cli.js");
const targetUrl = pathToFileURL(targetPath).href;
const rootUrl = pathToFileURL(`${projectRoot}\\`).href;

const server = spawn(process.execPath, [
  serverEntry,
  "--browser", "chrome",
  "--allow-unrestricted-file-access",
  "--viewport-size", "1800x1100"
], {
  cwd: projectRoot,
  stdio: ["pipe", "pipe", "pipe"],
  windowsHide: true
});

const pending = new Map();
let nextId = 1;

const send = (message) => {
  server.stdin.write(`${JSON.stringify(message)}\n`);
};

const request = (method, params = {}) => {
  const id = nextId;
  nextId += 1;

  return new Promise((resolveRequest, rejectRequest) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      rejectRequest(new Error(`MCP request timed out: ${method}`));
    }, 120000);

    pending.set(id, {
      resolve: (value) => {
        clearTimeout(timer);
        resolveRequest(value);
      },
      reject: (error) => {
        clearTimeout(timer);
        rejectRequest(error);
      }
    });

    send({ jsonrpc: "2.0", id, method, params });
  });
};

const lines = createInterface({ input: server.stdout });
lines.on("line", (line) => {
  if (!line.trim()) return;

  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return;
  }

  if (message.id !== undefined && pending.has(message.id)) {
    const waiter = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
    else waiter.resolve(message.result);
    return;
  }

  if (message.id !== undefined && message.method === "roots/list") {
    send({
      jsonrpc: "2.0",
      id: message.id,
      result: { roots: [{ uri: rootUrl, name: "harness-core-research" }] }
    });
    return;
  }

  if (message.id !== undefined && message.method === "ping") {
    send({ jsonrpc: "2.0", id: message.id, result: {} });
  }
});

server.stderr.on("data", (chunk) => {
  const text = chunk.toString().trim();
  if (text) console.error(`[playwright-mcp] ${text}`);
});

server.on("exit", (code) => {
  for (const waiter of pending.values()) {
    waiter.reject(new Error(`Playwright MCP exited with code ${code}`));
  }
  pending.clear();
  if (code && code !== 0) process.exitCode = code;
});

const callTool = async (name, args) => request("tools/call", {
  name,
  arguments: args
});

try {
  const initialized = await request("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: { roots: { listChanged: false } },
    clientInfo: { name: "harness-core-research", version: "1.0.0" }
  });

  send({ jsonrpc: "2.0", method: "notifications/initialized", params: {} });

  const listed = await request("tools/list");
  const toolNames = new Set(listed.tools.map((tool) => tool.name));
  if (!toolNames.has("browser_navigate")) {
    throw new Error("Playwright MCP did not expose browser_navigate");
  }

  await callTool("browser_navigate", { url: targetUrl });

  let inspection = null;
  if (toolNames.has("browser_evaluate")) {
    inspection = await callTool("browser_evaluate", {
      function: `() => {
        const categories = [...document.querySelectorAll('.category-list > .category-group')];
        const listItems = [...document.querySelectorAll('.topic-list > li')];
        const rectangles = listItems.map((item) => item.getBoundingClientRect());
        let overlaps = 0;
        for (let i = 0; i < rectangles.length; i += 1) {
          for (let j = i + 1; j < rectangles.length; j += 1) {
            const a = rectangles[i];
            const b = rectangles[j];
            const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (overlapX > 1 && overlapY > 1) {
              overlaps += 1;
            }
          }
        }
        return {
          protocol: location.protocol,
          title: document.title,
          categories: categories.length,
          childItems: listItems.length,
          overlaps,
          viewport: { width: innerWidth, height: innerHeight },
          documentHeight: document.documentElement.scrollHeight
        };
      }`
    });
  }

  const inspectionText = inspection?.content
    ?.filter((item) => item.type === "text")
    .map((item) => item.text)
    .join(" ")
    .slice(0, 1200);

  console.log(JSON.stringify({
    status: "PLAYWRIGHT_MCP_READY",
    server: initialized.serverInfo,
    url: targetUrl,
    inspection: inspectionText ?? "browser_evaluate unavailable"
  }, null, 2));

  setInterval(() => {}, 60000);
} catch (error) {
  console.error(error instanceof Error ? error.stack : String(error));
  server.kill();
  process.exitCode = 1;
}

const shutdown = () => {
  server.kill();
  process.exit();
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
