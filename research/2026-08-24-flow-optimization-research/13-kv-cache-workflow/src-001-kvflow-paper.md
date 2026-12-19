---
id: src-001
fetched_at: 2026-08-24T11:05:00Z
url: https://arxiv.org/abs/2507.07400
canonical_url: https://arxiv.org/pdf/2507.07400
source_type: paper
title: "KVFlow: Efficient Prefix Caching for Accelerating LLM-Based Multi-Agent Workflows"
authors: ["Zaifeng Pan", "Ajjkumar Patel", "Zhengding Hu", "Yipeng Shen", "Yue Guan", "Wan-Lu Li", "Lianhui Qin", "Yida Wang", "Yufei Ding"]
organization: ""
published_or_released: 2025-07-10 (arXiv v1)
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "Abstract page via WebFetch; PDF/HTML available via arxiv.org/html/2507.07400v1. NeurIPS 2025 acceptance reported via NeurIPS poster page (neurips.cc/virtual/2025/poster/119883) and OpenReview forum id 5Iw1nDtYmT; arXiv landing page itself did not explicitly print NeurIPS acceptance."
---

# 원문 발췌 / 본문

> KVFlow: Efficient Prefix Caching for Accelerating LLM-Based Multi-Agent Workflows (arXiv 2507.07400)

**핵심 주장 (WebFetch 발췌):** KVFlow is a workflow-aware KV cache management framework tailored for agentic workloads, addressing limitations of LRU eviction policies in multi-agent LLM systems.

**Methodology:**
- **Agent Step Graph:** Abstracts the agent execution schedule as a directed graph representation of workflow dependencies.
- **Steps-to-execution value:** Assigns each agent an estimate of its temporal proximity to future activation.
- **Fine-grained eviction:** Operates at the KV node level, preserving entries likely to be reused and managing shared prefixes in tree-structured caches.
- **KV prefetching:** Fully overlaps CPU-to-GPU transfer of required tensors in background threads for agents scheduled in the next step, avoiding cache miss stalls.

**Key Results:**
- Up to **1.83× speedup** for single workflows with large prompts vs. SGLang with hierarchical radix cache.
- Up to **2.19× speedup** for scenarios with many concurrent workflows.

**Related links:**
- arXiv: https://arxiv.org/abs/2507.07400
- HTML: https://arxiv.org/html/2507.07400v1
- OpenReview: https://openreview.net/forum?id=5Iw1nDtYmT
- NeurIPS 2025 poster: https://neurips.cc/virtual/2025/poster/119883
- Code: https://github.com/PanZaifeng/KVFlow (workflow runs visible at /actions)

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md 6개 연구 공백 중 **(2) lineage** 와 **(4) counterfactual replay** 와 직접 연결. KVFlow의 Agent Step Graph는 "워크플로우 흐름을 그래프로 모델링해 캐시 적중률 회복을 시도한 첫 학술 시도"로, 우리 atlas의 lineage 한 축(워크플로우의 분기/반복이 KV-cache에 미치는 영향)의 직접 사례이며, 동시에 "특정 단계 제거 후 동일 워크플로우 재실행"이 cache miss 패턴을 어떻게 바꾸는지 counterfactual 비교 실험의 표본이 됨.

# 추후 검증 필요

- NeurIPS 2025 채택 사실 (포스터 페이지와 OpenReview status 확인 필요)
- 사용된 워크플로우/모델/데이터셋 (WebFetch에서 명시되지 않음. PDF 본문으로 재확인 필요)
- vLLM/TensorRT-LLM과의 직접 비교 수치 (SGLang baseline만 발췌됨)