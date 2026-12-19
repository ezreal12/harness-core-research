---
id: src-008
fetched_at: 2026-08-24T11:40:00Z
url: https://www.spheron.network/blog/context-engineering-production-ai-agents-kv-cache-long-context/
canonical_url: https://www.spheron.network/blog/context-engineering-production-ai-agents-kv-cache-long-context/
source_type: blog
title: "Context Engineering for Production AI Agents: KV Cache, Prefix Caching"
authors: []
organization: Spheron Network
published_or_released: "access 2026-08-24"
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "WebFetch 본문 발췌. 운영 가이드성 블로그 — 1차 출처 인용을 cross-check 필요."
---

# 원문 발췌 / 본문

**70%+ hit rate 타겟:**
> "a well-configured agent workload should hit 70%+ after the cache warms across the first few requests."

워크로드 유형별:
- 60%+ prefix overlap 워크로드: 75–95% hit rate
- 매 호출 unique request (creative generation, personalized recommendations): 거의 0 효과

**비용 수학:**
> at 90% hit rate with 92% prefill fraction, cost savings equal 0.90 × 0.92 = 82.8%.

프레이밍: "the difference between a $20,000/month GPU bill and a $2,000/month bill for the same workload."

**vLLM 설정:**
```bash
python -m vllm.entrypoints.openai.api_server \
  --model meta-llama/Llama-3.1-70B-Instruct \
  --enable-prefix-caching \
  --kv-cache-dtype fp8 \
  --gpu-memory-utilization 0.92
```

**SGLang (RadixAttention 기본 활성):**
```bash
python -m sglang.launch_server \
  --model-path meta-llama/Llama-3.1-70B-Instruct \
  --quantization fp8 \
  --enable-metrics
```

**핵심 운영 원칙:**
1. System prompt 글자 단위 고정 — 공백 1개 차이도 무효화
2. Tool 정의 순서 요청 간 동일하게
3. 대화 history는 새 user turn 앞에 stable prefix로 전달
4. 검색된 문서는 system prompt와 일관된 위치에
5. H100/H200에서 `--kv-cache-dtype fp8`로 KV cache 양자화

**모니터링:**
- SGLang: Prometheus `/metrics`의 `sglang_cache_hit_rate` 스크레이프
- vLLM: `num_prefix_cache_hit_tokens / (num_prefix_cache_hit_tokens + num_prefix_cache_miss_tokens)`

**워크플로우 패턴:**
- **Sleep-Time Pre-Computation** — 유휴 GPU 사이클에 KV cache pre-warm (예: 50K-token codebase 컨텍스트를 세션 시작 시).
- **KV Offload to NVMe** — LMCache로 cold KV 블록을 local NVMe (~7 GB/s)에 계층화: "Recomputing a 128K prefix on H100 takes about 11 seconds."
- **Dynamic Tool Schema Injection** — 매 턴 5K-50K tool 정의를 모두 보내지 말고, 요청별 관련 스키마만 주입.
- **History Compression** — 10–15 turn 이후를 8B 모델로 structured memory 객체로 압축, 10–50x 크기 감소.
- **Semantic Caching** — 동일 query 반복을 inference server 전에 application-layer에서 가로챔.
- **Retrieval Filtering** — reranker score cutoff 0.75–0.85로 검색 텍스트의 30–50% 제거.

**코어 진단:**
> Prompt engineering "optimizes quality," while context engineering "optimizes cost and latency."

에이전트가 100:1+ input-to-output 비율에서 prefill compute는 요청당 GPU 시간의 85–95%를 차지 — KV cache hit rate가 1차 비용 레버.

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(5) 다중 메트릭+노출** 와 **(2) lineage** 에 직접 매핑. Spheron 글은 "60% prefix overlap → 75–95% hit" 같은 매핑을 명시한 거의 유일한 2차 자료이며, 우리 atlas의 '워크플로우 패턴별 cache hit rate 표'의 출발 데이터다. **(3) 포함/제외** 측면에서는 "volatile fields at the tail" 같은 운영 규칙이 어떤 제외 패턴을 의도하는지 정의한다.

# 추후 검증 필요

- 60% prefix overlap → 75–95% hit 매핑의 1차 출처 (원본 benchmark나 paper)
- Sleep-Time Pre-Computation의 검증 사례
- `sglang_cache_hit_rate` 메트릭이 도입된 정확한 SGLang 버전