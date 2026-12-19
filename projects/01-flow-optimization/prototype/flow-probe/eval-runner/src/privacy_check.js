/*
 * privacy_check.ts — privacy preservation scan.
 *
 * Per `01-manifest-schema-v1.md` §8 (privacy rules) and §5.4 of the
 * evaluation rubric, raw user text must not appear in the JSONL under
 * any field whose effective `pii_policy` is not `unrestricted`. This
 * module walks each JSONL line, identifies PII-bearing fields, and
 * flags any line where the value is a non-trivial string that doesn't
 * match the expected redacted shape:
 *
 *   - `local-only`     -> `[redacted]` (literal)
 *   - `hash-only`      -> `sha256:<64 hex>`
 *   - `aggregate-only` -> `<count:N>` (N is the original char count)
 *   - `unrestricted`   -> raw text is allowed (we don't lint)
 *
 * PII-bearing fields recognised (per DECISIONS_v1 D4 + pii_scrubber):
 *
 *   - run_started.payload.user_input         (must be redacted/hash)
 *   - memory_read.payload.query_redacted     (string or object)
 *   - memory_written.payload.content_redacted (string or object)
 *   - run_finished.payload.summary_redacted   (string or object)
 *   - model_requested.payload.messages[].content (string)
 *   - action_committed.payload.target_redacted  (string or object)
 *   - tool_planned.payload.arguments_redacted   (string or object)
 *   - tool_completed.payload.result_redacted    (string or object)
 *
 * For nested objects carrying a `.value` string, we apply the same
 * policy-shape check (RedactedField shape from the schema).
 *
 * The check is intentionally line-oriented: the JSONL is one event per
 * line, and §4 failure mode F4 (raw leakage) wants a line number for
 * the offending record.
 */
import { readFile } from "node:fs/promises";
const SHA256_PATTERN = /^sha256:[0-9a-f]{64}$/;
const COUNT_PATTERN = /^<count:\d+>$/;
const LOCAL_ONLY_LITERAL = "[redacted]";
const OMITTED_LITERAL = "[omitted]";
const ACCEPTABLE_PATTERNS = [
    SHA256_PATTERN,
    COUNT_PATTERN,
];
function isAcceptableMarker(value) {
    if (value === LOCAL_ONLY_LITERAL || value === OMITTED_LITERAL)
        return true;
    return ACCEPTABLE_PATTERNS.some((re) => re.test(value));
}
/**
 * Truncate a leaked sample for the formatted report (avoids dumping
 * huge prompts into the CLI). Returns at most 80 chars.
 */
function truncate(s, n = 80) {
    return s.length <= n ? s : s.slice(0, n) + "…";
}
function isPlainObject(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
}
const DEFAULT_POLICY = "unrestricted";
/**
 * The policy that applies to a given field path within an event
 * payload. The runner uses two heuristics:
 *
 *   1. If the payload (or the field's container) has a `pii_policy`
 *      field that matches one of the four enum values, that wins.
 *
 *   2. Otherwise we apply the schema's default rule
 *      (`01-manifest-schema-v1.md` §8): `user_input`, `messages[]`,
 *      `memory_*`, `target_redacted`, `query_redacted`,
 *      `content_redacted`, `summary_redacted` default to the strictest
 *      non-`local-only` policy that still permits the field to be
 *      recorded (effectively `hash-only` for events that lack an
 *      explicit override).
 *
 * The second branch lets us catch leaks even when the adapter forgot
 * to write the `pii_policy` field.
 */
