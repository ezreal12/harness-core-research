# Raw snapshot — Anthropic Cache Diagnostics (beta)

- URL: https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026 (beta header: cache-diagnosis-2026-04-07)
- license: vendor proprietary

## What it is

A beta API feature to diagnose unexpected prompt cache misses. Compares two consecutive requests and reports exactly where the prompt prefix diverged.

## How it works

- API stores a lightweight fingerprint of each request, keyed by response `id`
- On next request, include `id` as `diagnostics.previous_message_id`
- API rebuilds fingerprint for new request, compares to stored one
- Attaches a `diagnostics` object to the response describing the first point of divergence
- Fingerprints contain only hashes + token-count estimates, no raw content

## Cache miss reason types

| Type | What it means | What to change |
|---|---|---|
| `model_changed` | The model differs (router, A/B test, fallback) | Hold the model constant within a cached conversation |
| `system_changed` | The system parameter differs (timestamp, request ID, per-request value interpolated) | Make system prompt byte-stable; move dynamic data into first user message after cache breakpoint |
| `tools_changed` | Tools array differs: added, removed, reordered, or `input_schema` JSON serialized non-deterministically | Send same tool list every turn in fixed order with deterministically serialized schemas (sort keys) |
| `messages_changed` | Earlier entry in messages was altered, reordered, removed (history truncation, reserialized assistant turns or tool_results) | Treat history as append-only; echo content and tool results back verbatim |
| `previous_message_not_found` | No stored fingerprint for the supplied id (different workspace, missing beta header, time expired) | Send beta header on every turn; keep turns close in time |
| `unavailable` | Other prompt-affecting parameters differ (tool_choice, thinking, context_management, output_config, output_format, beta headers), or very long conversation | Keep prompt-affecting params constant for cached conversation |

## Usage fields

The `*_changed` types also carry `cache_missed_input_tokens`: an estimate of how many input tokens fell after the divergence point. Treat as a magnitude indicator, not a billing number.

## Reading diagnostics alongside usage

| Diagnostics | Cache read tokens | Interpretation |
|---|---|---|
| `null` | high | Working as expected |
| `null` | low/zero | Requests match but cache entry no longer available; shorten gaps or use 1-hour TTL |
| `*_changed` | low/zero | Your bug, fix the cause |
| `*_changed` | high | Change occurred late in prompt; earlier cache_control still hit |

## Limitations

- Beta — field names may change
- Claude API only; not on Bedrock / Google Cloud
- Limited retention — fingerprints expire
- Same workspace required
- Comparison horizon — very long conversations may return `unavailable`
- Best-effort — never blocks request

## Data retention

ZDR-eligible (qualified). No raw text stored; only cryptographic hashes + token-count estimates. Workspace-scoped, expires after short period.
