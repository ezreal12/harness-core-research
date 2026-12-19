---
id: src-012
fetched_at: 2026-08-24T12:00:00Z
url: https://llm-d.ai/blog/kv-cache-aware-routing-explained-1
canonical_url: https://llm-d.ai/blog/kv-cache-aware-routing-explained-1
source_type: blog
title: "Why GPU-aware routing keeps a 30-day simulator running — llm-d"
authors: []
organization: llm-d
published_or_released: 2025-08-28 (WebSearch result date)
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "WebFetch 본문 발췌. SimulateKV 워크로드 상세 포함."
---

# 원문 발췌 / 본문

**핵심 메시지:** GPU-aware routing 없이는 30일 시뮬레이션이 완료되지 않는다. vLLM scheduler가 300+ concurrent prefill requests per second를 받아야 하는 SimulateKV 워크로드에서, prefix-cache aware routing이 throughput을 보존하는 유일한 수단.

**구성:**
- SimulateKV 워크로드 (워크로드 정의 추가 발췌 필요 — WebFetch이 일부만 반환)
- vLLM scheduler 300+ concurrent prefill/s 부하
- Standard load balancer의 cache locality 파괴가 throughput을 떨어뜨리는 메커니즘

**주요 메트릭:**
- Cache hit rate (prefix token reuse)
- Longest Common Prefix (LCP) overlap between incoming prompts and per-instance cached prefixes
- Composite scoring — prefix match + load balancing 결합

> 메모: 본 WebFetch 발췌는 시뮬레이션 day 1 vs. day 30 비교, exact throughput numbers 등 핵심 수치를 발췌하지 못함 — 추가 fetch 필요. Step 2/3 블로그 (llm-d.ai/blog/kv-cache-routing-step2, step3) 도 동일 시리즈.

**연관 자료 (별도 출처):**
- The New Stack (2025-10-05): "Building the Distributed Inference Stack: From Theory to Kubernetes Operators" — "We developed an Envoy filter for KV cache-aware routing. This filter sits at the routing layer..."
- Kubernetes.io 블로그 (2025-06-13): "Kubernetes-native distributed LLM inference at scale"

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(5) 다중 메트릭+노출** 와 **(6) 블랙박스 관측 프로토콜** 에 매핑. llm-d 라우팅 시리즈는 "GPU-aware routing 없이는 시뮬레이션 자체가 끝나지 않는다"는 운영 정량 사례를 제공 — 우리 atlas의 '운영 정량 사례' 행을 채운다. **(4) counterfactual** 측면에서도 "routing on vs. off"가 워크플로우 throughput에 미치는 영향을 비교한 시뮬레이션 결과라는 점에서 counterfactual의 한 형태다.

# 추후 검증 필요

- SimulateKV 워크로드의 정의와 단위 (request/s, prefix overlap 분포)
- "30-day simulator"의 정확한 측정 단위 (token throughput vs. wall-clock)
- Step 2/3 블로그 본문 (현재 미발췌)
- Envoy filter 구현 코드의 github 경로