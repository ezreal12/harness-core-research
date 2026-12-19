/*
 * replayer.ts — orchestrator for counterfactual replay.
 *
 * High-level flow:
 *   1. Build an `AppliedOps` record from `ReplayOptions` (remove/replace/redact/add).
 *   2. Apply segment_ops to the original manifest.
 *   3. Walk every surviving `model_requested` event, synthesize an
 *      OpenAI-compatible Chat Completions request from the included
 *      segments + system prompt + tools, POST it to the mock LLM.
 *   4. Capture each response, build a `model_completed` event with the
 *      request_id matching the original, append to the events list.
 *   5. Compare original vs replay manifests via comparator.compareManifests.
 *   6. Write the replay manifest to JSONL under `${runsDir}/replay/`.
 *
 * Determinism:
 *   - The mock server is seeded externally; the replayer does NOT touch
 *     the seed. With seed=0 the cache prefix is deterministic and a
 *     no-op replay produces byte-stable output.
 *   - Event_ids for the replayed model_completed events are ULIDs
 *     derived from the original request_id + `Date.now()`. Eval-runner
 *     filters these out before byte-equality comparison.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { isAbsolute, join, resolve } from "node:path";
import { canonicalize } from "../../common/src/canonical_json.js";
import { ulid } from "../../common/src/hash.js";
import { applyOps } from "./segment_ops.js";
import { compareManifests } from "./comparator.js";
export class Replayer {
    mockServerUrl;
    runsDir;
    fetchImpl;
    now;
    ulidFn;
    constructor(config) {
        if (!config.mockServerUrl) {
            throw new Error("Replayer: mockServerUrl is required");
        }
        if (!config.runsDir) {
            throw new Error("Replayer: runsDir is required");
        }
        this.mockServerUrl = stripTrailingSlash(config.mockServerUrl);
        this.runsDir = config.runsDir;
        this.fetchImpl = config.fetchImpl ?? globalThis.fetch.bind(globalThis);
        this.now = config.now ?? Date.now;
        this.ulidFn = config.ulidFn ?? ulid;
    }
    /**
     * Run a single replay pass. Returns the modified manifest, the
     * per-segment + aggregate comparison, the JSONL output path, and
     * timing.
     */
    async replay(manifest, opts = {}) {
        const startedAt = this.now();
        const variant = opts.variant ?? defaultVariant(manifest, opts);
        const httpTimeoutMs = opts.timeoutMs ?? 30_000;
        // 1. Materialize ops.
        const applied = {
            remove: new Set(opts.remove ?? []),
            redact: new Set(opts.redact ?? []),
            replace: new Map(Object.entries(opts.replace ?? {})),
        };
        // Add segments via a hidden side-channel so callers can pass them in
        // via opts.add (ReplayOptions). The comparator picks them up from
        // `environment.added_segment_ids`.
        const addSegments = opts.add ?? [];
        applied.add = addSegments;
        // 2. Mutate.
        const modified = applyOps(manifest, applied, variant);
        // 3. Re-execute surviving model_requested events.
        const survivingRequests = collectModelRequests(modified.events);
        const syntheticEvents = [];
        let httpCalls = 0;
        for (const req of survivingRequests) {
            const response = await this.callMock(req, opts, httpTimeoutMs);
            const completed = buildModelCompleted(req, response, this.ulidFn, this.now);
            syntheticEvents.push(completed);
            httpCalls++;
        }
        const replayEvents = [...modified.events, ...syntheticEvents];
        const replayManifest = {
            ...modified,
            events: replayEvents,
        };
        // 4. Compare.
        const comparison = compareManifests(manifest, replayManifest);
        // 5. Write JSONL.
        const outputPath = await this.writeReplay(replayManifest, variant);
        return {
            manifest: replayManifest,
            durationMs: this.now() - startedAt,
            comparison,
            outputPath,
            variant,
            httpCalls,
        };
    }
    /* ------------------------- Internals ------------------------- */
    async callMock(req, opts, timeoutMs) {
        const url = `${this.mockServerUrl}/v1/chat/completions`;
        const body = buildChatCompletionsRequest(req, opts);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await this.fetchImpl(url, {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify(body),
                signal: controller.signal,
            });
            if (!res.ok) {
                const text = await res.text().catch(() => "");
                throw new Error(`replayer: mock LLM ${url} returned ${res.status}: ${text}`);
            }
            const json = (await res.json());
            return json;
        }
        finally {
            clearTimeout(timer);
        }
    }
    async writeReplay(manifest, variant) {
        const baseDir = isAbsolute(this.runsDir)
            ? resolve(this.runsDir, "replay")
            : resolve(process.cwd(), this.runsDir, "replay");
        await mkdir(baseDir, { recursive: true });
        const filename = `${sanitizeId(manifest.session_id)}-${sanitizeId(variant)}.jsonl`;
        const filePath = join(baseDir, filename);
        const lines = [];
        for (const ev of manifest.events) {
            lines.push(canonicalize(ev));
        }
        const content = lines.length > 0 ? lines.join("\n") + "\n" : "";
        await writeFile(filePath, content, "utf8");
        return filePath;
    }
}
/* -------------------------- Helpers -------------------------- */
function stripTrailingSlash(s) {
    if (s.endsWith("/"))
        return s.slice(0, -1);
    return s;
}
function sanitizeId(id) {
    return id.replace(/[^A-Za-z0-9_-]/g, "_");
}
function defaultVariant(m, opts) {
    const ops = [];
    if (opts.remove?.length)
        ops.push(`remove-${opts.remove.length}`);
    if (opts.replace && Object.keys(opts.replace).length)
        ops.push(`replace-${Object.keys(opts.replace).length}`);
    if (opts.redact?.length)
        ops.push(`redact-${opts.redact.length}`);
    if (ops.length === 0)
        ops.push("noop");
    // Suffix the session_id (first 8 chars) so multiple replays of the
    // same manifest don't collide on disk.
    return `${ops.join("_")}-${m.session_id.slice(0, 8)}`;
}
function collectModelRequests(events) {
    const out = [];
    for (const ev of events) {
        if (ev.type === "model_requested")
            out.push(ev);
    }
    return out;
}
/**
 * Build a Chat Completions request body from a FlowProbe
 * `model_requested` payload.
 *
 * The mock server is content-agnostic; we synthesise a placeholder for
 * each included segment so the request is well-formed. Segment content
 * is not embedded in manifests — that's the privacy contract — so the
 * replay engine uses `segment:<segment_id>` placeholders. The mock
 * server's prefix-hash cache will still produce stable hits when the
 * segment list is unchanged between runs.
 */
