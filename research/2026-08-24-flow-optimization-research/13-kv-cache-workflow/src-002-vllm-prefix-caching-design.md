---
id: src-002
fetched_at: 2026-08-24T11:10:00Z
url: https://docs.vllm.ai/en/stable/design/prefix_caching/
canonical_url: https://docs.vllm.ai/en/stable/design/prefix_caching/
source_type: documentation
title: "Automatic Prefix Caching — vLLM"
authors: []
organization: vLLM Project
published_or_released: "stable docs accessed 2026-08-24"
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch full read of vLLM stable docs /design/prefix_caching/."
---

# 원문 발췌 / 본문

**Block hash scheme:** 각 블록은 다음 세 가지로 해시된다.
1. **Parent hash value** — 부모 블록 해시의 해시
2. **Block tokens** — 블록 내 토큰 튜플 (충돌 위험 감소 목적)
3. **Extra hashes** — LoRA ID, 멀티모달 입력 해시, cache salt 등

제약: 전체 블록(full block)만 캐시에 저장된다. v0.11부터 기본 해시는 `sha256`.

**Hashing 알고리즘 (CLI `--prefix-caching-hash-algo`):**
| 알고리즘 | 직렬화 | 비고 |
|---|---|---|
| `sha256` (기본) | Python `pickle` | "Hashes may not be reproducible across different Python or vLLM versions" |
| `sha256_cbor` | `cbor2` | "Recommended for deterministic caching across environments" |
| `xxhash` | Pickle + xxHash 128-bit | 더 빠르나 비암호학적 |
| `xxhash_cbor` | CBOR + xxHash | 재현 가능 |

문서 경고: "Use of a hashing algorithm that is not considered cryptographically secure theoretically increases the risk of hash collisions, which can cause undefined behavior or even leak private information."

**Match 계산:** Scheduler는 `kv_cache_manager.get_computed_blocks()`로 prompt 토큰을 해시해 캐시 블록을 조회, 이후 `allocate_slots()`로 새 블록을 할당. 블록 사이즈 4, 14 prompt 토큰 중 첫 10개 공유 시 — "only the first 2 blocks (8 tokens) hit the cache, because the 3rd block only matches 2 of 4 tokens."

**Cache salt (멀티테넌트 격리):** 
> "By including a `cache_salt` in the request, this value is injected into the hash of the first block, ensuring that only requests with the same salt can reuse cached KV blocks. This prevents timing-based attacks where an adversary could infer cached content by observing latency differences."

**Eviction (LRU):**
1. "Pop the block from the head of the free queue. This is the LRU block to be evicted."
2. "Remove the block ID from the cache block."
3. "Remove the block hash."

블록 해제 시 free queue 꼬리에 역순으로 추가: "the last block of a request must hash more tokens and is less likely to be reused by other requests. As a result, it should be evicted first."

**중복 블록:** vLLM v1에서 block table은 append-only이므로 동일 출력 블록이 두 번 캐시될 수 있다 (해제 시 정리됨).

> 메모: 본 페이지에는 hit rate 계산 공식 자체나 Prometheus 메트릭 노출 형식은 명시되어 있지 않음. 메트릭 계산은 `num_prefix_cache_hit_tokens / (num_prefix_cache_hit_tokens + num_prefix_cache_miss_tokens)` (Spheron 글의 보조 출처 인용) 형태이며, GitHub 이슈 #31920에서 multi-round 대화에서 hit rate가 0에 고정되는 버그가 보고됨.

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(6) 블랙박스 관측 프로토콜** 과 가장 강하게 매핑. cache salt + LRU + 블록 해시는 vLLM이 노출하는 "관측 가능한 캐시 동작의 기본 단위"이며, 우리 atlas가 기록할 캐시 동작 스키마의 출발점이다. 또한 **(5) 다중 메트릭+노출** 측면에서 vLLM이 노출하는 hit/miss 카운터의 한계를 정의하는 문서다 (tenant_id 결합, miss 지점 식별 미노출).

# 추후 검증 필요

- Hit rate 공식이 vLLM 코드 어느 함수에 정의되어 있는지 (이슈 #31920에서 다중 라운드 hit rate 0 사례)
- Prometheus metrics로 노출되는 정확한 메트릭 이름 (`num_prefix_cache_hit_tokens` 등)
- LoRA-ID 충돌 시 동작 (이슈 #3264)