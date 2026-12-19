# `@flowprobe/common`

Shared primitives for FlowProbe adapters (Pi / Hermes / OpenCode / etc.) and the
eval-runner. Zero npm dependencies — built on Node 22+ built-ins only.

## Layout

```
src/
  canonical_json.ts    RFC 8785 deterministic JSON serializer
  hash.ts              sha256 + ULID
  pii_scrubber.ts      4-level privacy policy + recursive redaction
  manifest_writer.ts   JSONL sink with serialized concurrent writes
  token_counter.ts     Heuristic token estimator (prototype only)
  env.ts               FLOWPROBE_* env-var reader with defaults
  llm-provider/        Provider-neutral LLM abstraction (see below)
  index.ts             barrel re-export
tests/
  *.test.ts            node:test based unit tests
  llm-provider/        Tests for the LLM provider abstraction
```

## Quick start

```ts
import {
  canonicalize,
  segmentHash,
  ulid,
  redactText,
  enforcePolicy,
  ManifestWriter,
  countTokens,
  getEnv,
} from "@flowprobe/common";

// Stable content hash for an adapter-observed segment
const hash = segmentHash(rawPrompt, "pi/system");
//   "sha256:d2c1..."

// Session id (matches `^[0-9A-HJKMNP-TV-Z]{26}$`)
const sessionId = ulid();

// JSONL sink — one file per session
const writer = new ManifestWriter({
  runsDir: getEnv().RUNS_DIR || "./runs",
  harness: "pi",
  sessionId,
});
await writer.write({
  type: "run_started",
  ts_ns: Date.now() * 1_000_000,
  turn: 0,
  payload: { /* ... */ },
});
const finalSha = await writer.close(); // "sha256:<hex>"

// Privacy: apply the event's own pii_policy before writing
await writer.write(enforcePolicy(event));
```

## Module reference

### `canonical_json.ts`

`canonicalize(value: unknown): string` — RFC 8785 canonical JSON. Object keys are
sorted lexicographically at every depth, no whitespace, numbers use shortest
round-trippable form (e.g. `1e2 → "100"`), `undefined` object members are
dropped, `undefined` array entries become `null`. Non-finite numbers throw.

Byte-stable: calling `canonicalize({b:1,a:2})` always produces
`{"a":2,"b":1}`. Adapters hash this string to fingerprint segments.

### `hash.ts`

- `sha256Hex(input)` — lowercase 64-char hex digest.
- `segmentHash(content, prefix?)` — `sha256:<hex>` matching the schema's pattern.
  The optional prefix is mixed into the input before hashing to namespace the
  digest per provenance (e.g. `"pi/system"` vs `"hermes/memory"`).
- `ulid()` — 26-char Crockford base32 ULID, time-sortable.

### `pii_scrubber.ts`

```ts
type PiiPolicy = "local-only" | "hash-only" | "aggregate-only" | "unrestricted";

redactText(value, policy) // -> { value, policy }
redactObject(obj, fieldsToRedact, policy) // deep clone + selective redact
enforcePolicy(event, policyField = "pii_policy") // apply event.pii_policy
```

`enforcePolicy` rewrites the known PII-bearing fields
(`user_input`, `query_redacted`, `content_redacted`, `summary_redacted`, and
`messages[].content`) according to `event.pii_policy`. Use it on every event
**before** `ManifestWriter.write` so local-only content never leaves disk.

### `manifest_writer.ts`

```ts
new ManifestWriter({ runsDir, harness, sessionId })
  .write(event)
  .then(() => .close()); // -> "sha256:<hex>"
```

- Path: `${runsDir}/${harness}/${sessionId}.jsonl`. Auto-creates the harness
  directory via `mkdir({ recursive: true })`.
- Concurrent `write()` calls are serialised through an internal promise chain,
  so parallel event-hook firings never interleave lines.
- `close()` returns the sha256 of the full file contents and is required before
  the writer is reusable (further `write()` calls throw).
- `path()` returns the absolute file path — available immediately, no I/O.

### `token_counter.ts`

`countTokens(text, model?)` — prototype-only heuristic. ASCII text uses
`ceil(len / 4)`; non-ASCII (CJK / emoji) uses `ceil(len / 2)`. Empty string
returns 0. The `model` argument is accepted for API symmetry but currently does
not change output. Replace with `tiktoken` or equivalent for production use.

### `env.ts`

`getEnv()` returns a typed snapshot of the `FLOWPROBE_*` variables. Defaults
match DECISIONS_v1 D7:

| Variable | Default |
|---|---|
| `FLOWPROBE_MOCK_PORT` | `9999` |
| `FLOWPROBE_MOCK_PREFILL_MS_PER_TOK` | `30` |
| `FLOWPROBE_MOCK_DECODE_MS_PER_TOK` | `15` |
| `FLOWPROBE_RECIPES_DIR` | `""` |
| `FLOWPROBE_RUNS_DIR` | `""` |
| `FLOWPROBE_REPLAY_DETERMINISTIC` | `1` |
| `FLOWPROBE_LOG_LEVEL` | `"INFO"` |

