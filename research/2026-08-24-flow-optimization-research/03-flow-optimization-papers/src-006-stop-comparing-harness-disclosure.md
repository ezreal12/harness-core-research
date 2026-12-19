---
id: src-006
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2605.23950
canonical_url: https://arxiv.org/html/2605.23950v1
source_type: paper
title: "Stop Comparing LLM Agents Without Disclosing the Harness"
authors: ["Yunbei Zhang", "Janet Wang", "Yingqiang Ge", "Weijie Xu", "Jihun Hamm", "Chandan K. Reddy"]
organization: unknown
published_or_released: 2026-05-07
relevance_axes: ["03"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; position paper"
---

# 원문 발췌 / 본문

> For long-horizon tasks evaluated across models with comparable frontier capability, the agent execution harness — the infrastructure layer that governs context construction, tool interaction, orchestration, and verification around a language model — is often a stronger determinant of agent performance than the model it wraps.

> Authors formalize and defend the "Binding Constraint Thesis," supported by a control-theoretic formalization, published benchmarks, and a variance decomposition protocol.

> Propose a harness-aware evaluation framework with a disclosure standard: without harness specifications, leaderboard comparisons for long-horizon agents are "incomplete and potentially misleading."

# 우리 프로젝트와의 연결

> LANDSCAPE의 (1) atlas 공백에 대한 standard 제안을 position paper 형태로 제시. 우리가 만들 atlas의 disclosure 스키마(dimension, tool, prompt, verifier 등 무엇을 같이 적어야 하는지)의 1차 reference. Harness-Bench(완성된 데이터)와 함께 사용해야 효과적.

# 추후 검증 필요

> - "variance decomposition protocol"이 어떤 식으로 harness/model 분산을 분해하는지 — 본문 3장 확인 필요.
> - 구체적 disclosure 항목 리스트가 본문 Appendix/table에 정리되어 있는지 확인.
