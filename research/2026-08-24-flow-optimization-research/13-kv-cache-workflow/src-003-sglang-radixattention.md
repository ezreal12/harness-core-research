---
id: src-003
fetched_at: 2026-08-24T11:15:00Z
url: https://www.lmsys.org/blog/2024-01-17-sglang/
canonical_url: https://www.lmsys.org/blog/2024-01-17-sglang/
source_type: blog
title: "Fast and Expressive LLM Inference with RadixAttention and SGLang"
authors: []
organization: LMSYS Org
published_or_released: 2024-01-17
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "LMSYS 공식 블로그 WebFetch 발췌. arXiv 본문은 2312.07104."
---

# 원문 발췌 / 본문

**Speedup claims:** SGLang achieves **"up to 5 times higher throughput"** compared to Guidance and vLLM across benchmarks on Llama-7B and Mixtral-8x7B models. "no noticeable overhead even in the absence of cache hits" — RadixAttention은 항상 켜져도 무손실.

**Radix tree 동작:**
- KV 캐시 텐서를 GPU에 **radix tree** 구조로 저장 (페이지드 레이아웃, 한 토큰당 한 페이지).
- 효율적인 prefix 검색, 삽입, 제거.
- 제거 정책: GPU 메모리 가득 찰 때 leaf 노드에 **LRU** 재귀 적용.
- 프론트엔드는 전체 prompt만 보내면 런타임이 매칭/재사용 처리.
- 연속 배칭 + paged attention과 호환. 멀티모달 모델 확장 가능 (이미지 토큰).

**Multi-agent 친화 패턴:**
- `fork` (병렬 prompt 복제), `gen` (논블로킹 LLM 생성), `choices` (디코딩 제약)
- Few-shot, self-consistency sampling, 멀티턴 채팅, tree-of-thought search 등 공유 prefix 활용 패턴에 직접 매핑.

**워크플로우 활용 (Figure 5 예시):** "multi-dimensional essay judge" — branch-solve-merge prompting으로 LLM이 에세이를 다각도로 평가·병합·등급 매김.

**도입 사례:** LLaVA online demo, DSPy 백엔드 통합 — DSPy는 "compound AI pipelines"를 명시적으로 겨냥한 프레임워크.

**Caveats:** 
- 가장 큰 이득은 prefix cache hit 시 (특히 TTFT).
- 워크로드 구조에 따라 편차 큼. LRU 외 "advanced multi-layer storage strategies and eviction policies" 가 future work.

> 메모: WebFetch 본문에 명시적 hit rate 수치(%)는 없음. 별도 출처(Spheron, Medium 등)에서 "Hit rates range from 50% to 99%" 라고 보도. 우리 atlas에서는 LMSYS 본문 수치만 인용한다.

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(2) lineage** 와 직접 연결. SGLang의 radix tree는 "워크플로우의 분기/반복이 prefix 공유로 어떻게 환원되는가"를 명시한 첫 OSS 자료이며, 우리 atlas가 기록할 캐시 라인타입(token-level radix vs. block-level hash)의 비교 기준이 된다. **(4) counterfactual** 측면에서도 LRU vs. 미래 다층 정책의 비교 실험 대상으로 적합.

# 추후 검증 필요

- LMSYS 본문 외 별도 벤치마크(Spheron/Medium)가 인용하는 50–99% hit rate 범위의 출처/워크로드
- DSPy 통합 사례의 cache hit 메트릭 (독립 확인 필요)