Tests should call `clearEnvCache()` after mutating `process.env`.

## LLM Provider Abstraction

The `llm-provider` module gives adapters a single, provider-neutral
interface for talking to any LLM backend (MiniMax / Anthropic,
OpenRouter, OpenAI, or a deterministic mock). Adapters depend only
on the `LLMProvider` interface and the neutral types
(`ProviderChatRequest`, `ProviderChatResponse`, etc.) — swapping
endpoints is a config change, not a code change.

### Quick start

```ts
import {
  createProvider,
  detectConfigFromEnv,
  PRESETS,
  MockProvider,
  AnthropicMessagesProvider,
  LLMError,
  LLMAuthError,
  LLMRateLimitError,
} from "@flowprobe/common";

// Option 1: build from env (FLOWPROBE_LLM_PROVIDER, MINIMAX_API_KEY,
// OPENROUTER_API_KEY, OPENAI_API_KEY are auto-detected).
const provider = createProvider(detectConfigFromEnv());

// Option 2: use a preset, override the key.
const minimax = createProvider({
  ...PRESETS.minimax,
  apiKey: process.env.MINIMAX_API_KEY,
});

// Option 3: explicit mock for tests / replay.
const mock = new MockProvider();

const res = await provider.chat({
  model: provider.name === "mock" ? "mock-model-v1" : (PRESETS.minimax.defaultModel ?? "MiniMax-M3"),
  messages: [
    { role: "system", content: "You are concise." },
    { role: "user", content: "Hello!" },
  ],
});

console.log(res.content, res.usage);
```

### Interface

```ts
interface LLMProvider {
  readonly name: string;
  chat(request: ProviderChatRequest): Promise<ProviderChatResponse>;
  stream?(request: ProviderChatRequest): AsyncIterable<ProviderChatChunk>;
}
```

`ProviderChatRequest` carries `messages`, optional `tools`, plus
`temperature`, `maxTokens`, `stream`, and an `extra` passthrough for
provider-specific knobs (e.g. Anthropic's `system` field is moved to
the top level automatically). `ProviderChatResponse` always returns
`content`, `toolCalls`, `finishReason`, and `usage` — wire-format
differences (Anthropic content blocks, OpenAI `tool_calls`, etc.)
are handled inside each provider module.

### Providers

| `provider`         | Wire protocol       | Used by |
|--------------------|---------------------|---------|
| `mock`             | none (in-process)   | tests, replay, offline dev |
| `openai-chat`      | `/v1/chat/completions` | OpenAI, OpenRouter |
| `openai-responses` | `/v1/responses`     | Pi (and any Responses-API client) |
| `anthropic-messages` | `/v1/messages`    | MiniMax (and any Anthropic-protocol vendor) |

### Configuration

`LlmConfig` has six fields: `provider`, `baseURL`, `apiKey`,
`defaultModel`, `timeoutMs` (default `30000`), `maxRetries` (default
`2`). `detectConfigFromEnv()` walks the priority ladder
`FLOWPROBE_LLM_PROVIDER → MINIMAX_API_KEY → OPENROUTER_API_KEY →
OPENAI_API_KEY → mock`.

Keys are **never** hardcoded; they always come from `process.env`.
The MiniMax baseURL is hardcoded because it's public.

### Errors

`LLMError`, `LLMAuthError`, and `LLMRateLimitError` are thrown by
the real providers. The shared HTTP helper retries `429` and `5xx`
with exponential backoff up to `maxRetries`; `401`/`403` raise
`LLMAuthError` immediately.

## Verifying determinism

```ts
import { canonicalize, sha256Hex } from "@flowprobe/common";

const a = canonicalize({ b: 2, a: 1 });
const b = canonicalize({ a: 1, b: 2 });
console.assert(a === b);
console.assert(sha256Hex(a) === sha256Hex(b));
```

The two are byte-identical regardless of insertion order, so adapter byte-stable
replay tests (DECISIONS_v1 D4 + D6) can hash canonical output directly.

## Running tests

The package uses Node's built-in test runner (`node:test`). No jest / mocha
required.

```bash
# install TypeScript once (only needed for the type-checked test runner)
npm install --save-dev typescript @types/node

# type-check + run tests (preferred)
npm run test:built

# run only the in-source smoke test (no install needed)
npm run verify
```

`scripts/verify.mjs` is dependency-free and confirms the determinism +
sha256 + ULID + segmentHash invariants inline, so even before
`npm install` you can sanity-check the algorithms. The full test suite
(`tests/*.test.ts`) runs through `tsc` once TypeScript is available;
Node's built-in `--experimental-strip-types` is not enough because
`.js` cross-file imports (TS NodeNext convention) cannot resolve to
`.ts` source files at runtime.
