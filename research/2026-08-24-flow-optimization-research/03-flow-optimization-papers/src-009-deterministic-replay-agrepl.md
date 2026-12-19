---
id: src-009
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2607.16200
canonical_url: https://arxiv.org/html/2607.16200v1
source_type: paper
title: "Deterministic Replay for AI Agent Systems"
authors: ["Rasheed Mudasiru"]
organization: independent
published_or_released: 2026-04-30
relevance_axes: ["03"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; 분야 cs.AI"
---

# 원문 발췌 / 본문

> AI agent systems combining LLMs with external tools are inherently non-deterministic due to LLM sampling variance, API state, CDN headers, and environment noise.

> Paper introduces **agrepl**, a CLI framework that uses a MITM proxy to intercept external interactions, serializes them as execution traces, and replays them in an isolated environment.

> Formalizes an execution model, defines a request-key matching function, and presents a noise-aware diff algorithm for HTTP header divergence.

## 결과

> Across five workloads (n=250): replay fidelity F=1.0, 98.3% median per-step latency reduction.

# 우리 프로젝트와의 연결

> LANDSCAPE의 (4) counterfactual replay + (6) black-box observation 공백에 동시에 직격. 외부 상호작용을 MITM으로 직렬화해 격리 환경에서 재생하는 패턴은, 우리가 만들고자 하는 black-box observation protocol의 1차 reference. fidelity F=1.0이 가능한지, latency reduction이 어디서 오는지 — replay 인프라의 기술 baseline.

# 추후 검증 필요

> - MITM proxy의 신뢰성(투명 프록시/SSL 가로채기) — 본문 4장 시스템 설명 확인.
> - noise-aware diff가 token sampling 재현 시 어떻게 작동하는지 — 본문 3장 formal model 확인.
> - 본 오픈소스/구현 유무 — repo 링크 없음 확인 필요.
