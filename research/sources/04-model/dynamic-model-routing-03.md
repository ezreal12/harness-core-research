---
url: https://openrouter.ai/docs/guides/routing/routers/auto-router
title: "OpenRouter Auto Router Documentation"
fetched_at: 2026-08-31
source_type: docs
relevance: dynamic-model-routing
authors: OpenRouter
year: 2026
venue: Official documentation
---

# OpenRouter Auto Router

The Auto Router automatically selects the best model for a prompt. It is powered by "the market": the aggregate spend of millions of OpenRouter users, measured over a trailing 7-day window for each task type. Two slugs run this router:

- `openrouter/auto` — stable track.
- `openrouter/auto-beta` — early-access track (per-request settings must use plugin id `auto-beta-router`).

## How it works

1. **Classify the task.** A fast, lightweight classifier assigns each prompt one of ~30 fine-grained task types — e.g. `code:debugging`, `agent:multi_step_planning`, `qa_knowledge`, `math`, `customer_support`, `research_report`.
2. **Rank by real-world spend share.** For that task type, the router looks up which models the OpenRouter community actually spends on over a trailing 7-day window — the same data as the public Share-of-Spend rankings. This is a live signal: when developers migrate a workload to a new model, the router follows within days, with no retraining or manual curation.
3. **Apply the cost tier.** `cost_tier` selects a band: `low`, `medium`, `high`, `xhigh`, or `max`. Default is roughly the `low` band.
4. **Route with fallbacks.** Top surviving models (in market spend-share order) become the primary + fallbacks, after honoring account-level model/provider restrictions, guardrails, ZDR policies, `allowed_models`, and output-modality requirements. If classification or rankings are unavailable, the router degrades gracefully to a default model set.

## Request knobs

- `allowed_models`: wildcard patterns (e.g. `anthropic/*`, `openai/gpt-5*`) that restrict which models the router may pick.
- `excluded_models`: same syntax; applied after `allowed_models`.
- `cost_tier`: cost band. A tier is a band, not a ceiling, so cheaper models are excluded too.
- Account-level defaults on the workspace Routing page can make these settings final ("prevent overrides" toggle).

## Session stickiness

The Auto Router can pick a different model on every turn. To keep multi-turn conversations coherent, it remembers the model a conversation landed on and prefers it on later turns. Sessions are identified by an explicit `session_id` or by a fingerprint of messages; the router still re-ranks candidates from scratch on each turn and only reuses the remembered model if it remains a top candidate. When a conversation shifts to a different kind of task, a better-suited model can win instead.

## Limitations

- Requires `messages` format (not `prompt`).
- Streaming supported.
- All standard OpenRouter features (tool calling, structured output, etc.) work with the selected model.
- Pricing: standard rate for whichever model is selected; no extra fee for the router itself.

## 이 출처가 "동적 모델 라우팅"과 관련된 이유

OpenRouter Auto Router는 운영 환경의 "이 작업 유형에는 어떤 모델이 가장 많이 쓰이는가"라는 시장 신호를 라이브로 반영해 매 요청마다 모델을 선택한다. 30여 개 fine-grained task type 분류, 5단계 cost tier, session stickiness까지 갖춘 완전 동적 라우팅 시스템이며, 04.02의 "운영 환경 task-type 기반 동적 모델 선택" reference 사례로 인용된다.
