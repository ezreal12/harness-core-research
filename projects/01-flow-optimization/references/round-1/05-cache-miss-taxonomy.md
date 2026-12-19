# Cross-Provider Cache Miss Reason Taxonomy

- 작성일: 2026-08-26 (Asia/Seoul)
- Round: 1 / deliverable 5 (cache break 분석 — option C prep)
- 직전: `LANDSCAPE_AND_SOURCES.md` §3.3 (cache break 원인 분석), `OPEN_RESEARCH_OPTIONS.md` option C
- 차기: round-1/06-segment-hash-diff.md (cache break 시각화 PoC 후보), round-3 cache break 분석 PoC

---

## §1 Goal

`FlowProbe` manifest v1은 모든 LLM 호출에 대해 `cache.miss_reason` 필드를 공통 schema로 적는다. 그런데 provider마다 miss reason vocabulary가 다르다. Anthropic은 `*_changed` 4종 + `previous_message_not_found` + `unavailable`, OpenAI는 token-level cache read/write count만 노출, Gemini는 `usage.total_cached_tokens`만 노출, Bedrock은 read/write 토큰 카운트만 노출, vLLM은 hash lookup 성공/실패만 노출, LMCache는 L1/L2/serialization 단위로 가장 풍부한 reason tag를 노출한다.

이 문서의 목표는 **provider별 reason vocabulary를 5~10개의 공통 enum으로 통합**하고, 각 row마다 (a) provider-specific 필드명/키워드와 (b) 출처 URL을 명시해 manifest v1이 그대로 인용할 수 있게 하는 것이다. "추측"은 금지 — provider가 노출하지 않는 항목은 `unknown` 또는 `not-exposed`로 표기한다.

> 디자인 원칙: cross-provider manifest는 **provider의 진단력을 잃지 않으면서** 우리 manifest에서 공통 enum으로 정규화해야 한다. 따라서 양쪽에 매핑 가능한 정보는 양쪽 모두 보존한다.

---

## §2 Per-provider cache miss reasons

각 provider는 고유한 vocabulary로 cache miss를 정의한다. 아래에 provider-specific reason을 모두 적는다. "공식 출처가 분명히 정의한 항목"과 "문서가 암묵적으로 정의하는 항목"을 구분한다.

### §2.1 Anthropic (cache-diagnostics, beta)

공식 출처: [Cache diagnostics](https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics) (beta header `cache-diagnosis-2026-04-07`, Claude API only), 보완: [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching).

Anthropic cache diagnostics는 응답의 `diagnostics.cache_miss_reason.type` 디스크리미네이티드 유니언으로 첫 번째 분기점(earliest divergence)을 노출한다. 6개 type이 있다.

| `cache_miss_reason.type` | 정의 | 출처 |
|---|---|---|
| `model_changed` | 직전 요청과 `model` 파라미터가 다름 (router/A·B/fallback 포함). 캐시가 model별로 분리되어 있어 hash 불일치. | cache-diagnostics "Cache miss reason types" |
| `system_changed` | `system` 파라미터가 다름. 보통 timestamp·request id 등 per-request 값이 system prompt에 보간됨. | cache-diagnostics "Cache miss reason types" |
| `tools_changed` | `tools` 배열이 다름 (추가·삭제·재정렬·input_schema 비결정적 직렬화). JSON key order 정렬 필요. | cache-diagnostics "Cache miss reason types" |
| `messages_changed` | model·system·tools는 같지만 `messages` 안의 더 이른 entry가 변경·재정렬·삭제됨 (보통 history truncation/edit, 또는 assistant turn·tool_result 비결정적 재직렬화). | cache-diagnostics "Cache miss reason types" |
| `previous_message_not_found` | 직전 요청의 fingerprint가 저장되어 있지 않음 (다른 workspace, beta header 미포함, retention 만료 등). 비교 자체가 불가능한 상태. | cache-diagnostics "Cache miss reason types" |
| `unavailable` | 진단 자체를 만들 수 없음 — model·system·tools가 같지만 다른 prompt-affecting 파라미터(`tool_choice`, `thinking`, `context_management`, `output_config`, `output_format`, 활성 `anthropic-beta` 헤더)가 다르거나, 매우 긴 대화에 비교 horizon을 넘은 경우. | cache-diagnostics "Cache miss reason types" |

`cache_miss_reason`은 earliest divergence만 보고하므로 첫 분기만 고치면 후속 분기는 자동으로 가려진다. 4개 `*_changed` 타입은 `cache_missed_input_tokens` 정수를 함께 가진다 — 분기점 이후의 토큰 수 추정치. 토큰화 전 byte length 기반이라 과금 수치와는 다를 수 있다.

추가로 prompt caching 페이지가 정의하는 invalidation matrix는 6개 핵심 prefix 변동 카테고리를 별도로 노출한다 (이들은 cache miss가 아니라 "어떤 캐시 layer가 invalid되는가"의 세분류).