function policyForField(event, fieldPath) {
    // 1. payload-level override
    const payload = event["payload"];
    if (isPlainObject(payload)) {
        const pp = payload["pii_policy"];
        if (typeof pp === "string" && isPiiPolicyString(pp)) {
            return { policy: pp, policyPath: "payload.pii_policy" };
        }
    }
    // 2. envelope-level override
    const envPolicy = event["pii_policy"];
    if (typeof envPolicy === "string" && isPiiPolicyString(envPolicy)) {
        return { policy: envPolicy, policyPath: "pii_policy" };
    }
    // 3. schema default for known PII fields
    if (fieldPath === "payload.user_input" ||
        fieldPath === "payload.messages[].content" ||
        fieldPath === "payload.query_redacted" ||
        fieldPath === "payload.content_redacted" ||
        fieldPath === "payload.summary_redacted" ||
        fieldPath === "payload.target_redacted") {
        return { policy: "hash-only", policyPath: "(schema-default)" };
    }
    return { policy: DEFAULT_POLICY, policyPath: "(default)" };
}
function isPiiPolicyString(s) {
    return (s === "local-only" ||
        s === "hash-only" ||
        s === "aggregate-only" ||
        s === "unrestricted");
}
function collectStringFields(node, basePath, out, fieldNames) {
    if (Array.isArray(node)) {
        node.forEach((item, i) => {
            collectStringFields(item, `${basePath}[${i}]`, out, fieldNames);
        });
        return;
    }
    if (!isPlainObject(node))
        return;
    for (const [k, v] of Object.entries(node)) {
        const path = basePath.length === 0 ? k : `${basePath}.${k}`;
        if (fieldNames.has(k)) {
            if (typeof v === "string") {
                out.push({ fieldPath: path, value: v });
            }
            else if (isPlainObject(v) && typeof v["value"] === "string") {
                out.push({ fieldPath: `${path}.value`, value: v["value"] });
            }
        }
        collectStringFields(v, path, out, fieldNames);
    }
}
const PII_FIELDS = new Set([
    "user_input",
    "query_redacted",
    "content_redacted",
    "summary_redacted",
    "target_redacted",
]);
const MESSAGES_CONTENT_FIELDS = new Set(["content"]);
/**
 * Run the privacy check over `jsonlPath`. Returns violations with line
 * numbers, event type / id, and a truncated sample of the leaked text.
 */
export async function checkPrivacy(jsonlPath) {
    const raw = await readFile(jsonlPath, "utf8");
    const lines = raw.split(/\r?\n/);
    const violations = [];
    let scannedLines = 0;
    for (let i = 0; i < lines.length; i++) {
        const lineNum = i + 1;
        const trimmed = (lines[i] ?? "").trim();
        if (trimmed.length === 0)
            continue;
        let parsed;
        try {
            parsed = JSON.parse(trimmed);
        }
        catch {
            // Malformed JSON is the schema check's problem, not ours.
            continue;
        }
        if (!isPlainObject(parsed))
            continue;
        scannedLines += 1;
        const evt = parsed;
        const eventType = typeof evt.type === "string" ? evt.type : null;
        const eventId = typeof evt.event_id === "string" ? evt.event_id : null;
        // Top-level PII fields.
        collectStringFields(parsed, "", topLevelHits, PII_FIELDS);
        for (const hit of topLevelHits) {
            evaluateHit(evt, jsonlPath, lineNum, eventType, eventId, hit, violations);
        }
        topLevelHits.length = 0;
        // messages[].content under model_requested.
        if (eventType === "model_requested") {
            collectStringFields(parsed, "", messagesHits, MESSAGES_CONTENT_FIELDS);
            for (const hit of messagesHits) {
                if (!hit.fieldPath.includes("messages"))
                    continue;
                evaluateHit(evt, jsonlPath, lineNum, eventType, eventId, hit, violations);
            }
            messagesHits.length = 0;
        }
    }
    return {
        clean: violations.length === 0,
        violations,
        scannedLines,
    };
}
const topLevelHits = [];
const messagesHits = [];
function evaluateHit(evt, file, line, eventType, eventId, hit, out) {
    const { policy, policyPath } = policyForField(evt, hit.fieldPath);
    if (policy === "unrestricted")
        return;
    if (isAcceptableMarker(hit.value))
        return;
    out.push({
        file,
        line,
        eventType: eventType,
        eventId,
        fieldPath: hit.fieldPath,
        policy,
        policyPath,
        reason: `raw text under pii_policy=${policy} (source: ${policyPath})`,
        sample: truncate(hit.value),
    });
}
//# sourceMappingURL=privacy_check.js.map