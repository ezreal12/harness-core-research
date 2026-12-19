---
id: src-004
fetched_at: 2026-08-24T11:20:00Z
url: https://arxiv.org/abs/2407.00079
canonical_url: https://arxiv.org/pdf/2407.00079
source_type: paper
title: "Mooncake: Trading More Storage for Less Computation in KVCache-based LLM Serving"
authors: []
organization: Moonshot AI
published_or_released: 2024 (FAST 2025로 인용됨)
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch으로 arXiv abstract 페이지 발췌. PDF 본문은 미발췌."
---

# 원문 발췌 / 본문

**Abstract (paraphrased per WebFetch):** 
Mooncake is the serving platform for Kimi, an LLM service by Moonshot AI. It uses a KVCache-centric disaggregated architecture that separates prefill and decoding clusters, and leverages underutilized CPU, DRAM, and SSD resources for a disaggregated KVCache. A KVCache-centric scheduler balances effective throughput against latency SLOs, with a prediction-based early rejection policy for overloaded scenarios.

**Key claims:**
- **525% throughput increase** in certain simulated long-context scenarios vs. baseline while meeting SLOs
- **75% more requests handled** under real workloads by Kimi
- Excels in long-context scenarios

**Methodology:**
- **Disaggregated architecture:** separates prefill (compute-bound) and decoding (memory-bound) clusters
- **Disaggregated cache:** offloads KVCache to CPU/DRAM/SSD tiers
- **Early rejection policy:** prediction-based mechanism to drop requests before queueing during overload
- **KVCache-centric scheduler:** optimizes for cache reuse while balancing throughput and SLOs

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(1) atlas** 와 **(5) 다중 메트릭+노출** 에 매핑. Mooncake는 "공개된 분산 KVCache 스케줄러 중 가장 강한 SLA+throughput trade-off 수치를 가진 사례"이며, 우리 atlas에 "tiered offloading + scheduler + SLO 추적" 행을 추가하는 직접 근거다. 또한 "prefill/decode 분리 + cache-aware scheduler"가 하네스 워크플로우에서 prefix 캐시 적중률을 어떻게 보존하는지의 비교 베이스라인이 됨.

# 추후 검증 필요

- Hit rate 메트릭의 정확한 정의와 노출 형식 (PDF 본문 필요)
- prediction-based early rejection의 알고리즘 (FAST 2025 본문 확인 필요)
- 525% / 75% 수치의 시뮬레이션 워크로드 상세