---
id: src-005
fetched_at: 2026-08-24T11:25:00Z
url: https://llm-d.ai/blog/kvcache-wins-you-can-see
canonical_url: https://llm-d.ai/blog/kvcache-wins-you-can-see
source_type: blog
title: "KV-Cache Wins You Can See: From Prefix Caching in vLLM to llm-d"
authors: []
organization: llm-d (Red Hat + IBM + Google + NVIDIA 등 컨소시엄 표방)
published_or_released: 2025-09 (추정, 블로그 URL 안정성 기준)
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "WebFetch으로 llm-d.ai 블로그 본문 발췌."
---

# 원문 발췌 / 본문

**Hit rate / throughput gains (B2B SaaS 워크로드 비교):**
- `precise-scheduling`: **8,730 output tokens/s**, P90 TTFT **0.542s**, mean TTFT **0.298s**, mean wait queue **0.1**
- `approximate-scheduling`: 6,944.4 tok/s, P90 TTFT 31.083s
- `load-scheduling` 및 `random-scheduling`: 4,428.7 tok/s, P90 TTFT ~92–94s

배수 인용: "**57x faster**" than approximate, "**over 170x faster**" than random, "**double the throughput**" vs. cache-blind configs.
비용 프레이밍: "**10x cost differences** between cached and uncached tokens" (Claude Sonnet: $0.30 vs $3.00 per million tokens).
인덱스 오버헤드: "**1,000,000-to-1**" data-to-metadata ratio (~339 KB index for 365 GB cache).

**Agent workflow 문제:** 
vLLM을 스케일링하면 KV-cache가 분리됨 — "Each vLLM pod manages its own cache in complete isolation." 표준 로드밸런서는 "scatter related requests across different pods and destroying cache locality." 에이전트는 input-to-output 비율이 "**100:1**" (Manus 인용)를 초과 — prefix 재사용이 필수지만 스케일에서 깨짐.

**권장 접근: Precise Prefix-Cache Aware Scheduling** (Intelligent Inference Scheduling 위에 적층). 두 컴포넌트:
1. **`kvevents.Pool`** — vLLM `KVEvents` 스트림을 소비, block-hash → pod + 메모리 매체(GPU/CPU) 매핑 KV-Block Index 유지.
2. **`kvcache.Index`** — 상위 인덱스로 논리적 prefix 토큰 시퀀스 → pod 매핑.

**Precise Prefix-Cache Scorer** — 요청마다 `kvcache.Index` 조회 → "cache affinity score" 출력 → load-aware score와 결합해 단일 pod 과부하 회피.

**워크로드 (B2B SaaS 벤치마크):** 8 pods × 16×H100, `Qwen/Qwen-32B`, 150 enterprise customer × 6,000-token context × 5 동시 사용자 × 1,200-token query, 3–60 QPS. Total cache demand = **73% of cluster capacity**, ~6× 단일 pod.

**미래 방향:** CPU 오프로딩 강화 (tiered GPU/CPU pools), **KV-Cache-Fusion for RAG** — "position-independent KV-fusion" 으로 재정렬된 RAG 문서 처리.

**전략 계층:** Random/Round-Robin → Load-Aware → Approximate Prefix-Cache → **Precise Prefix-Cache** (tight SLO production에 권장).

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(5) 다중 메트릭+노출** 및 **(1) atlas** 와 직접 매핑. llm-d 글은 "hit rate + TTFT P50/P90 + mean wait queue + tokens/s + cost/MTok" 5개 메트릭을 한 실험에서 함께 본 거의 유일한 공개 자료다. 또한 **(3) 포함/제외** 측면에서 `kvevents.Pool`/`kvcache.Index` 인덱스가 "캐시에 들어간 블록"과 "메타데이터로 노출된 블록"의 분리를 어떻게 표현하는지 보여준다 — 우리 atlas가 기록할 "관측 가능 / 불가" 경계선의 사례.

# 추후 검증 필요

- 정확한 published_or_released 날짜 (블로그 URL 안정성으로만 추정)
- B2B SaaS 워크로드의 prompt 템플릿 상세
- Manus의 100:1 input/output 비율의 1차 출처