# 13 자원 하위 리스트

> 1차 카테고리 13 자원의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.
> 본 리스트는 2026-08-31 작성.

## 13.01 토큰 사용 최적화
- **Anthropic / OpenAI prompt caching**: 동일 prefix 반복 시 입력 토큰 비용을 최대 90%, TTFT를 최대 85% 절감. 캐시 쓰기 25% 할증, 읽기 1/10 가격의 정량 벤치마크 제공 [s1, s3]
- **LongLLMLingua (Microsoft, ACL 2024)**: 비학습 prompt compression으로 2×-6× 압축, NaturalQuestions 정확도 +21.4%, LooGLE 비용 94% 절감, end-to-end latency 1.4×-2.6× 가속 [s2]
- **Gist tokens (NeurIPS 2023)**: attention mask 수정으로 prompt를 gist 토큰으로 학습·압축, 최대 26× 압축, 40% FLOPs 절감, 4.2% wall-time speedup [s4]
- **Token-level / Instruction-level optimization**: 출력 토큰 길이 제한, max_tokens, response_format, structured outputs 강제로 토큰 사용 통제 [s3]
- **OpenAI의 minimum cacheable length cost trap 분석**: 1,024 토큰 미만 prefix는 캐시 비용 역전 가능, 10회 재사용 시 221 토큰부터 확장 시 이득 [s3]

### 인용
- [s1] Prompt caching with Claude — https://www.anthropic.com/news/prompt-caching
- [s2] LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression — https://arxiv.org/abs/2310.06839
- [s3] OpenAI Prompt Caching documentation — https://platform.openai.com/docs/guides/prompt-caching
- [s4] Learning to Compress Prompts with Gist Tokens — https://arxiv.org/abs/2304.08467

---

## 13.02 응답 지연 최소화
- **vLLM PagedAttention (SOSP 2023, UC Berkeley)**: KV cache 단편화를 OS paging 방식으로 해결, HuggingFace 대비 최대 24×, TGI 대비 최대 3.5× throughput. 메모리 낭비 60-80% → 4% 미만으로 감소 [s5]
- **Speculative decoding (ICML 2023 Oral, Google)**: 작은 모델이 후보 토큰을 생성, 큰 모델이 병렬 검증. T5-XXL에서 **2×-3× 가속**을 출력 분포 정확히 보존하면서 달성 [s6]
- **FlashAttention-3 (Tri Dao et al., 2024)**: Hopper GPU의 warp-specialization, TMA 비동기, FP8 quantization으로 H100 attention을 1.5×-2.0× 가속, FP8에서 약 1.2 PFLOPs/s, 75% 활용률 [s7]
- **EAGLE (Microsoft, 2024-2025)**: feature-level autoregression + 1-step advanced token으로 uncertainty 해결. LLaMA2-Chat 70B에서 latency speedup **2.7×-3.5×**, throughput 2×, 출력 분포 유지 [s8]

### 인용
- [s5] vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention — https://blog.vllm.ai/2023/06/20/vllm.html
- [s6] Fast Inference from Transformers via Speculative Decoding — https://arxiv.org/abs/2211.17192
- [s7] FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision — https://arxiv.org/abs/2407.08608
- [s8] EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty — https://arxiv.org/abs/2401.15077

---

## 13.03 캐시와 결과 재사용
- **GPTCache (Zilliz 오픈소스, LangChain/llama_index 통합)**: 임베딩 유사도 기반 semantic caching의 사실상 표준. 비용 10× 절감·속도 100× 향상 주장. SQLite/FAISS/Milvus/Redis/PostgreSQL 등 다양한 저장소 백엔드 지원 [s9]
- **vLLM Automatic Prefix Caching**: KV cache 블록 단위 해시(prefix hash + block tokens + LoRA/image/cache salt)로 동일 prefix 요청 자동 재사용. cache_salt로 멀티테넌트 격리. OpenAI/Anthropic endpoint가 이미 광범위 사용 [s10]
- **Redis LangCache / Semantic caching 가이드**: 768-1,536 차원 임베딩 + cosine similarity 0.85-0.95 threshold로 hit. 캐시 hit 시 2-4× (최적 50-100×) 빠른 응답. LLM 비용 50%+ 절감 사례 (Gemini 챗봇 15× 응답 가속 사례 포함) [s11]
- **Exact-match caching**: 동일/거의 동일한 프롬프트(시스템 프롬프트, few-shot 예시)에 대한 hash 기반 캐시. 토큰 절감에는 prompt caching이 가장 직접적 [s1, s3]

### 인용
- [s9] GPTCache: A Library for Creating Semantic Cache for LLM Queries — https://github.com/zilliztech/GPTCache
- [s10] vLLM Automatic Prefix Caching design doc — https://github.com/vllm-project/vllm/blob/main/docs/design/prefix_caching.md
- [s11] What is semantic caching? Guide to faster, smarter LLM apps — https://redis.io/blog/what-is-semantic-caching/