| Cache invalidation category | 정의 | 출처 |
|---|---|---|
| Tools cache invalid | tool 정의 변경 → 전체 캐시 invalid | prompt-caching "What invalidates the cache" table |
| System cache invalid | web_search/citations/speed toggle/thinking/effort 변경 → system + messages invalid | prompt-caching "What invalidates the cache" table |
| Messages cache invalid | tool_choice / images / non-tool-result user content → messages만 invalid | prompt-caching "What invalidates the cache" table |
| Lookback window miss | breakpoint에서 20블록 lookback 안에 prior write 없음 → write 없음 | prompt-caching "Common mistake" |
| Min-length miss | 캐시 가능 최소 토큰 수 미달 (예: Sonnet 4.5 1,024 tokens, Opus 4.6 4,096 tokens) → 캐시 자체가 안 만들어짐 | prompt-caching "Cache limitations" |
| TTL expiry | 5분(또는 1시간) TTL 내 재사용이 없으면 cache entry 만료 → 다음 요청은 write부터 | prompt-caching "How prompt caching works" |

`input_tokens` (= 0)는 분기점 이후 uncached 토큰만 의미하므로 `total_input = cache_read + cache_creation + input`이다. 이는 manifest가 절대 잊지 말아야 할 공식이다 (manifest v1 §3.2에서 강제).

### §2.2 OpenAI (Responses API)

