---
id: src-011
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2602.11510
canonical_url: https://arxiv.org/html/2602.11510v3
source_type: paper
title: "AgentLeak: A Benchmark for Internal-Channel Privacy Leakage in Multi-Agent LLM Systems"
authors: ["Faouzi El Yagoubi", "Godwin Badu-Marfo", "Ranwa Al Mallah"]
organization: unknown
published_or_released: 2026-02-12
relevance_axes: ["03"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; v1 2026-02-12, v3 2026-06-15; HuggingFace dataset humain2/AgentLeak"
---

# 원문 발췌 / 본문

> Multi-agent LLM systems create privacy risks that current output-only benchmarks cannot measure. When agents coordinate on tasks, sensitive data may pass through inter-agent messages, shared memory, and tool arguments — all pathways that final-output audits typically do not inspect.

## 결과(보고치)

- 1,000 scenarios across healthcare, finance, legal, corporate domains; five production LLMs.
- Multi-agent configurations reduce final-output leakage vs single-agent baselines but introduce internal channels that raise total system exposure to 68.9%.
- Inter-agent messages leak at 68.8% vs final outputs 27.2% → output-only audits miss 41.7% of violations.

# 우리 프로젝트와의 연결

> LANDSCAPE의 (5) 다중 메트릭+노출 공백에서 "민감정보 노출" 축의 첫 multi-agent 기준선. 우리가 atlas에서 정의할 "internal channel" 노출 측정 채널(inter-agent message, shared memory, tool argument)을 어떻게 분리 측정하는지에 대한 명시적 사례.

# 추후 검증 필요

> - 각 도메인별 시나리오 정의가 본문 Appendix에 어디까지 적혀 있는지 — 본문 Appendix 확인.
> - exposure 68.9% 산식(per-message vs per-task 가중) — 본문 4장 확인.
