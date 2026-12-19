# MiniMax provider integration

FlowProbe supports MiniMax's Anthropic-compatible API through the shared
`LLMProvider` abstraction in `common/src/llm-provider/`.

## Quick start (Windows / PowerShell)

This project lives on Windows. The rest of this doc shows POSIX `export`
for portability; the PowerShell equivalents are:

```powershell
# 1. Set your MiniMax API key (NEVER commit this)
$env:MINIMAX_API_KEY = "<YOUR_MINIMAX_API_KEY>"

# 2. (Optional) Choose model; default is MiniMax-M3
$env:FLOWPROBE_LLM_MODEL = "MiniMax-M3"

# 3. Run any adapter
node prototype/flow-probe/pi-adapter/dist/cli.js --demo
```

For a persistent value, set it via *System → Environment Variables*
instead of inlining it on the command line.



## Model

| Field          | Value                                    |
|----------------|------------------------------------------|
| Provider name  | `anthropic-messages`                     |
| Default model  | `MiniMax-M3`                             |
| Default baseURL| `https://api.minimax.io/anthropic/v1`    |
| Wire protocol  | Anthropic Messages API (POST `/messages`)|
| API version    | `2023-06-01`                             |
| Auth header    | `x-api-key: <MINIMAX_API_KEY>`           |

The whole configured request (system, messages, tools, cache hints, stop
reason, usage) is described in Anthropic's Messages API format. The
provider handles conversion to and from the provider-neutral
`ProviderChatRequest` / `ProviderChatResponse` shapes — adapters and
downstream scripts never see Anthropic-specific fields.

## How to use

Set the API key in your environment:

```
export MINIMAX_API_KEY=<your key>
```

Then either let `detectConfigFromEnv()` pick MiniMax automatically or
force it explicitly:

```ts
import { createProvider, detectConfigFromEnv } from "flowprobe-common/llm-provider";

// Auto-detection: picks MiniMax because MINIMAX_API_KEY is set.
const provider = createProvider(detectConfigFromEnv());

// Or forced (always uses MiniMax regardless of OPENAI_API_KEY):
const provider2 = createProvider({
  provider: "anthropic-messages",
  baseURL: "https://api.minimax.io/anthropic/v1",
  defaultModel: "MiniMax-M3",
  apiKey: process.env.MINIMAX_API_KEY,
});

const response = await provider2.chat({
  model: "MiniMax-M3",
  messages: [{ role: "user", content: "ping" }],
  maxTokens: 64,
  temperature: 0,
});
```

## Preset aliases

`common/src/llm-provider/presets.ts` ships named presets:

| Preset name              | Provider           | Model                  |
|--------------------------|--------------------|------------------------|
| `minimax`                | anthropic-messages | `MiniMax-M3`           |
| `minimax-m2.7`           | anthropic-messages | `MiniMax-M2.7`         |
| `minimax-m2.7-highspeed` | anthropic-messages | `MiniMax-M2.7-highspeed`|
| `minimax-m2.1`           | anthropic-messages | `MiniMax-M2.1`         |
| `minimax-m2`             | anthropic-messages | `MiniMax-M2`           |
| `openrouter`             | openai-chat        | `anthropic/claude-sonnet-4-5` |
| `openai`                 | openai-chat        | `gpt-4o-mini`          |
| `mock`                   | mock               | `mock-model-v1`        |

Use them via `FLOWPROBE_LLM_PROVIDER=<name>`. The key is always pulled
from `process.env.MINIMAX_API_KEY` (or the appropriate per-provider
variable), never the preset.

## Adapter integration

Both `pi-adapter` and `cursor-adapter` expose `getLLMProvider()` /
`minimaxConfigFromEnv()` from their `llm_provider_helper.ts`. The
helpers are read-only with respect to the adapter's own contracts; they
exist so downstream replay scripts and the eval-runner's LLM-judge can
share the same provider resolver.

`cursor-adapter/src/cli.ts` accepts `--provider <name>` and
`--show-provider` for diagnostics; the cursor CLI itself remains
read-only (always exits 0; never calls the provider).

## Mock-server compatibility

The local `mock-server` exposes an Anthropic-compatible `/v1/messages`
endpoint so adapters can be replay-tested without ever touching the
real MiniMax network. Point `FLOWPROBE_LLM_BASE_URL` at
`http://127.0.0.1:<port>/v1` and use `FLOWPROBE_LLM_PROVIDER=
anthropic-messages` to route there.

The endpoint implements:

- `POST /v1/messages`
- Anthropic-format request parsing (system at top level,
  messages with content blocks, tools, max_tokens, etc.)
- Same response queue + cache simulator as `/v1/chat/completions`
  and `/v1/responses`
- Anthropic-format response with `content: [{type:"text",...}]` /
  `[{type:"tool_use",...}]`, `stop_reason` (end_turn, max_tokens,
  tool_use, stop_sequence), `usage.input_tokens` and
  `output_tokens`, plus `cache_read_input_tokens` /
  `cache_creation_input_tokens` derived from the prefix-cache simulator
- `stream: true` returns SSE events `message_start`,
  `content_block_start`, `content_block_delta`, `content_block_stop`,
  `message_delta`, `message_stop` — enough for clients that consume
  Anthropic streaming

## End-to-end test

`integration/tests/guards/minimax-e2e.test.ts` runs a real round-trip
when `MINIMAX_API_KEY` is set. Otherwise it cleanly skips with a
warning to stderr. Run it with:

```
MINIMAX_API_KEY=<your-key> \
  node --experimental-transform-types --test \
    prototype/flow-probe/integration/tests/guards/minimax-e2e.test.ts
```

CI environments without the key fall into the skip path automatically.

## Caveats

- **API key safety**: the provider module never logs, echoes, or
  hard-codes the key. Tests that capture network traffic should
  redact `x-api-key` from their captured headers.
- **Concurrency**: `AnthropicMessagesProvider.chat()` uses one
  AbortController per request with `timeoutMs` (default 30 s) and
  retries up to `maxRetries` (default 2) on 429 / 5xx.
- **Default model**: the default is `MiniMax-M3`. To target a
  different MiniMax model, set `FLOWPROBE_LLM_MODEL` or pass
  `defaultModel` explicitly.
- **baseURL**: `https://api.minimax.io/anthropic/v1` is the only
  documented endpoint. Overriding baseURL with `FLOWPROBE_LLM_BASE_URL`
  is supported for self-hosted proxies but should only be done with a
  known-good deployment.
- **Streaming**: `AnthropicMessagesProvider.stream()` is not
  implemented yet; adapter authors who need streaming should fall
  back to `chat()` until the provider's `stream` shape lands.
