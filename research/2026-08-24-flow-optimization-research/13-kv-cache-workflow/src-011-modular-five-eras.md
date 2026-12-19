---
id: src-011
fetched_at: 2026-08-24T11:55:00Z
url: https://www.modular.com/blog/the-five-eras-of-kvcache
canonical_url: https://www.modular.com/blog/the-five-eras-of-kvcache
source_type: blog
title: "The Five Eras of KVCache"
authors: []
organization: Modular
published_or_released: "access 2026-08-24"
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "WebFetch 본문 발췌. Modular 사견 + 생태계 분류."
---

# 원문 발췌 / 본문

**Era 0: Pre-GenAI (<2017)** — Stateless, feed-forward 아키텍처(ResNet, YOLO, VGG, InCenter) 위주. KVCache 개념 부재 (ONNX, TensorRT 미지원).

**Era 1: Continuous KV Cache (2017)** — Original transformer가 KVCache 필요성 도입. 초기 엔진은 `max_seq_len` 토큰의 contiguous KV 텐서를 사전할당 — `2 × num_layers × num_heads × head_dim × max_seq_len` per request. HuggingFace Transformers가 사용.

**Era 2: PagedAttention (2023)** — vLLM의 OS paging 차용, 고정 크기 동적 할당 페이지. 수백~수천 동시 요청, 효율적 Prefix Caching 가능. 사실상 표준 — TensorRT-LLM과 SGLang 채택.

**Era 3: Heterogenous KV Caches (2024)** — "KV Cache"라는 용어의 확장:
- Speculative decoding (draft/target 모델 분리 캐시)
- Vision encoders in VLMs (QwenVL, InternVL)
- Quantized KV Cache (FP8 + per-tensor/row/block scaling)
- Sliding Window Attention
- Mamba/State Space Models
- Composite Models (LLM + audio decoder)
- Hybrid Models (Gemma2/3, Jamba, Bamba, Llama4)

**Era 4: Distributed KV Cache (2025+)** — 데이터센터 전체에 걸친 KV cache:
- Disaggregated Inference (Prefill/Decode 분리 인스턴스)
- KV Cache-aware Load Balancing
- Hierarchical KVCache (cold page를 CPU RAM/SSD로 spill)

**Era 5: Unified Hybrid KV Caches (2025+)** — 이질적 KV 타입이 공통 메모리 풀을 공유:
- vLLM/Jenga — LCM sizing을 사용하는 Huge Pages로 공존 KV 형태 지원 + unified Prefix Caching
- SGLang — CUDA Virtual Memory API로 디바이스 메모리를 동적 재매핑 → "virtually contiguous but physically scattered KV pages"

**MAX 접근:**
Modular는 MAX를 "ground-up approach to KV cache management"로 빌드, Mojo와 결합해 "performance and flexibility" — "handle today's models while adapting to tomorrow's innovations."

> 메모: 본 글은 MAX 자체 내부 설계 세부보다는 생태계 분류에 초점. MAX의 내부 캐시 알고리즘은 별도 출처 필요.

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(1) atlas** 에 직접 매핑. Modular 글은 "KV Cache 자체의 5세대 분류"를 제공해 우리 atlas의 시간축 행을 정의한다 — Era 2 (PagedAttention)에서 Era 4 (분산)로의 전환이 우리가 조사하는 에이전트 워크플로우 시대와 정확히 겹친다. 또한 **(3) 포함/제외** 측면에서 "어떤 KV 형태가 같은 풀에서 살아남고 어떤 형태가 evicted되는지"의 진화 경로를 보여준다.

# 추후 검증 필요

- Modular MAX 자체의 캐시 알고리즘 (별도 기술 문서)
- "Era 5: Unified Hybrid" 사례의 실 벤치마크
- vLLM/Jenga vs. SGLang CUDA VMM의 정확성 비교