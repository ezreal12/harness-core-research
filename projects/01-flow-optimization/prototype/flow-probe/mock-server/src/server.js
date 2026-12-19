import { createHash } from "node:crypto";
import { createServer, } from "node:http";
import { CacheSimulator } from "./cache_simulator.ts";
import { ResponseQueue } from "./response_queue.ts";
import { countMessageContent, countTokens, } from "./token_estimator.ts";
/**
 * Start the mock LLM HTTP server. Resolves once the socket is bound and
 * listening, so the caller can immediately issue requests.
 */
export async function startServer(opts = {}) {
    const port = opts.port ?? Number(process.env["FLOWPROBE_MOCK_PORT"] ?? 9999);
    const host = opts.host ?? "127.0.0.1";
    const seed = opts.seed ?? Number(process.env["FLOWPROBE_MOCK_SEED"] ?? 0);
    const deterministic = opts.deterministic ??
        (process.env["FLOWPROBE_REPLAY_DETERMINISTIC"] ?? "1") !== "0";
    const prefillPerTokMs = opts.prefillPerTokMs ??
        Number(process.env["FLOWPROBE_MOCK_PREFILL_MS_PER_TOK"] ?? 30);
    const decodePerTokMs = opts.decodePerTokMs ??
        Number(process.env["FLOWPROBE_MOCK_DECODE_MS_PER_TOK"] ?? 15);
    const jitterMs = opts.jitterMs ?? 0;
    const queue = new ResponseQueue(seed, opts.queue);
    const cache = new CacheSimulator();
    const ctx = {
        queue,
        cache,
        deterministic,
        prefillPerTokMs,
        decodePerTokMs,
        jitterMs,
        host,
    };
    const server = createServer((req, res) => {
        handleRequest(req, res, ctx).catch((err) => {
            writeError(res, 500, "Internal Server Error", formatError(err));
        });
    });
    await new Promise((resolve, reject) => {
        const onError = (err) => {
            server.off("listening", onListening);
            reject(err);
        };
        const onListening = () => {
            server.off("error", onError);
            resolve();
        };
        server.once("error", onError);
        server.once("listening", onListening);
        server.listen(port, host);
    });
    const address = server.address();
    const actualPort = address.port;
    return {
        port: actualPort,
        host,
        url: `http://${host}:${actualPort}`,
        server,
        close: () => new Promise((resolve, reject) => {
            server.close((err) => (err ? reject(err) : resolve()));
        }),
        reset: (newSeed, newQueue) => {
            queue.reset(newSeed, newQueue);
        },
    };
}
async function handleRequest(req, res, ctx) {
    const rawUrl = req.url ?? "/";
    const url = new URL(rawUrl, `http://${ctx.host}`);
    const method = (req.method ?? "GET").toUpperCase();
    if (url.pathname === "/health" && method === "GET") {
        return writeJson(res, 200, {
            status: "ok",
            seed: ctx.queue.getSeed(),
            response_queue_size: ctx.queue.remaining(),
        });
    }
    if (url.pathname === "/reset" && method === "POST") {
        const raw = await readBody(req);
        let parsed = {};
        if (raw.length > 0) {
            try {
                parsed = JSON.parse(raw);
            }
            catch {
                return writeError(res, 400, "Invalid JSON", "reset body must be JSON");
            }
        }
        ctx.queue.reset(parsed.seed, parsed.queue);
        return writeJson(res, 200, {
            status: "ok",
            seed: ctx.queue.getSeed(),
            response_queue_size: ctx.queue.remaining(),
        });
    }
    if (url.pathname === "/v1/chat/completions" && method === "POST") {
        return handleChatCompletions(req, res, ctx);
    }
    if (url.pathname === "/v1/responses" && method === "POST") {
        return handleResponsesApi(req, res, ctx);
    }
    if (url.pathname === "/v1/messages" && method === "POST") {
        return handleAnthropicMessages(req, res, ctx);
    }
    return writeError(res, 404, "Not Found", `No route for ${method} ${url.pathname}`);
}
async function handleChatCompletions(req, res, ctx) {
    const raw = await readBody(req);
    if (raw.length === 0) {
        return writeError(res, 400, "Invalid Request", "Empty request body");
    }
    let body;
    try {
        body = JSON.parse(raw);
    }
    catch {
        return writeError(res, 400, "Invalid JSON", "Request body must be JSON");
    }
    const messages = body.messages ?? [];
    const inputTokens = computeChatInputTokens(messages);
    const prefixHash = CacheSimulator.prefixHashFor(body);
    const cacheResult = ctx.cache.lookup(prefixHash, inputTokens);
    const queued = ctx.queue.next();
    const completionTokens = computeCompletionTokens(queued);
    await sleepLatency(ctx, inputTokens, completionTokens, queued.content.length);
    const usage = buildUsage(inputTokens, completionTokens, cacheResult);
    const stream = body.stream === true;
    const model = body.model ?? "flowprobe-mock";
    const id = newChatId(model, queued, "chat");
    if (stream) {
        return writeChatCompletionSse(res, id, model, queued, usage);
    }
    return writeJson(res, 200, buildChatResponse(id, model, queued, usage));
}
async function handleResponsesApi(req, res, ctx) {
    const raw = await readBody(req);
    if (raw.length === 0) {
        return writeError(res, 400, "Invalid Request", "Empty request body");
    }
    let body;
    try {
        body = JSON.parse(raw);
    }
    catch {
        return writeError(res, 400, "Invalid JSON", "Request body must be JSON");
    }
    const inputTokens = computeResponsesInputTokens(body);
    const prefixHash = CacheSimulator.prefixHashFor(body);
    const cacheResult = ctx.cache.lookup(prefixHash, inputTokens);
    const queued = ctx.queue.next();
    const completionTokens = computeCompletionTokens(queued);
    await sleepLatency(ctx, inputTokens, completionTokens, queued.content.length);
    const usage = buildUsage(inputTokens, completionTokens, cacheResult);
    const model = body.model ?? "flowprobe-mock";
    const id = newChatId(model, queued, "responses");
    const stream = body.stream === true;
    if (stream) {
        return writeResponsesSse(res, id, model, queued, usage);
    }
    return writeJson(res, 200, buildResponsesResponse(id, model, queued, usage));
}
function anthropicMessageText(content) {
    if (typeof content === "string")
        return content;
    let total = "";
    for (const block of content) {
        if (block.type === "text")
            total += block.text;
        else if (block.type === "tool_result") {
            if (typeof block.content === "string")
                total += block.content;
            else if (Array.isArray(block.content)) {
                for (const part of block.content)
                    total += part.text;
            }
        }
    }
    return total;
}
function computeAnthropicInputTokens(body) {
    let total = 0;
    if (typeof body.system === "string") {
        total += countTokens(body.system);
    }
    else if (Array.isArray(body.system)) {
        for (const block of body.system)
            total += countTokens(block.text);
    }
    for (const msg of body.messages ?? []) {
        total += countMessageContent(anthropicMessageText(msg.content));
        total += 4;
    }
    if (Array.isArray(body.tools)) {
        for (const t of body.tools) {
            total += countTokens(t.name);
            if (t.description)
                total += countTokens(t.description);
        }
    }
    return total;
}
function anthropicContentStringForCache(s) {
    return s.trim();
}
function anthropicPrefixHashFor(body) {
    const simplified = {
        model: body.model ?? "",
        system: anthropicContentStringForCache(typeof body.system === "string"
            ? body.system
            : (body.system ?? []).map((b) => b.text).join("\n\n")),
        messages: (body.messages ?? []).map((m) => ({
            role: m.role,
            content: anthropicMessageText(m.content),
        })),
        tools: body.tools ?? [],
    };
    return createHash("sha256").update(JSON.stringify(simplified)).digest("hex");
}
async function handleAnthropicMessages(req, res, ctx) {
    const raw = await readBody(req);
    if (raw.length === 0) {
        return writeError(res, 400, "Invalid Request", "Empty request body");
    }
    let body;
    try {
        body = JSON.parse(raw);
    }
    catch {
        return writeError(res, 400, "Invalid JSON", "Request body must be JSON");
    }
    const inputTokens = computeAnthropicInputTokens(body);
    const prefixHash = anthropicPrefixHashFor(body);
    const cacheResult = ctx.cache.lookup(prefixHash, inputTokens);
    const queued = ctx.queue.next();
    const completionTokens = computeCompletionTokens(queued);
    await sleepLatency(ctx, inputTokens, completionTokens, queued.content.length);
    const model = body.model ?? "flowprobe-mock";
    const id = `msg_${createHash("sha256")
        .update(`${model}|anthropic|${queued.content}|${Math.floor(Date.now() / 1000)}`)
        .digest("hex")
        .slice(0, 24)}`;
    const stream = body.stream === true;
    if (stream) {
        return writeAnthropicSse(res, id, model, queued, inputTokens, completionTokens, cacheResult);
    }
    return writeJson(res, 200, buildAnthropicResponse(id, model, queued, inputTokens, completionTokens, cacheResult));
}
function buildAnthropicResponse(id, model, queued, promptTokens, completionTokens, cache) {
    const content = [];
    if (queued.content.length > 0) {
        content.push({ type: "text", text: queued.content });
    }
    if (queued.tool_call) {
        content.push({
            type: "tool_use",
            id: queued.tool_call.id ?? `toolu_${id.slice(-12)}`,
            name: queued.tool_call.name,
            input: queued.tool_call.arguments,
        });
    }
    const finishReason = resolveAnthropicStopReason(queued);
    const usage = {
        input_tokens: promptTokens,
        output_tokens: completionTokens,
    };
    if (cache.hitTokens > 0)
        usage.cache_read_input_tokens = cache.hitTokens;
    if (cache.writeTokens > 0)
        usage.cache_creation_input_tokens = cache.writeTokens;
    return {
        id,
        type: "message",
        role: "assistant",
        content,
        stop_reason: finishReason,
        model,
        usage,
    };
}
function resolveAnthropicStopReason(queued) {
    if (queued.finish_reason === "length")
        return "max_tokens";
    if (queued.finish_reason === "stop")
        return "end_turn";
    if (queued.finish_reason === "tool_calls")
        return "tool_use";
    if (queued.finish_reason === "content_filter")
        return "stop_sequence";
    if (queued.tool_call)
        return "tool_use";
    return "end_turn";
}
function writeAnthropicSse(res, id, model, queued, promptTokens, completionTokens, cache) {
    res.writeHead(200, sseHeaders());
    const usage = {
        input_tokens: promptTokens,
        output_tokens: completionTokens,
    };
    if (cache.hitTokens > 0)
        usage.cache_read_input_tokens = cache.hitTokens;
    if (cache.writeTokens > 0)
        usage.cache_creation_input_tokens = cache.writeTokens;
    res.write(`event: message_start\ndata: ${JSON.stringify({
        type: "message_start",
        message: {
            id,
            type: "message",
            role: "assistant",
            model,
            content: [],
            stop_reason: null,
            usage: { input_tokens: promptTokens, output_tokens: 0 },
        },
    })}\n\n`);
    res.write(`event: content_block_start\ndata: ${JSON.stringify({
        type: "content_block_start",
        index: 0,
        content_block: { type: "text", text: "" },
    })}\n\n`);
    const tokens = tokenizeForSse(queued.content);
    for (const tok of tokens) {
        res.write(`event: content_block_delta\ndata: ${JSON.stringify({
            type: "content_block_delta",
            index: 0,
            delta: { type: "text_delta", text: tok },
        })}\n\n`);
    }
    res.write(`event: content_block_stop\ndata: ${JSON.stringify({
        type: "content_block_stop",
        index: 0,
    })}\n\n`);
    if (queued.tool_call) {
        const idx = 1;
        res.write(`event: content_block_start\ndata: ${JSON.stringify({
            type: "content_block_start",
            index: idx,
            content_block: {
                type: "tool_use",
                id: queued.tool_call.id ?? `toolu_${id.slice(-12)}`,
                name: queued.tool_call.name,
                input: {},
            },
        })}\n\n`);
        res.write(`event: content_block_delta\ndata: ${JSON.stringify({
            type: "content_block_delta",
            index: idx,
            delta: {
                type: "input_json_delta",
                partial_json: JSON.stringify(queued.tool_call.arguments),
            },
        })}\n\n`);
        res.write(`event: content_block_stop\ndata: ${JSON.stringify({
            type: "content_block_stop",
            index: idx,
        })}\n\n`);
    }
    const stopReason = resolveAnthropicStopReason(queued);
    res.write(`event: message_delta\ndata: ${JSON.stringify({
        type: "message_delta",
        delta: { stop_reason: stopReason, stop_sequence: null },
        usage,
    })}\n\n`);
    res.write(`event: message_stop\ndata: ${JSON.stringify({ type: "message_stop" })}\n\n`);
    res.end();
}
/* -------------------------- Token accounting --------------------------- */
function computeChatInputTokens(messages) {
    let total = 0;
    for (const msg of messages) {
        total += countMessageContent(msg.content);
        total += 4; // standard role + formatting overhead
        if (msg.tool_calls) {
            for (const tc of msg.tool_calls) {
                total += countTokens(tc.function.name);
                total += countTokens(tc.function.arguments);
            }
        }
    }
    return total;
}
function computeResponsesInputTokens(body) {
    let total = 0;
    if (typeof body.instructions === "string") {
        total += countTokens(body.instructions);
        total += 4;
    }
    if (typeof body.input === "string") {
        total += countTokens(body.input);
    }
    else if (Array.isArray(body.input)) {
        for (const item of body.input) {
            if (typeof item.content === "string") {
                total += countTokens(item.content);
            }
            else if (Array.isArray(item.content)) {
                for (const part of item.content) {
                    if (part && typeof part === "object" && typeof part.text === "string") {
                        total += countTokens(part.text);
                    }
                }
            }
            if (typeof item.arguments === "string") {
                total += countTokens(item.arguments);
            }
            if (typeof item.output === "string") {
                total += countTokens(item.output);
            }
            total += 4;
        }
    }
    if (Array.isArray(body.messages)) {
        total += computeChatInputTokens(body.messages);
    }
    return total;
}
function computeCompletionTokens(queued) {
    let total = countTokens(queued.content);
    if (queued.tool_call) {
        total += countTokens(queued.tool_call.name);
        total += countTokens(JSON.stringify(queued.tool_call.arguments));
    }
    return Math.max(1, total);
}
function buildUsage(promptTokens, completionTokens, cache) {
    const details = {
        cached_tokens: cache.hitTokens,
        cache_write_tokens: cache.writeTokens,
    };
    return {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: promptTokens + completionTokens,
        prompt_tokens_details: details,
    };
}
/* ------------------------------ Latency -------------------------------- */
async function sleepLatency(ctx, inputTokens, outputTokens, outputChars) {
    const prefill = ctx.prefillPerTokMs * inputTokens;
    const decode = ctx.decodePerTokMs * outputTokens;
    // A tiny deterministic char-based floor so sub-token responses still
    // occupy the event loop for ≥1 ms — keeps SSE chunking observable in
    // tests without disturbing the deterministic budget.
    const charFloor = Math.min(2, Math.max(0, Math.floor(outputChars / 200)));
    const jitter = ctx.deterministic ? 0 : ctx.jitterMs;
    const total = Math.max(0, prefill + decode + charFloor + jitter);
    if (total === 0)
        return;
    await sleep(total);
}
function sleep(ms) {
    if (ms <= 0)
        return Promise.resolve();
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/* -------------------------- Response builders -------------------------- */
function buildChatResponse(id, model, queued, usage) {
    const finishReason = resolveFinishReason(queued);
    const message = buildAssistantMessage(queued);
    return {
        id,
        object: "chat.completion",
        created: Math.floor(Date.now() / 1000),
        model,
        choices: [{ index: 0, message, finish_reason: finishReason }],
        usage,
    };
}
function buildAssistantMessage(queued) {
    if (queued.tool_call) {
        const toolCall = {
            id: queued.tool_call.id ?? "call_mock",
            type: "function",
            function: {
                name: queued.tool_call.name,
                arguments: JSON.stringify(queued.tool_call.arguments),
            },
        };
        return {
            role: "assistant",
            content: queued.content,
            tool_calls: [toolCall],
        };
    }
    return { role: "assistant", content: queued.content };
}
function resolveFinishReason(queued) {
    if (queued.finish_reason)
        return queued.finish_reason;
    return queued.tool_call ? "tool_calls" : "stop";
}
function buildResponsesResponse(id, model, queued, usage) {
    const output = [];
    const created = Math.floor(Date.now() / 1000);
    if (queued.content.length > 0) {
        output.push({
            type: "message",
            id: id + "_msg",
            role: "assistant",
            status: "completed",
            content: [{ type: "output_text", text: queued.content }],
        });
    }
    if (queued.tool_call) {
        output.push({
            type: "function_call",
            id: id + "_call",
            call_id: queued.tool_call.id ?? "call_mock",
            name: queued.tool_call.name,
            arguments: JSON.stringify(queued.tool_call.arguments),
            status: "completed",
        });
    }
    return {
        id,
        object: "response",
        created,
        model,
        status: "completed",
        output,
        usage,
    };
}
/* ------------------------------ SSE Chat ------------------------------- */
function writeChatCompletionSse(res, id, model, queued, usage) {
    res.writeHead(200, sseHeaders());
    const created = Math.floor(Date.now() / 1000);
    const baseChunk = {
        id,
        object: "chat.completion.chunk",
        created,
        model,
    };
    // role chunk
    res.write(`data: ${JSON.stringify({
        ...baseChunk,
        choices: [
            { index: 0, delta: { role: "assistant" }, finish_reason: null },
        ],
    })}\n\n`);
    // content chunks, word-by-word for observable streaming
    const tokens = tokenizeForSse(queued.content);
    for (const tok of tokens) {
        res.write(`data: ${JSON.stringify({
            ...baseChunk,
            choices: [{ index: 0, delta: { content: tok }, finish_reason: null }],
        })}\n\n`);
    }
    // tool_call chunk (if any) — emit arguments in one piece to keep chunk
    // shape OpenAI-compatible; some clients expect tool_calls on a single delta.
    if (queued.tool_call) {
        const toolCall = {
            id: queued.tool_call.id ?? "call_mock",
            type: "function",
            function: {
                name: queued.tool_call.name,
                arguments: JSON.stringify(queued.tool_call.arguments),
            },
        };
        res.write(`data: ${JSON.stringify({
            ...baseChunk,
            choices: [{ index: 0, delta: { tool_calls: [toolCall] }, finish_reason: null }],
        })}\n\n`);
    }
    // final chunk (finish_reason)
    const finishReason = resolveFinishReason(queued);
    res.write(`data: ${JSON.stringify({
        ...baseChunk,
        choices: [{ index: 0, delta: {}, finish_reason: finishReason }],
    })}\n\n`);
    // usage chunk (final, choices empty)
    res.write(`data: ${JSON.stringify({
        ...baseChunk,
        choices: [],
        usage,
    })}\n\n`);
    res.write("data: [DONE]\n\n");
    res.end();
}
/* ----------------------------- SSE Responses --------------------------- */
function writeResponsesSse(res, id, model, queued, usage) {
    res.writeHead(200, sseHeaders());
    // Responses API uses typed events: response.created, response.in_progress,
    // response.output_item.added/done, response.output_text.delta, etc. The
    // mock keeps it small but OpenAI-shape-compatible.
    const created = Math.floor(Date.now() / 1000);
    res.write(`data: ${JSON.stringify({
        type: "response.created",
        response: { id, object: "response", created, model, status: "in_progress" },
    })}\n\n`);
    if (queued.content.length > 0) {
        const messageId = id + "_msg";
        const item = {
            type: "message",
            id: messageId,
            role: "assistant",
            status: "in_progress",
            content: [],
        };
        res.write(`data: ${JSON.stringify({ type: "response.output_item.added", output_index: 0, item })}\n\n`);
        const parts = [{ type: "output_text", text: "" }];
        const tokens = tokenizeForSse(queued.content);
        for (const tok of tokens) {
            parts[0].text += tok;
            res.write(`data: ${JSON.stringify({
                type: "response.output_text.delta",
                item_id: messageId,
                output_index: 0,
                content_index: 0,
                delta: tok,
            })}\n\n`);
        }
        const doneMessage = {
            type: "message",
            id: messageId,
            role: "assistant",
            status: "completed",
            content: parts,
        };
        res.write(`data: ${JSON.stringify({ type: "response.output_item.done", output_index: 0, item: doneMessage })}\n\n`);
    }
    if (queued.tool_call) {
        const callId = queued.tool_call.id ?? "call_mock";
        const item = {
            type: "function_call",
            id: id + "_call",
            call_id: callId,
            name: queued.tool_call.name,
            arguments: JSON.stringify(queued.tool_call.arguments),
            status: "completed",
        };
        res.write(`data: ${JSON.stringify({ type: "response.output_item.added", output_index: 1, item })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: "response.output_item.done", output_index: 1, item })}\n\n`);
    }
    res.write(`data: ${JSON.stringify({
        type: "response.completed",
        response: {
            id,
            object: "response",
            created,
            model,
            status: "completed",
            usage,
        },
    })}\n\n`);
    res.write("data: [DONE]\n\n");
    res.end();
}
/* --------------------------- Helpers ----------------------------------- */
function tokenizeForSse(content) {
    if (content.length === 0)
        return [];
    // word-aware split that keeps whitespace as its own token; preserves
    // chat-completions chunk ordering on the wire.
    return content.match(/\S+|\s+/g) ?? [];
}
function sseHeaders() {
    return {
        "content-type": "text/event-stream; charset=utf-8",
        "cache-control": "no-cache",
        "connection": "keep-alive",
        "x-accel-buffering": "no",
    };
}
function newChatId(model, queued, kind) {
    const stamp = Math.floor(Date.now() / 1000);
    const seed = queued.content.length;
    const hash = createHash("sha256")
        .update(`${model}|${kind}|${queued.content}|${stamp}|${seed}`)
        .digest("hex")
        .slice(0, 24);
    return (kind === "responses" ? "resp_" : "chatcmpl-") + hash;
}
function readBody(req) {
    return new Promise((resolve, reject) => {
        let total = 0;
        const chunks = [];
        req.on("data", (chunk) => {
            total += chunk.length;
            if (total > 10 * 1024 * 1024) {
                reject(new Error("Request body too large"));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
        req.on("error", reject);
    });
}
function writeJson(res, status, body) {
    const payload = JSON.stringify(body);
    res.writeHead(status, {
        "content-type": "application/json; charset=utf-8",
        "content-length": Buffer.byteLength(payload),
    });
    res.end(payload);
}
function writeError(res, status, type, message) {
    const body = {
        error: {
            message,
            type,
            ...(status === 404 ? { code: "not_found" } : {}),
        },
    };
    writeJson(res, status, body);
}
function formatError(err) {
    if (err instanceof Error)
        return err.message;
    return String(err);
}
//# sourceMappingURL=server.js.map