공식 출처: [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), [Compaction](https://developers.openai.com/api/docs/guides/compaction) (compressed context, 별도).

OpenAI는 `cache_miss_reason` 디스크리미네이티드 유니언을 노출하지 **않는다**. 대신 응답의 `usage.input_tokens_details.cached_tokens` (cache hit token count)와 `usage.input_tokens_details.cache_write_tokens` (cache write count)만 노출하고, miss reason은 *암묵적으로* 다음 표의 "다음 무엇이 달라졌는가"에서 추론해야 한다.

| Settings that affect cached prefix | Effect | 출처 |
|---|---|---|
| `model` 변경 | 캐시 prefix hash가 model별로 분리 → miss | prompt-caching "Which settings affect the cached prefix?" |
| `tools` 변경 (이름·description·schema·order) | miss | prompt-caching "Which settings affect the cached prefix?" |
| `parallel_tool_calls` 변경 | miss (multi-tool instruction 변화) | prompt-caching "Which settings affect the cached prefix?" |
| `text.format` (Structured Outputs) 변경 | output schema 추가 → miss | prompt-caching "Which settings affect the cached prefix?" |
| `reasoning.effort` 변경 | miss (model-side instruction 변화) | prompt-caching "Which settings affect the cached prefix?" |
| `text.verbosity` 변경 | miss | prompt-caching "Which settings affect the cached prefix?" |
| `context_management` (compaction) 발동 | encrypted opaque item이 직전 context를 대체 → 직전 turn부터 prefix mismatch | prompt-caching "Compaction can reduce cache reuse" |
| Min-length miss (1,024 tokens for GPT-5.6+, 2,048 for older) | 캐시 자체가 만들어지지 않음 | prompt-caching "Minimum cacheable token length" |
| `prompt_cache_key` 라우팅 overflow | 요청이 capacity overflow machine에 도달 → 다른 machine에 캐시 없으면 miss | prompt-caching "Cache location" + "Prompt cache keys" |
| 5~10분 in-memory 만료 / `in_memory` retention 초과 | TTL 만료 → 다음 요청 write부터 | prompt-caching "Cache lifetime" |

따라서 OpenAI의 miss reason은 다음 5개 *암묵적 카테고리*로 분류한다 (공식 taxonomy가 아니라 우리 manifest가 추론해야 할 카테고리).

| Implicit miss_reason | 정의 | 출처 |
|---|---|---|
| `model_changed` | model param 변경 | prompt-caching "Which settings affect the cached prefix?" |
| `tools_or_settings_changed` | tools / parallel_tool_calls / text.format / reasoning.effort / text.verbosity 중 하나 변경 | prompt-caching "Which settings affect the cached prefix?" |
| `prefix_content_changed` | messages 안의 이전 entry가 수정·삭제·재정렬됨 (또는 compaction으로 opaque item 교체) | prompt-caching "Compaction can reduce cache reuse" + gotchas |
| `below_min_length` | 캐시 가능 최소 토큰 수 미달 | prompt-caching "Minimum cacheable token length" |
| `routing_overflow` | cache key 라우팅이 다른 machine에 떨어짐 | prompt-caching "Cache location" |
| `ttl_expired` | `in_memory` retention (5~10분) 또는 24h retention 초과 | prompt-caching "Cache lifetime" |

OpenAI는 compaction 결과를 **암호화 불투명 item으로 노출하기 → **"어떤 사실이 compact됐는지"는 외부에서 절대 알 수 없다. 이게 manifest의 가장 큰 공백이다 (see §6).

### §2.3 Gemini (Interactions API + generateContent API)

공식 출처: [Context caching](https://ai.google.dev/gemini-api/docs/caching) (Interactions API, 2026-08-13 업데이트) — Interactions API는 **implicit caching만** 지원하고 explicit cache object는 `generateContent` API에 남아있다.

Interactions API의 implicit caching은 **단 한 가지** 신호만 노출한다: `usage.total_cached_tokens`. 분기점·reason은 제공하지 않는다.

| Signal | 정의 | 출처 |
|---|---|---|
| `usage.total_cached_tokens` | 해당 요청에서 cache hit이었던 토큰 수. 0이면 hit 없음. | context caching — "Implicit caching" |
| Min-length miss | model별 minimum cacheable tokens (Gemini 3.x: 4,096 / 2.5: 2,048) — prefix가 이보다 짧으면 자동 cache 안 됨 | context caching — "Implicit caching" table |

Implicit cache miss reason은 공식 taxonomy로 노출되지 않는다 — manifest는 다음과 같이 추론한다.

| Inferred miss_reason | 정의 | 출처 |
|---|---|---|
| `below_min_length` | prefix가 minimum cacheable token count 미만 | context caching table |
| `prefix_not_stable` | "large and common contents at the beginning" 권고 미준수 — 이전 요청과 동일 prefix가 아닐 때 | context caching — "To increase the chance of an implicit cache hit" |
| `request_too_far_apart` | "send requests with similar prefix in a short amount of time" 권고 미준수 — TTL 또는 routing window 초과 | context caching — "To increase the chance of an implicit cache hit" |
| `unknown` | 위 3개 어느 것도 manifest가 입증할 수 없을 때 (Gemini는 추가 reason을 노출하지 않음) | n/a |

**`generateContent API`의 explicit cache object (caches.create / caches.get)** 는 별도 경로이며 더 자세한 응답이 가능하다. 그러나 본 조사 시점(2026-08-26) `ai.google.dev/gemini-api/docs/caching` 페이지는 Interactions API만 다루고 있고, 명시적 cache object의 miss reason taxonomy는 `ai.google.dev` docs에서 더 이상 노출되지 않는다. → manifest v1은 **Interactions API implicit path만 가정**하고 explicit cache object는 별도 field로 capture.

### §2.4 Bedrock (Anthropic·OpenAI·Nova cross-platform)

공식 출처: [Bedrock prompt caching](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html).

Bedrock은 cache miss reason을 디스크리미네이티드 유니언으로 노출하지 **않는다**. 응답에 `cacheReadInputTokens` / `cacheWriteInputTokens` / `inputTokens` 카운트만 포함된다 (Claude 모델은 `cache_details`로 TTL 노출). 따라서 miss reason은 *암묵적*이다.

| Bedrock-specific signal | 정의 | 출처 |
|---|---|---|
| `cacheReadInputTokens = 0` | hit 0 — 완전 miss | Bedrock prompt caching — "Converse API" response fields |
| `cacheWriteInputTokens > 0, cacheReadInputTokens = 0` | cold write, 새 캐시 layer가 생성됨 | Bedrock prompt caching — "Converse API" response fields |
| `cacheReadInputTokens > 0, cacheWriteInputTokens = 0` | 기존 캐시 layer full hit | Bedrock prompt caching — "Converse API" response fields |
| TTL 만료 (5분 또는 1시간) | 마지막 hit이 TTL window 밖에 있음 → cold write | Bedrock prompt caching — "How it works" |
| Minimum tokens 미달 (Claude Sonnet 5 1,024 / Opus 5 512 / Haiku 4.5 4,096 / GPT-5.6 1,024) | 캐시 자체 안 만들어짐 | Bedrock prompt caching — "Supported models" table |
| Cross-region inference overflow | routing이 다른 region으로 이동 → 다른 region 캐시 없으면 cold write (cache writes 증가 가능) | Bedrock prompt caching — "Prompt Caching with Cross-region Inference" |

Bedrock은 platform abstraction 위에서 동작하므로 Anthropic / OpenAI / Nova 각각의 miss reason을 **inherits**한다. manifest v1은 `provider_family` enum을 추가하여 어떤 cache model을 inheriting하는지 기록한다.

### §2.5 vLLM (Automatic prefix caching)

공식 출처: [vLLM Automatic Prefix Caching](https://docs.vllm.ai/en/latest/design/prefix_caching/) (latest dev preview; stable은 [stable](https://docs.vllm.ai/en/stable/design/prefix_caching/)).

vLLM은 cache miss reason을 디스크리미네이티드 유니언으로 노출하지 않는다. hash lookup 결과는 cache hit (block found) 또는 cache miss (block not found) 둘 뿐이며, 다음 카테고리가 구현/문서에 명시된다.

| vLLM miss category | 정의 | 출처 |
|---|---|---|
| `block_hash_not_found` | hash lookup에서 일치하는 block이 KV cache 블록 풀에 없음 — partial hit 가능 (예: 10/14 prompt tokens shared, 첫 2 block만 hit) | prefix caching — "Example Time 3" |
| `hash_collision` | default `sha256`이 아닌 `xxhash` 사용 시 발생 가능 — 비결정적 직렬화(pickle, Python 키 순서 등)와 결합되어 collision 가능, 문서가 "leak private information" 경고 | prefix caching — "Note 2" + CLI hash algo table |
| `cache_salt_mismatch` | request의 `cache_salt`가 다르면 같은 prefix여도 hash가 달라짐 → lookup 실패 (multi-tenant 격리 의도) | prefix caching — "Cache Isolation for Security" |
| `evicted_lru` | LRU free queue head에 cached block이 있어 새 block 할당 시 evicted — prior hit이 있었지만 그 후 evict된 상태 | prefix caching — "Eviction (LRU)" |
| `min_block_incomplete` | vLLM은 full block만 cache (partial block은 cache 안 함) — 마지막 block이 partial이면 cache miss | prefix caching — "Note 1: We only cache full blocks" |
| `duplicated_block` | vLLM v1은 block table이 append-only이므로 동일 출력 block이 두 번 cache될 수 있음 — hit은 되지만 낭비 (request free 시 정리) | prefix caching — "Duplicated blocks" |
| `serialization_nondeterministic` | default `sha256` (Python `pickle`) — Python/vLLM 버전별로 hash 재현 불가, "deterministic across environments"가 필요하면 `sha256_cbor` 사용 | prefix caching — CLI hash algo table |

### §2.6 LMCache (KV cache management layer)

공식 출처: [LMCache docs](https://docs.lmcache.ai/), [LMCache observability/metrics](https://docs.lmcache.ai/mp/observability/metrics.html) (O Tel + Prometheus).

LMCache는 6개 provider 중 **가장 풍부한** miss reason vocabulary를 노출한다. tiered cache (L1 GPU → L2 disk/remote)와 pluggable storage backend, 그리고 OpenTelemetry metric에 reason tag까지 노출한다.

| LMCache miss / failure reason | 정의 | 출처 |
|---|---|---|
| `l1_read_failure_reason=not_found` | L1 lookup 실패 — chunk가 L1에 없음 | metrics — "Failure & Health Counters" `l1_read_failure` |
| `l1_read_failure_reason=write_locked` | L1 lookup 실패 — 동시 write가 chunk를 잠금 (race) | metrics — `l1_read_failure` |
| `l2_prefetch_failure_reason=l1_oom` | L2 lookup hit했으나 L1이 prefetch 받을 공간 없음 (OOM) | metrics — `l2_prefetch_failure` |
| `l2_prefetch_failure_reason=not_found` | L2 lookup positive였으나 adapter가 데이터 미반환 (concurrent delete 등) | metrics — `l2_prefetch_failure` |
| `l2_prefetch_failure_reason=serde_failure` (예정) | serialization/deserialization 실패 | metrics — `l2_prefetch_failure` (extension 예정) |
| `l1_allocation_failure_during=l1_store` | L1 메모리 OOM (사용자 store 시) | metrics — `l1_allocation_failure` |
| `l1_allocation_failure_during=l2_prefetch` | L1 메모리 OOM (prefetch 시) | metrics — `l1_allocation_failure` |
| `l2_eviction` | L2 store watermark 초과로 eviction policy 발동 | metrics — `l2_evicted_objects` |
| `l1_eviction` | L1 eviction policy 발동 (LRU 외 정책 가능) | metrics — `l1_evicted` |
| `cache_salt_mismatch` | request의 `cache_salt`가 다른 tenant salt → lookup 격리 | metrics — `cache_salt` resource attribute (모든 L1/L2 metric에 부착) |
| `l2_backend_unreachable` | Remote L2 (S3 / Redis / Mooncake 등) 연결 실패 — reason tag는 별도 노출되지 않음, `l2_store_completed` counter가 정체됨으로 추정 | metrics — `l2_store_completed` (attr: `l2_name`) |
| `cache_object_lookup_miss` (legacy in-process) | cache object 단위 lookup miss (예: cache_gen layer) | docs — "Secondary KV Storage" + L2 metrics |

LMCache는 reason tag 외에도 workload-level histogram 4종(`real_reuse_gap`, `l1_chunk_reuse_gap`, `l1_chunk_lifetime`, `l1_chunk_idle_before_evict`)을 노출해서 *왜* cache가 reuse되지 않았는지 workload 특성 분석이 가능하다. 이건 다른 provider에는 없는 차별점이다.

---

## §3 Cross-provider unified taxonomy

provider-specific reason을 5~10개의 공통 enum으로 통합한다. 각 row는 (a) provider가 노출하는 필드/키워드와 (b) 출처 URL을 갖는다.

| common_reason | anthropic | openai | gemini | bedrock | vllm | lmcache |
|---|---|---|---|---|---|---|
| `model_changed` | `cache_miss_reason.type=model_changed` | `model` param 변경 (inferred from `Which settings affect the cached prefix?`) | `not-exposed` (model 변경은 implicit cache hit 자체를 무효화하나 reason 미노출) | inherits anthropic/openai depending on model family | `not-exposed` (vLLM은 model 변경을 별도 추적 안 함; client가 감지) | `not-exposed` (LMCache는 model_name tag는 있으나 reason tag는 없음) |
| `system_or_developer_changed` | `cache_miss_reason.type=system_changed` | `tools`/`parallel_tool_calls`/`text.format`/`reasoning.effort`/`text.verbosity` 변경 | `not-exposed` | inherits anthropic (Claude) | `not-exposed` | `not-exposed` |
| `tools_changed` | `cache_miss_reason.type=tools_changed` | `tools` 변경 | `not-exposed` | inherits anthropic (Claude) | `cache_salt_mismatch` (tool spec change는 hash 재계산, salt 같으면 부분 hit 가능) | `not-exposed` (cache lookup은 hash 기반이므로 tool change는 hash mismatch로 흡수) |
| `messages_or_prefix_changed` | `cache_miss_reason.type=messages_changed` | messages 안 이전 entry 수정·삭제·재정렬 (gotchas) | `prefix_not_stable` (inferred — "large and common contents at the beginning" 권고 미준수) | inherits | `block_hash_not_found` (이전 block의 hash가 KV 풀에 없음) | `l1_read_failure_reason=not_found` |
| `below_min_length` | 1024/2048/4096/512 tokens (model별) — "if both `cache_creation_input_tokens` and `cache_read_input_tokens` are 0" | 1024 (GPT-5.6+)/2048 (earlier) tokens — `cached_tokens=0` and prompt shorter than threshold | model별 min token limit — Gemini 2.5: 2048 / 3.x: 4096 | inherits (Claude 512/1024/4096, GPT-5.6 1024, Nova automatic) | `not-exposed` (vLLM은 min length 자체 미정의) | `not-exposed` |
| `ttl_expired` | 5min / 1h — `cache_creation_input_tokens>0` without prior `cache_read_input_tokens` | `in_memory` (5~10분) 또는 `24h` retention 초과 | "send requests with similar prefix in a short amount of time" 미준수 (inferred) | 5min / 1h TTL 만료 | LRU eviction (`evicted_lru`) | `l1_eviction` / `l2_eviction` (counter: `lmcache_mp.l1_evicted`, `lmcache_mp.l2_evicted_objects`) |
| `routing_or_location_miss` | `previous_message_not_found` (workspace 격리·beta header 미포함·retention 만료 — 사실상 routing miss) | `prompt_cache_key` overflow → 다른 machine | `not-exposed` (단일 endpoint지만 routing window 짧음) | cross-region inference overflow | worker가 hash 가지는 다른 노드 → LMCache가 흡수 (`cache_salt_mismatch` 또는 `not_found`) | `l2_backend_unreachable` (remote backend down) |
| `capacity_or_lock_failure` | `unavailable` (다른 prompt-affecting param) | `unavailable`은 없음; `context_management` 발동 자체가 miss | `not-exposed` | `not-exposed` | `cache_salt_mismatch`, `hash_collision`, `serialization_nondeterministic` (lookup은 했지만 결과를 못 쓰는 케이스) | `l1_read_failure_reason=write_locked`, `l2_prefetch_failure_reason=l1_oom`, `l1_allocation_failure_*` |
| `serialization_or_compression_failure` | `not-exposed` | `not-exposed` (compaction 자체가 opaque item으로 변환 — serialization failure가 miss로 안 잡힘) | `not-exposed` | `not-exposed` | `hash_collision`, `serialization_nondeterministic`, `duplicated_block` | `l2_prefetch_failure_reason=serde_failure` (예정), `l2_prefetch_failure_reason=not_found` |
| `unavailable_or_unknown` | `cache_miss_reason.type=unavailable` | 미분류 (any other reason) | 미분류 | 미분류 | 미분류 | 미분류 |

**정의:**

1. `model_changed` — model identifier 자체가 달라서 cache pool이 분리됨.
2. `system_or_developer_changed` — system prompt / developer message / 같은 위치에 박힌 설정이 달라짐.
3. `tools_changed` — tool schema 또는 ordering이 달라짐.
4. `messages_or_prefix_changed` — messages/prefix의 한 entry가 변경·삭제·재정렬됨.
5. `below_min_length` — 캐시 가능한 최소 토큰 수 미만이라 cache entry 자체가 안 만들어짐.
6. `ttl_expired` — TTL이 지났거나 LRU/capacity로 evict됨.
7. `routing_or_location_miss` — 캐시가 다른 machine/region/backend에 있어 lookup 실패.
8. `capacity_or_lock_failure` — cache는 있지만 동시에 잠겨있거나 메모리가 못 받음.
9. `serialization_or_compression_failure` — hash/serialization/serde/compression 단계에서 실패.
10. `unavailable_or_unknown` — provider가 reason을 노출하지 않거나 다른 카테고리에 못 넣는 경우.

각 row는 provider가 노출하는 **가장 가까운** 필드/키워드를 인용한다. `not-exposed`는 provider가 명시적으로 reason을 노출하지 않음을 의미한다.

---

## §4 Opaque vs observable policy differences

각 provider가 cache 결정을 *얼마나* 노출하는지. landscape의 §4.1 ("캐시 자체는 운영 기본기")이 정확히 가리키는 공백 — 캐시는 적중률·비용을 알려주지만 *왜* miss였는지는 한 provider만 정확히 알려준다.

| Provider | 노출 강도 | 핵심 신호 | 가려진 정보 |
|---|---|---|---|
| Anthropic | **높음** | `cache_miss_reason.type` 6종 + `cache_missed_input_tokens` (배타: Claude API only, ZDR qualified, beta) | 다른 platform (Bedrock/Google Cloud/Microsoft Foundry) 미지원. fingerprint는 org+workspace scope |
| OpenAI | 낮음 (token count only) | `usage.input_tokens_details.cached_tokens`, `usage.input_tokens_details.cache_write_tokens` | 분기점·reason·partial hit 위치 모두 미노출. compaction은 opaque encrypted item으로 변환되어 어떤 fact가 drop됐는지 절대 모름 |
| Gemini (Interactions API) | 매우 낮음 | `usage.total_cached_tokens` 1개 필드 | 분기점·reason 모두 미노출. explicit cache object는 `generateContent` API로 분리되어 있어 manifest가 두 경로를 분리 tracking해야 함 |
| Bedrock | 낮음 (token count only, platform abstraction) | `cacheReadInputTokens` / `cacheWriteInputTokens` / `cacheDetails` TTL | 분기점 미노출; 어떤 model family의 cache model인지만 inherits |
| vLLM | 중간 (hash hit/miss only) | `kv_cache_manager.get_computed_blocks()` 호출 결과 (in-process), Prometheus metric `num_prefix_cache_hit_tokens` / `num_prefix_cache_miss_tokens` | 분기점·reason·어느 block에서 miss가 났는지 미노출 (단, tenant_id 결합 / per-request trace는 자체 구현 필요) |
| LMCache | **매우 높음** | O Tel metric 25+종 + reason tag (`not_found`, `write_locked`, `l1_oom`, `serde_failure` 예정) + workload histogram (reuse gap / chunk lifetime) | remote backend down의 reason은 직접 노출 안 함 (counter 정체로 추정) |

**시사점.** manifest v1은 provider의 진단력을 가능한 한 보존해야 한다. 따라서:

- Anthropic: `cache.miss_reason` (common enum) + `cache.miss_reason_provider_native` (Anthropic `*_changed` 6종) 둘 다 보존.
- OpenAI: common enum + `cache.inferred_reason` (위 §2.2 표의 6종 inferred enum) — *inferred*임을 명시.
- Gemini: common enum이 거의 항상 `unavailable_or_unknown`이 되며, `cache.cached_tokens`만 신뢰.
- Bedrock: common enum + `cache.model_family` (claude/openai/nova) — 어떤 cache model을 따르는지 표시.
- vLLM / LMCache: 자체 메트릭을 export 가능한 Prometheus endpoint에서 직접 ingest.

> 결정: manifest v1은 `cache.miss_reason` (common enum)과 `cache.miss_reason_native` (provider-specific 원본 string/JSON) 둘 다 받는다. 둘이 충돌하면 native 우선, common은 best-effort.

---

## §5 Implications for manifest v1

`FlowProbe` manifest v1의 `cache` 필드는 아래 형태로 시작한다.

```
cache:
  segment_hashes        : string[]          # SHA256 hash of each segment
  breakpoint            : integer           # 마지막 breakpoint의 segment index
  ttl                   : "5m" | "1h" | "in_memory" | "24h" | "30m" | null
  ttl_provider_native   : string | null
  hit_kind              : "full_hit" | "partial_hit" | "cold_write" | "no_cache"
  cached_tokens         : int
  cache_creation_tokens : int
  input_tokens_post_breakpoint : int        # Anthropic 공식: cache_read+cache_creation+input = total
  miss_reason           : common_reason enum (아래)
  miss_reason_native    : string | null     # provider-specific 원본 (예: "system_changed")
  miss_reason_inferred  : bool              # true if derived from token counts only
  min_length_evaluated  : int               # provider의 minimum cacheable tokens
  min_length_satisfied  : bool
  provider_family       : "anthropic" | "openai" | "google" | "bedrock-claude" | "bedrock-openai" | "bedrock-nova" | "vllm" | "lmcache"
  storage_tier          : "gpu_l1" | "cpu" | "local_disk" | "remote" | "opaque" | null   # LMCache·vLLM 한정
  cache_salt            : string | null     # 멀티테넌트 격리 신호
```

**`cache.miss_reason` enum (10 값, 5~10 범위 안):**

```
unknown                  = 0   // reason을 식별 못 함 (manifest 기본값)
model_changed            = 1
system_or_developer_changed = 2
tools_changed            = 3
messages_or_prefix_changed = 4
below_min_length         = 5   // 캐시 가능 최소 토큰 미만
ttl_expired              = 6   // TTL 만료 / LRU evict
routing_or_location_miss = 7   // 다른 machine/region/backend
capacity_or_lock_failure = 8   // 메모리 OOM / write lock
serialization_or_compression_failure = 9
unavailable_or_unknown   = 10  // 명시 안 함, 분류 안 됨
```

**provider-specific field 보존:**

- `cache.miss_reason_native`는 provider가 노출하는 원본 reason 문자열/JSON을 그대로 보존. 예: `"system_changed"` (Anthropic), `"compaction_replaced"` (OpenAI), `{"reason":"not_found","tier":"l1"}` (LMCache).
- `cache.miss_reason_inferred: true`는 OpenAI·Bedrock처럼 reason을 노출 안 하는 provider에서 token count로 추론한 경우 표시. 항상 진단력과 함께 기록.

**provider-specific 추가:**

- vLLM·LMCache는 `storage_tier`로 hit이 일어난 storage layer를 표시 (`gpu_l1`, `cpu`, `local_disk`, `remote`). 다른 provider는 `opaque` 또는 `null`.
- `cache_salt`는 멀티테넌트 격리가 의도된 경우 (Anthropic ZDR·vLLM·LMCache·OpenAI `prompt_cache_key`) 보존.

---

## §6 Gaps the manifest cannot resolve

공통 taxonomy로도 메울 수 없는 4가지 본질적 공백.

1. **OpenAI compaction의 opaque 변환.** OpenAI compaction은 직전 context를 *암호화된 opaque item*으로 변환해 다음 요청에 그대로 다시 넣어야만 동작한다. 어떤 fact/instruction이 drop됐는지 manifest는 절대 알 수 없다. 토큰 수는 줄지만 provenance는 사라진다. [OpenAI compaction](https://developers.openai.com/api/docs/guides/compaction). → manifest는 `cache.miss_reason = compaction_replaced` (또는 `messages_or_prefix_changed` + `miss_reason_native="compaction"`)로 표시할 수 있지만, **어떤 정보가 사라졌는지는 별도 audit log 없이는 복구 불가**.

2. **Anthropic `unavailable`의 모호성.** Anthropic diagnostics의 `unavailable`은 "다른 prompt-affecting parameter가 다르거나" 또는 "비교 horizon을 넘음" 등 매우 heterogeneous한 사유를 한 값으로 뭉뚱그린다. manifest는 `unavailable_or_unknown`으로 떨어뜨릴 수밖에 없다. → 이건 round-3 PoC에서 "왜 unavailable인지"를 추가 fingerprint 비교로 좁히는 작업을 해야 한다.

4. **Bedrock cross-platform 추상화.** Bedrock은 platform abstraction 위에서 동작하므로 manifest는 "Claude prompt caching miss" vs "OpenAI prompt caching miss"를 `provider_family` enum으로만 구분할 수 있고, 실제 reason은 inherits. 즉 같은 prompt를 Bedrock-Claude vs Bedrock-OpenAI에서 보내면 miss reason이 다르게 잡힌다. manifest는 이 inherited 차이를 명시적으로 기록하지 않으면 cross-platform A·B가 무의미해진다.

3. **Gemini explicit cache object의 미노출.** 2026-08 시점 `ai.google.dev/gemini-api/docs/caching` 페이지는 Interactions API (implicit only) 만 다룬다. generateContent API의 cache object는 별도 문서에서만 다루며 본 조사에서 reason taxonomy를 확보하지 못했다. → manifest v1은 Interactions API implicit path만 가정하고, generateContent cache object는 `provider_family = google_explicit_cache`로 별도 표시 + reason은 `unknown`으로 떨어뜨린다.

---

## §7 Recommendations for Round 3 work

> 라운드 순서는 `OPEN_RESEARCH_OPTIONS.md` 권고: 라운드 1 (옵션 A: read-only adapter) → 라운드 2 (옵션 B: counterfactual replay) → 라운드 3 (옵션 C: cache break 분석).

라운드 3 cache break 분석 PoC는 다음 5개로 시작한다.

1. **cross-provider taxonomy table 자체가 본 deliverable의 산출물.** Round 3에서 직접 빌드할 필요 없이 §3을 manifest schema v1의 `cache.miss_reason` enum으로 그대로 인용한다.

2. **Anthropic cache-diagnostics (beta) 기반의 first-class 구현.** Claude API key가 있을 때 `diagnostics.previous_message_id`를 모든 turn에 부착하고, `cache_miss_reason.type` 6종을 manifest `miss_reason_native`에 그대로 저장. 다른 provider는 token count 기반으로 best-effort 추론. → PoC 1주.

3. **vLLM·LMCache OpenTelemetry ingest.** 자체 호스팅 환경에서 `lmcache_mp.*` Prometheus metric을 pull해서 `cache.miss_reason = ttl_expired` / `capacity_or_lock_failure` / `serialization_or_compression_failure`를 직접 분류. → PoC 1~2주.

4. **prefix diff 시각화.** `cache.segment_hashes` 두 배열 (직전 요청 vs 현재 요청)을 비교해 *어느 segment가 바뀌었는지* 시각화. Pi/Hermes adapter에서 byte-stable hash로 segment를 정의하기 때문에 §3의 `messages_or_prefix_changed` / `tools_changed` 등을 byte 단위로 식별할 수 있다. → PoC 2~3주 (옵션 B의 counterfactual replay와 결합).

5. **cross-provider 동일 prompt 비교.** 동일한 의미의 prompt를 OpenAI / Anthropic / Gemini / Bedrock에 동시에 보내고, 각 provider의 prefix hash가 어떻게 다른지 (그리고 miss reason이 어떻게 다르게 잡히는지) 측정. 이게 manifest의 `provider_family` enum과 `storage_tier` 필드를 검증하는 baseline. → PoC 1주 (단순 통합 테스트).

**중단 기준** (라운드 3): (a) 5개 provider 중 4개 이상에서 `cache.miss_reason`를 *native field*로 채울 수 없다면 round 3 PoC 자체를 축소하고 common enum만으로 cross-provider 비교에 그친다. (b) LMCache reason vocabulary가 다른 5개 provider보다 압도적으로 풍부한 점을 manifest에 그대로 반영하지 못하면 (예: storage_tier 필드가 vLLM/LMCache에서만 의미 있는 이유) round 3의 자체 호스팅 통합을 별도 milestone으로 미룬다.

---

## §8 출처 (이 deliverable이 인용한 1차 자료)

- [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — cache_control, invalidation matrix, minimum tokens per model
- [Anthropic cache diagnostics](https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics) — `cache_miss_reason.type` 6종 (`model_changed`, `system_changed`, `tools_changed`, `messages_changed`, `previous_message_not_found`, `unavailable`)
- [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) — `cached_tokens`, `cache_write_tokens`, settings that affect prefix, routing overflow
- [OpenAI compaction](https://developers.openai.com/api/docs/guides/compaction) — encrypted opaque item, ZDR 호환
- [Gemini context caching](https://ai.google.dev/gemini-api/docs/caching) — implicit caching, `usage.total_cached_tokens`, model별 minimum token
- [Bedrock prompt caching](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html) — Converse API response fields, cross-region inference, model별 minimum tokens
- [vLLM Automatic Prefix Caching](https://docs.vllm.ai/en/latest/design/prefix_caching/) — block hash scheme, hash algo table, `cache_salt`, LRU eviction
- [LMCache docs](https://docs.lmcache.ai/) — L1/L2 metrics, failure counters, workload histograms
- [LMCache observability/metrics](https://docs.lmcache.ai/mp/observability/metrics.html) — O Tel metric 카탈로그 (`l1_read_failure`, `l2_prefetch_failure`, eviction counters), reason tag (`not_found`, `write_locked`, `l1_oom`, 예정 `serde_failure`)

보조 자료 (한국어 explainer, manifest v1 산출 시 cross-check):

- [`../../research/2026-08-24-flow-optimization-research/02-provider-runtime-context/explainer-001-anthropic-advanced-tool-use.ko.md`](../../research/2026-08-24-flow-optimization-research/02-provider-runtime-context/explainer-001-anthropic-advanced-tool-use.ko.md) — tool search가 prefix cache 친화적이라는 점 확인
- [`../../research/2026-08-24-flow-optimization-research/02-provider-runtime-context/explainer-003-openai-responses-compaction.ko.md`](../../research/2026-08-24-flow-optimization-research/02-provider-runtime-context/explainer-003-openai-responses-compaction.ko.md) — OpenAI compaction opaque item
- [`../../research/2026-08-24-flow-optimization-research/13-kv-cache-workflow/explainer-002-vllm-prefix-caching-design.ko.md`](../../research/2026-08-24-flow-optimization-research/13-kv-cache-workflow/explainer-002-vllm-prefix-caching-design.ko.md) — vLLM hash scheme
- [`../../research/2026-08-24-flow-optimization-research/13-kv-cache-workflow/explainer-006-devto-multitenant-vllm.ko.md`](../../research/2026-08-24-flow-optimization-research/13-kv-cache-workflow/explainer-006-devto-multitenant-vllm.ko.md) — 멀티테넌트 운영자의 실측 사례 (per-tenant hit rate aggregation 부재)
- [`../../research/2026-08-24-flow-optimization-research/13-kv-cache-workflow/explainer-007-llmd-readme-architecture.ko.md`](../../research/2026-08-24-flow-optimization-research/13-kv-cache-workflow/explainer-007-llmd-readme-architecture.ko.md) — kvcache.Index의 노출 범위

---

## Final report

- **Top 3 most common cache miss reasons across all 6 providers.** (1) **`messages_or_prefix_changed`** — 모든 provider의 공통 분기점. Anthropic `messages_changed`, OpenAI gotchas의 compaction·history truncation, Gemini `prefix_not_stable` (inferred), Bedrock inherits, vLLM `block_hash_not_found`, LMCache `l1_read_failure_reason=not_found`. (2) **`ttl_expired`** — Anthropic 5m/1h, OpenAI `in_memory` 5~10분·`24h`, Gemini implicit, Bedrock 5m/1h, vLLM LRU eviction, LMCache L1/L2 eviction counter로 가장 정량적으로 포착 가능. (3) **`below_min_length`** — 모든 provider가 minimum cacheable tokens를 정의 (Anthropic 512~4096, OpenAI 1024/2048, Gemini 2048/4096, Bedrock 512~4096); prefix가 짧으면 cache 안 만들어지므로 hit 자체가 0이 된다.

- **가장 informative한 provider miss reason vocabulary.** **Anthropic cache-diagnostics** — 6개 `cache_miss_reason.type` + `cache_missed_input_tokens` (분기점 이후 토큰 수 추정치) + earliest-divergence-first 정책은 *어디서 miss가 났는지*를 1바이트 미만 변동까지 잡아낸다. 다른 5개 provider가 노출하지 않는 "어느 layer (tools / system / messages)에서 첫 분기가 발생했는지"를 직접 알려주는 유일한 vendor다. ZDR qualified + org/workspace 격리 + fingerprint retention 짧음 같은 안전장치도 합리적이다. 단점: Claude API only, Bedrock/Vertex/Microsoft Foundry 미지원.

- **가장 informative하지 않은 provider miss reason vocabulary.** **Gemini (Interactions API)** — implicit caching 단일 경로, 노출 신호는 `usage.total_cached_tokens` 1개 필드뿐. 분기점·reason·partial hit 위치 모두 미노출. "왜 cache가 안 먹혔는지"는 doc에서 "put large contents at the beginning" + "send requests in a short amount of time" 같은 *권고*로만 답하고, 실제 응답에는 reason이 없다. OpenAI·Bedrock보다도 적다 (둘은 최소한 `cached_tokens` + `cache_write_tokens` + 보충 메타데이터를 노출). Gemini의 진짜 cache object (`generateContent` API)는 본 조사 시점 `ai.google.dev` docs에서 더 이상 다루지 않아 manifest v1이 통합하기 어렵다.

- **Effort estimate for Round 3 prototype.** 총 **4~6주** (1 FTE 기준, Pi/Hermes adapter가 안정된다는 가정). 분해: (1) Anthropic cache-diagnostics first-class 통합 — `previous_message_id` threading + native reason 저장, 1주. (2) OpenAI·Bedrock token-count 기반 best-effort 추론 + Gemini `cached_tokens` capture, 1주. (3) vLLM/LMCache OpenTelemetry metric ingest (Prometheus pull) + reason tag 매핑, 1~2주. (4) prefix diff 시각화 (segment hash 비교) — 옵션 B의 counterfactual replay와 결합, 1~2주. (5) cross-provider 동일 prompt 통합 테스트 + 결과 문서화, 1주. 중단 기준: 5개 provider 중 4개 이상에서 native reason을 못 잡으면 round 3를 축소하고 common enum만으로 cross-provider 비교에 그친다.