---

## 13.04 비용 대비 정확도 최적화
- **FrugalGPT (Stanford/Berkeley, 2023)**: prompt adaptation + LLM approximation + LLM cascade 세 전략 분류. GPT-4 성능 유지하며 **비용 98% 절감**, 동일 비용에서 GPT-4 대비 **정확도 +4%** [s12]
- **AutoMix (Google + IIT, NeurIPS 2024)**: few-shot self-verification + POMDP router로 자동 cascade. 5 모델·5 데이터셋에서 baseline 능가, **동일 성능 대비 50%+ 비용 절감** [s13]
- **RouteLLM (LMSYS / UC Berkeley, 2024-2025)**: human preference data + 데이터 증강으로 학습한 router. 응답 품질 손실 없이 **비용 2배 이상 절감**. strong/weak 모델 변경에도 router 성능 유지(transfer learning) [s14]
- **Model cascading & routing**: 난이도 추정 + 다단계 모델 파이프라인(FrugalGPT/AutoMix/RouteLLM 모두 이 범주). Cascade가 정확도와 비용 모두 우위인 사례가 2024-2026 표준 [s12, s13, s14]

### 인용
- [s12] FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance — https://arxiv.org/abs/2305.05176
- [s13] AutoMix: Automatically Mixing Language Models — https://arxiv.org/abs/2310.12963
- [s14] RouteLLM: Learning to Route LLMs with Preference Data — https://arxiv.org/abs/2406.18665

---

## 13.05 계산 자원의 동적 할당
- **Test-time compute scaling (Google DeepMind, 2024)**: compute-optimal strategy로 프롬프트별 FLOPs 적응적 할당. Best-of-N 대비 **4× 효율**, FLOPs-matched 평가에서 14× 더 큰 모델 outperform [s15]
- **Mixture-of-Depths (Google DeepMind, 2024)**: top-k routing으로 토큰별로 self-attention/MLP 참여 여부 동적 결정. 동일 FLOPS·동일 wall-clock에서 baseline 성능, **forward pass당 FLOPS 일부만 사용, sampling 50%+ 가속** [s16]
- **DeepSeekMoE (DeepSeek-AI, 2024)**: fine-grained expert segmentation + shared experts isolation. DeepSeekMoE 16B가 LLaMA2 7B와 동등 성능을 **컴퓨트 40%만으로** 달성. 145B는 DeepSeek 67B 성능을 28.5% 컴퓨트로 달성 [s17]
- **Speculative execution / test-time scaling**: 추론 시점에서 더 큰 모델이 더 작은 모델의 출력을 검증하는 speculative decoding 자체가 계산 자원의 동적 재할당 [s6, s8]

### 인용
- [s15] Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters — https://arxiv.org/abs/2408.03314
- [s16] Mixture-of-Depths: Dynamically allocating compute in transformer-based language models — https://arxiv.org/abs/2404.02258
- [s17] DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models — https://arxiv.org/abs/2401.06066

---

## 카테고리 전체 출처 인덱스
- [s1] Prompt caching with Claude — https://www.anthropic.com/news/prompt-caching
- [s2] LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression — https://arxiv.org/abs/2310.06839
- [s3] OpenAI Prompt Caching documentation — https://platform.openai.com/docs/guides/prompt-caching
- [s4] Learning to Compress Prompts with Gist Tokens — https://arxiv.org/abs/2304.08467
- [s5] vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention — https://blog.vllm.ai/2023/06/20/vllm.html
- [s6] Fast Inference from Transformers via Speculative Decoding — https://arxiv.org/abs/2211.17192
- [s7] FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision — https://arxiv.org/abs/2407.08608
- [s8] EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty — https://arxiv.org/abs/2401.15077
- [s9] GPTCache: A Library for Creating Semantic Cache for LLM Queries — https://github.com/zilliztech/GPTCache
- [s10] vLLM Automatic Prefix Caching design doc — https://github.com/vllm-project/vllm/blob/main/docs/design/prefix_caching.md
- [s11] What is semantic caching? Guide to faster, smarter LLM apps — https://redis.io/blog/what-is-semantic-caching/
- [s12] FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance — https://arxiv.org/abs/2305.05176
- [s13] AutoMix: Automatically Mixing Language Models — https://arxiv.org/abs/2310.12963
- [s14] RouteLLM: Learning to Route LLMs with Preference Data — https://arxiv.org/abs/2406.18665
- [s15] Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters — https://arxiv.org/abs/2408.03314
- [s16] Mixture-of-Depths: Dynamically allocating compute in transformer-based language models — https://arxiv.org/abs/2404.02258
- [s17] DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models — https://arxiv.org/abs/2401.06066