function buildChatCompletionsRequest(req, opts) {
    const messages = [];
    if (req.payload.system_prompt_hash) {
        messages.push({
            role: "system",
            content: `system_prompt_hash:${req.payload.system_prompt_hash}`,
        });
    }
    for (const segId of req.payload.segments) {
        messages.push({
            role: "user",
            content: `segment:${segId}`,
        });
    }
    // If replace ops are in effect, splice the replacement content over
    // the placeholder so the mock sees a different prefix hash and the
    // cache behaviour matches what an LLM would observe.
    if (opts.replace) {
        for (let i = 0; i < messages.length; i++) {
            const m = messages[i];
            if (m.role !== "user")
                continue;
            for (const segId of req.payload.segments) {
                const replacement = opts.replace[segId];
                if (replacement !== undefined && m.content === `segment:${segId}`) {
                    messages[i] = { role: "user", content: replacement };
                }
            }
        }
    }
    if (opts.redact) {
        for (const segId of opts.redact) {
            for (let i = 0; i < messages.length; i++) {
                const m = messages[i];
                if (m.role === "user" && m.content === `segment:${segId}`) {
                    messages[i] = { role: "user", content: "[redacted]" };
                }
            }
        }
    }
    return {
        model: req.payload.model_requested,
        messages,
        stream: opts.stream ?? false,
    };
}
function buildModelCompleted(req, response, ulidFn, now) {
    const u = {
        input_tokens: response.usage.prompt_tokens,
        output_tokens: response.usage.completion_tokens,
        cached_read_tokens: response.usage.prompt_tokens_details.cached_tokens,
        cached_write_tokens: response.usage.prompt_tokens_details.cache_write_tokens ?? 0,
        reasoning_tokens: 0,
        tool_calls: 0,
        sub_agent_calls: 0,
    };
    const choice = response.choices[0];
    const finishReason = mapFinishReason(choice?.finish_reason ?? "stop");
    return {
        event_id: `evt-replay-${ulidFn()}`,
        type: "model_completed",
        ts_ns: now() * 1_000_000,
        turn: 0,
        payload: {
            request_id: req.payload.request_id,
            response_id: response.id,
            model_actual: response.model,
            finish_reason: finishReason,
            usage: u,
            latency_ms: 0,
            cost_usd: 0,
        },
    };
}
function mapFinishReason(r) {
    switch (r) {
        case "stop":
        case "end_turn":
            return "end_turn";
        case "length":
            return "length";
        case "tool_calls":
        case "tool_use":
            return "tool_use";
        case "content_filter":
            return "content_filter";
        default:
            return "stop";
    }
}
//# sourceMappingURL=replayer.js.map