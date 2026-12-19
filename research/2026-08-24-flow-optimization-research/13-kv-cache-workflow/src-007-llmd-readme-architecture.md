---
id: src-007
fetched_at: 2026-08-24T11:35:00Z
url: https://github.com/llm-d/llm-d
canonical_url: https://github.com/llm-d/llm-d
source_type: oss-code
title: "llm-d: Kubernetes-native distributed inference"
authors: []
organization: llm-d project (Red Hat + Google + IBM + NVIDIA + Intel 등)
published_or_released: "GitHub README, accessed 2026-08-24"
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch으로 GitHub README 발췌. Envoy filter / scheduler / Prometheus 메트릭 명세는 README에 명시되지 않음 — llm-d.ai/docs/architecture 별도 필요."
---

# 원문 발췌 / 본문

**스택 정의 (README 인용):** "a high-performance distributed inference serving stack optimized for production deployments on Kubernetes."

**다섯 가지 핵심 테마:**
1. **Intelligent Routing** — "prefix-cache and load-aware balancing, including experimental predicted latency-based scheduling"
2. **Advanced KV-Cache Management** — "tiered offloading to CPU or disk and precise global indexing of the KV cache state"
3. **Serving Large Models** — "prefill/decode disaggregation and wide expert-parallelism over fast accelerator interconnects"
4. **Operational Excellence** — "intelligent flow control for multi-tenant serving and proactive, SLO-aware autoscaling"
5. **Batch Processing** — "OpenAI-compatible Batch APIs and asynchronous processing"

**vLLM 관계:**
> "Model servers like vLLM and SGLang handle efficiently running large language models on accelerators. llm-d provides state-of-the-art orchestration and optimizations above model servers."

**성능 수치 (README 인용):**
- "3x higher output throughput" and "2x faster TTFT" (Llama 3.1 70B on 4× AMD MI300X)
- "40% reduction in TTFT and ITL" with predicted-latency scheduling (NVIDIA GPUs)
- "Up to 70% higher tokens/sec" with prefill/decode disaggregation (GPT-OSS on B200)
- "50k tokens/sec cluster throughput with Wide Expert-Parallelism — 16×16 NVIDIA B200"
- "13.9x throughput improvement with hierarchical KV offloading at 250 concurrent users"

> 메모: README에 Envoy filter / scheduler / Prometheus 메트릭의 정확한 인터페이스는 명시되지 않음. llm-d.ai/docs/architecture 외부 문서 참조.

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(1) atlas** 와 **(5) 다중 메트릭+노출** 에 직접 매핑. llm-d는 "prefix-cache + load-aware + predicted-latency + prefill/decode 분리 + tiered offloading" 5가지 메커니즘을 단일 스택에 결합한 유일한 OSS이며, 우리 atlas의 '분산 캐시 워크플로우' 행을 구성하는 표준 베이스라인이다. **(3) 포함/제외** 측면에서도 `kvcache.Index`가 무엇을 노출하고 무엇을 노출하지 않는지 경계를 그릴 수 있다.

# 추후 검증 필요

- llm-d.ai/docs/architecture의 Envoy filter 구현 세부
- Prometheus 메트릭 카탈로그 (현재 README는 노출 안 함)
- 50k tokens/sec 16×16 B200 구성의 benchmark methodology