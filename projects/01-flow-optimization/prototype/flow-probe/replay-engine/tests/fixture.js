/*
 * fixture.ts — shared fixture used by the replay-engine test suite.
 *
 * Builds a representative Manifest from the schema reference docs
 * (round-1/01-manifest-schema-v1.md §9 Pi example) so each test can
 * start from a known structure and exercise one operation at a time.
 */
export const SESSION_ID = "01HZX3R7K0Q3F4W2M8YJBDX5PE";
export const RECIPE_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
export const SEGMENT_AGENTS_MD = {
    segment_id: "seg-0001",
    source: "agents_md",
    provenance: {
        uri: "file:///repo/AGENTS.md",
        content_hash: "sha256:1111111111111111111111111111111111111111111111111111111111111111",
        acquired_at: "2026-08-26T01:23:46.221Z",
        harness_path: "pi.resource_loader.AGENTS.md#0",
    },
    role_and_priority: { tier: 2, trust: "system", label: "AGENTS.md rule #3" },
    sensitivity: "public",
    transforms: [],
    budget: {
        candidate_tokens: 412,
        selected_tokens: 412,
        omitted_tokens: 0,
        tool_schema_tokens: 0,
    },
    pii_policy: "unrestricted",
};
export const SEGMENT_USER = {
    segment_id: "seg-0002",
    source: "user",
    provenance: {
        uri: "memory://user/preferences",
        content_hash: "sha256:2222222222222222222222222222222222222222222222222222222222222222",
        acquired_at: "2026-08-26T01:23:46.500Z",
    },
    role_and_priority: { tier: 5, trust: "user", label: "user input" },
    sensitivity: "personal",
    transforms: [],
    budget: {
        candidate_tokens: 18,
        selected_tokens: 18,
        omitted_tokens: 0,
        tool_schema_tokens: 0,
    },
    pii_policy: "hash-only",
};
export const SEGMENT_RETRIEVAL = {
    segment_id: "seg-0003",
    source: "retrieval",
    provenance: {
        uri: "retrieval://docs/hello.txt",
        content_hash: "sha256:3333333333333333333333333333333333333333333333333333333333333333",
        acquired_at: "2026-08-26T01:23:46.700Z",
    },
    role_and_priority: { tier: 6, trust: "untrusted", label: "retrieval hit" },
    sensitivity: "public",
    transforms: [],
    budget: {
        candidate_tokens: 96,
        selected_tokens: 96,
        omitted_tokens: 0,
        tool_schema_tokens: 0,
    },
    pii_policy: "unrestricted",
};
export const SEGMENT_TOOL_SCHEMA = {
    segment_id: "seg-tool-001",
    source: "skill",
    provenance: {
        uri: "skill://read_file#schema",
        content_hash: "sha256:4444444444444444444444444444444444444444444444444444444444444444",
        acquired_at: "2026-08-26T01:23:47.000Z",
    },
    role_and_priority: { tier: 3, trust: "tool", label: "read_file schema" },
    sensitivity: "public",
    transforms: [],
    budget: {
        candidate_tokens: 220,
        selected_tokens: 220,
        omitted_tokens: 0,
        tool_schema_tokens: 220,
    },
    pii_policy: "unrestricted",
};
export function makeRunStartedEvent(turn = 0) {
    return {
        event_id: "evt-001",
        type: "run_started",
        ts_ns: 1734567425678000000,
        turn,
        payload: {
            task_id: SESSION_ID,
            user_input: {
                redacted: true,
                hash: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                token_estimate: 18,
            },
            recipe: {
                name: "pi-coding-agent",
                commit: RECIPE_COMMIT,
            },
            environment: { model_requested: "claude-haiku-4-5", provider: "anthropic" },
            harness_config: { max_tokens: 4096, temperature: 0.2, reasoning_effort: "low" },
            pii_policy: "local-only",
        },
    };
}
export function makeContextDiscovered(source, segmentIds, candidateTokens) {
    return {
        event_id: `evt-disc-${segmentIds.join("-")}`,
        type: "context_discovered",
        ts_ns: 1734567425800000000,
        turn: 0,
        payload: {
            source,
            count: segmentIds.length,
            candidate_tokens: candidateTokens,
            segment_ids: segmentIds,
        },
    };
}
export function makeContextTransformed(segmentId, beforeHash, afterHash, beforeTokens, afterTokens) {
    return {
        event_id: `evt-trans-${segmentId}`,
        type: "context_transformed",
        ts_ns: 1734567425810000000,
        turn: 0,
        payload: {
            segment_id: segmentId,
            applied_transforms: [
                {
                    kind: "passthrough",
                    before_hash: beforeHash,
                    after_hash: afterHash,
                    before_tokens: beforeTokens,
                    after_tokens: afterTokens,
                    reason: "stable_layer.passthrough",
                    opaque: false,
                },
            ],
            before_hash: beforeHash,
            after_hash: afterHash,
            pii_policy: "hash-only",
        },
    };
}
export function makeModelRequested(opts) {
    return {
        event_id: `evt-req-${opts.requestId}`,
        type: "model_requested",
        ts_ns: opts.ts_ns ?? 1734567425810000000,
        turn: 1,
        payload: {
            request_id: opts.requestId,
            model_requested: "claude-haiku-4-5",
            operation: "chat",
            messages_count: 2,
            tools_count: 0,
            segments: opts.segments,
            system_prompt_hash: "sha256:5555555555555555555555555555555555555555555555555555555555555555",
            included_tokens: opts.includedTokens,
            excluded_tokens: 0,
            cacheable_tokens: opts.includedTokens,
            estimated_cost_usd: 0.0005,
            pii_policy: "aggregate-only",
        },
    };
}
export function makeModelCompleted(opts) {
    return {
        event_id: `evt-resp-${opts.requestId}`,
        type: "model_completed",
        ts_ns: opts.ts_ns ?? 1734567425980000000,
        turn: 1,
        payload: {
            request_id: opts.requestId,
            response_id: `resp-${opts.requestId}`,
            model_actual: "claude-haiku-4-5",
            finish_reason: "end_turn",
            usage: {
                input_tokens: opts.inputTokens,
                output_tokens: opts.outputTokens,
                cached_read_tokens: opts.cachedReadTokens ?? 0,
                cached_write_tokens: 0,
                reasoning_tokens: 0,
                tool_calls: 0,
                sub_agent_calls: 0,
            },
            latency_ms: opts.latencyMs ?? 170,
            cost_usd: opts.costUsd ?? 0.00041,
        },
    };
}
export function makeFixtureManifest(events = defaultEvents()) {
    return {
        schema: "flowprobe.manifest/v1",
        session_id: SESSION_ID,
        harness: "pi",
        harness_version: "0.42.1",
        recipe: {
            name: "pi-coding-agent",
            commit: RECIPE_COMMIT,
            source: `https://github.com/earendil-works/pi/tree/${RECIPE_COMMIT}`,
        },
        started_at: "2026-08-26T01:23:45.678Z",
        flow_probe_version: "0.1.0",
        environment: { model_requested: "claude-haiku-4-5", provider: "anthropic" },
        events,
    };
}
export function defaultEvents() {
    return [
        makeRunStartedEvent(),
        makeContextDiscovered("agents_md", ["seg-0001"], 412),
        makeContextDiscovered("user", ["seg-0002"], 18),
        makeContextDiscovered("retrieval", ["seg-0003"], 96),
        makeModelRequested({
            requestId: "req-9c1f",
            segments: ["seg-0001", "seg-0002", "seg-0003"],
            includedTokens: 526,
        }),
        makeModelCompleted({
            requestId: "req-9c1f",
            inputTokens: 526,
            outputTokens: 62,
            cachedReadTokens: 412,
            latencyMs: 170,
            costUsd: 0.00041,
        }),
    ];
}
export function toJsonl(events) {
    return events.map((e) => JSON.stringify(e)).join("\n") + "\n";
}
//# sourceMappingURL=fixture.js.map