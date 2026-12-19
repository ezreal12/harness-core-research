# flowprobe-mock-server

Deterministic mock LLM HTTP server for the FlowProbe prototype. Implements the
OpenAI-compatible endpoints that harness adapters target, with a built-in
prefix-hash cache simulator and SSE streaming. Designed for byte-stable replay
tests (see `references/round-1/04-first-task-suite.md` §5.1).

> Status: scaffold complete. Verified via `tsc --noEmit` against the project
> `tsconfig.base.json` (strict mode, ES2022, NodeNext).

## Endpoints

| Method | Path                       | Purpose                                         |
|--------|----------------------------|-------------------------------------------------|
| GET    | `/health`                  | liveness + seed + remaining queue size          |
| POST   | `/v1/chat/completions`     | OpenAI chat completions (Hermes default)        |
| POST   | `/v1/responses`            | OpenAI Responses API (Pi's path)                |
| POST   | `/reset`                   | Replace seed and/or response queue              |

`/reset` body:

```json
{ "seed": 0, "queue": [ "first reply", { "content": "second with tool", "tool_call": { "name": "echo", "arguments": { "msg": "hi" } } } ] }
```

`/health` body:

```json
{ "status": "ok", "seed": 0, "response_queue_size": 3 }
```

## Quickstart

```bash
# from prototype/flow-probe/mock-server/
npm install            # user installs offline (no packages added by this agent)
npm run typecheck      # tsc --noEmit -p .
npm run build          # tsc → dist/
node dist/cli.js --port=9999 --seed=0 --deterministic
```

Or with `tsx` for direct TS execution:

```bash
node --import tsx src/cli.ts --port=9999 --seed=0
```

Then:

```bash
curl http://127.0.0.1:9999/health

curl -s -X POST http://127.0.0.1:9999/v1/chat/completions \
  -H 'content-type: application/json' \
  -d '{"messages":[{"role":"user","content":"hi"}]}' | jq .

curl -N -X POST http://127.0.0.1:9999/v1/chat/completions \
  -H 'content-type: application/json' \
  -d '{"messages":[{"role":"user","content":"hi"}],"stream":true}'
```

## Configuration

All knobs come from environment variables (D7) and/or CLI flags. CLI flags take
precedence; CLI defaults read from the env table below.

| Variable                                 | Default | CLI flag              |
|------------------------------------------|---------|-----------------------|
| `FLOWPROBE_MOCK_PORT`                    | `9999`  | `--port <n>`          |
| `FLOWPROBE_MOCK_SEED`                    | `0`     | `--seed <n>`          |
| `FLOWPROBE_MOCK_PREFILL_MS_PER_TOK`      | `30`    | `--prefill <ms/tok>`  |
| `FLOWPROBE_MOCK_DECODE_MS_PER_TOK`       | `15`    | `--decode <ms/tok>`   |
| `FLOWPROBE_REPLAY_DETERMINISTIC`         | `1`     | `--deterministic` / `--no-deterministic` |
| (no env)                                 | `0`     | `--jitter <ms>`       |

## Determinism

- **Latency**: `prefill = FLOWPROBE_MOCK_PREFILL_MS_PER_TOK × input_tokens`,
  `decode = FLOWPROBE_MOCK_DECODE_MS_PER_TOK × completion_tokens`. The server
  sleeps for that long. Jitter is 0 in deterministic mode (default).
- **Cache**: SHA-256 over `canonical_json({ model, messages, tools, instructions })`.
  Same prefix → hit; any change → cold write.
- **Fallback**: when the queue is exhausted the server emits
  `[mock] response {seed}.{counter} (hash={8 hex})`. Same seed + same number
  of prior fallbacks → identical fallback content.

## Modules

| File                       | Purpose                                                |
|----------------------------|--------------------------------------------------------|
| `src/server.ts`            | `node:http` server, request handling, SSE              |
| `src/response_queue.ts`    | FIFO queue with deterministic fallback                 |
| `src/cache_simulator.ts`   | Prefix-hash cache, 5-min TTL                           |
| `src/token_estimator.ts`   | Word-length heuristic for `usage.*_tokens`             |
| `src/canonical_json.ts`    | Minimal RFC 8785 subset (key sort, no whitespace)      |
| `src/types.ts`             | Shared types for Chat / Responses / cache / queue      |
| `src/cli.ts`               | CLI entry point                                        |
| `tests/*.test.ts`          | `node:test` unit tests                                 |

## Adapters — how to point at this server

Set `baseURL` (OpenAI SDK) or `OPENAI_API_BASE` to the mock base. Either form
works; do **not** hit a real provider during replay.

```ts
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: "MOCK_OR_DUMMY_API_KEY", // ignored by the mock
  baseURL: `http://127.0.0.1:${process.env.FLOWPROBE_MOCK_PORT ?? 9999}/v1`,
});
```

Or in env:

```
OPENAI_API_BASE=http://127.0.0.1:9999/v1
OPENAI_API_KEY=MOCK_OR_DUMMY_API_KEY
```

For Pi (Responses API):

```ts
baseURL: `http://127.0.0.1:${process.env.FLOWPROBE_MOCK_PORT ?? 9999}/v1`
// POST /v1/responses with { input, model, stream? }
```

For Hermes (OpenAI-compat path):

```ts
baseURL: `http://127.0.0.1:${process.env.FLOWPROBE_MOCK_PORT ?? 9999}/v1`
// POST /v1/chat/completions with { messages, tools?, stream? }
```

## Tests

```bash
npm test          # node --test tests/*.test.js (after build)
```

Tests use `node:test` + `node:assert/strict`; no third-party deps. The unit
suite covers `ResponseQueue`, `CacheSimulator`, `canonical_json`, and
`token_estimator`. End-to-end HTTP smoke is intentionally left to the
`eval-runner/` package (it owns cross-harness manifest diffing).

## Deviations from DECISIONS D2

- **No tiktoken**: `src/token_estimator.ts` uses a deterministic
  word-length heuristic (`max(ceil(words × 1.3), ceil(chars / 4))`) so the
  server has zero npm dependencies. The function signature is stable; once
  `common/token_counter.ts` lands we can replace the body with a re-export.
- **Cache key derivation**: hash of `canonical_json({ model, messages, tools,
  instructions })`. The Decisions doc leaves "prefix segment" open (per
  §Cache simulation); a per-message array segmentation is straightforward
  to add later without touching the server's public interface.
- **`/v1/messages`** (Anthropic-compatible) is intentionally deferred —
  D2 lists it as "후속".
