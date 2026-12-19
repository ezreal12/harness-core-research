---
id: src-010
fetched_at: 2026-08-24T11:50:00Z
url: https://arxiv.org/abs/2310.07240
canonical_url: https://arxiv.org/pdf/2310.07240
source_type: paper
title: "CacheGen: KV Cache Compression and Streaming for Fast Large Language Model Serving"
authors: []
organization: University of Chicago (Y. Liu et al.)
published_or_released: 2023-10 (arXiv) / 2024 (SIGCOMM)
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch abstract 페이지 발췌. PDF 본문은 미발췌. SIGCOMM 2024 (dl.acm.org/doi/10.1145/3651890.3672274)."
---

# 원문 발췌 / 본문

**Abstract (paraphrased per WebFetch):** 
CacheGen addresses slow LLM context loading. Long contexts delay generation until fully processed. Reusing KV cache across inputs helps, but transferring large tensors over the network adds latency. CacheGen is a fast context-loading module combining tensor compression with adaptive streaming.

**Key results:**
- KV cache size reduction: **3.5–4.3×**
- Total delay in fetching/processing contexts: **3.2–3.7×**
- Negligible quality impact

**Tensor encoder:** "custom tensor encoder" that "leverage[s] KV cache's distributional properties to encode a KV cache into more compact bitstream representations with negligible decoding overhead." (정확한 기술 메커니즘은 본 페이지에 미상시 — PDF 필요)

**Adaptive streaming mechanism:** "CacheGen adapts the compression level of different parts of a KV cache to cope with changes in available bandwidth, in order to maintain low context-loading delay and high generation quality." 대역폭 저하 시 "may raise the compression level for a part of the context or recompute its KV cache on the fly."

**LMCache 통합 (관련):**
CacheGen 구현이 LMCache에 multiprocess support "coming soon"으로 포함됨 (docs.lmcache.ai/mp/cachegen.html).

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(2) lineage** 와 **(4) counterfactual replay** 에 매핑. CacheGen의 "압축 비율 적응형 조정 + 부분 재계산" 메커니즘은 우리가 counterfactual replay에서 "동일 요청을 다른 bandwidth 가정 하에 재실행"할 때의 직접 비교 대상이다. 또한 **(3) 포함/제외** 측면에서 "압축이 품질에 negligible 영향"이라는 경계는 어떤 cache entry가 적중 후보로 포함될지를 정의한다.

# 추후 검증 필요

- Tensor encoder의 구체적 아키텍처 (PDF 본문 필요)
- "Negligible quality impact"의 정량적 정의 (perplexity 차이 등)
- LMCache 통합의 "coming soon" 현재 상태 (최신 docs 확인 필요)