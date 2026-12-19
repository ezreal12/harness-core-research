---
id: src-006
fetched_at: 2026-08-24T11:30:00Z
url: https://dev.to/marcuswwchen/prefix-caching-in-vllm-under-multi-tenant-agent-traffic-5e2j
canonical_url: https://dev.to/marcuswwchen/prefix-caching-in-vllm-under-multi-tenant-agent-traffic-5e2j
source_type: blog
title: "Prefix caching in vLLM under multi-tenant agent traffic"
authors: ["Marcus Chen (Marcuswwchen)"]
organization: ""
published_or_released: "본문 '2026-05' 추정"
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "WebFetch 본문 발췌. 실 서비스 운영자의 사례로 1차 OSS 관찰에 가깝다."
---

# 원문 발췌 / 본문

**Before/After 수치:**

| 테넌트 | Before | After |
|---|---|---|
| Tenant A (고정 prompt) | TTFT p50 480ms / p95 1.4s | `--enable-prefix-caching` 후 **hit rate 94%**, p50 110ms, p95 280ms |
| Tenant B (token 47에 휘발성 필드) | **hit rate 0.3%** | 휘발성 필드를 prompt 끝으로 이동 후 **87%**, p50 145ms |
| 사내 eval pipeline | 4% hit rate | "Prefix caching does nothing for workloads where every prompt is genuinely unique" |

**Cache invalidation issue:**
vLLM caches at block granularity (16 tokens default). One differing token invalidates everything after it. Tenant B의 session UUID가 위치 47에서 갈라지며 블록이 무효화됨.
> "A one-token change at position 0 kills the whole prefix. No fuzzy matching."

시맨틱 캐싱은 응답을 캐시하므로 다른 실패 모드.

**Multi-tenant interference:**
캐시는 노드별. 4 nodes × round-robin LB → "the same prompt hits a cold cache 75% of the time on first contact." prompt hash 기반 sticky routing은 고려했으나 reject: "the complexity wasn't worth a 200ms improvement."
> "how each team templated their system prompts" — not traffic volume — determined cache effectiveness.

**Config (vLLM 권장):**
```
--model Qwen/Qwen2.5-32B-Instruct
--enable-prefix-caching
--block-size 16
--gpu-memory-utilization 0.92
--max-num-seqs 256
--swap-space 16
--preemption-mode recompute
```
> "Recompute throws cache blocks away cleanly instead of evicting them to CPU and back."

**기타:**
- 메모리 트레이드오프: ~14% of HBM을 캐시 블록용으로 예약.
- 휘발성 필드 (timestamps, UUIDs, tool output hashes)는 prompt prefix가 아닌 끝에 배치.
- 관측 갭: 캐시 hit rate는 노드 단위 게이지 — `tenant_id` 자동 결합 안 됨. 저자는 "diff about 2,000 raw prompt bodies offline"로 위치 식별. wish-list: "the position of the first divergent token per tenant."
- 아키텍처 메모: 로컬 캐시는 같은 노드로 돌아오는 트래픽에만 도움 — 페일오버 경로에는 무력.

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(6) 블랙박스 관측 프로토콜** 와 **(3) 포함/제외 이유** 에 가장 직접 매핑. dev.to 글은 "프롬프트 1토큰 변경이 hit rate를 0.3% → 87%로 끌어내린/올린 사례"를 운영자가 직접 추적한 기록이며, 우리 atlas의 "왜 캐시에서 빠졌는가" 항목에 들어갈 표준 사례다. 또한 **(5) 다중 메트릭+노출** 측면에서 tenant_id 결합 부재는 우리 관측 프로토콜이 채워야 할 핵심 격차다.

# 추후 검증 필요

- "2026-05" 외 정확한 게시일
- Tenant 수 / QPS / 모델 상세
- vLLM `--preemption-mode recompute`의 default 버전