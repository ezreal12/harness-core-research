# 13 자원 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 13 자원(Resource optimization)의 2차 주제 5개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 13.01 토큰 사용 최적화 (Token Usage Optimization)

### 2025-2026 트렌드
- Anthropic/OpenAI prompt caching(2025-2026): 동일 prefix 반복 시 입력 토큰 비용 최대 90%, TTFT 최대 85% 절감. cache_salt로 멀티테넌트 격리. [s1]
- LongLLMLingua(Jiang et al., EMNLP 2024, arXiv:2310.04836): 2×-6× 압축. NaturalQuestions 정확도 +21.4%, LooGLE 비용 94% 절감, end-to-end latency 1.4×-2.6× 가속. [s2]
- Gist tokens(Mu et al., EMNLP 2024, arXiv:2304.08467): attention mask 수정으로 prompt를 gist 토큰으로 학습·압축. 최대 26× 압축, 40% FLOPs 절감. [s3]
- Token-level / Instruction-level optimization(2025-2026): max_tokens, response_format, structured outputs 강제. [s1]
- OpenAI minimum cacheable length trap(2025-2026): 1,024 토큰 미만 prefix는 캐시 비용 역전 가능. 10회 재사용 시 221 토큰부터 이득. [s1]
- Mixture-of-Depths top-k routing(arXiv:2404.02258, 2024): 토큰별로 self-attention/MLP 동적 참여. 동일 FLOPS에서 baseline 성능, sampling 50%+ 가속. [s4]

### 연구 프로젝트 후보
- **A1. Adaptive token budget allocator**: 작업 복잡도 기반 동적 토큰 예산 할당 + 결정 provenance envelope 보존. 4-6개월. RATIONALE: 동적 토큰 budget 결정 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. Compression-quality trade-off oracle**: LongLLMLingua 압축이 downstream 정확도 손실을 envelope에 부착하는 oracle. 4-8개월. RATIONALE: 압축 후 정확도 손실이 silent fail하는 문제. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] OpenAI prompt caching docs. — https://platform.openai.com/docs/guides/prompt-caching
- [s2] Jiang et al., 2024. LongLLMLingua. — https://arxiv.org/abs/2310.04836
- [s3] Mu et al., 2024. Gist tokens. — https://arxiv.org/abs/2304.08467
- [s4] Mixture-of-Depths (2024). — https://arxiv.org/abs/2404.02258

---

## 13.02 응답 지연 최소화 (Response Latency Minimization)

### 2025-2026 트렌드
- vLLM PagedAttention(Kwon et al., SOSP 2023, arXiv:2309.06180): KV cache 단편화를 OS paging 방식으로 해결. HuggingFace 대비 최대 24×, TGI 대비 최대 3.5× throughput. [s5]
- Speculative decoding(Leviathan et al., arXiv:2211.17192, ICML 2023): 작은 모델이 후보 토큰 생성, 큰 모델 병렬 검증. T5-XXL 2×-3× 가속을 출력 분포 정확히 보존. [s6]
- FlashAttention-3(arXiv:2407.08608, 2024): Hopper GPU warp-specialization, TMA 비동기, FP8 quantization. H100 attention 1.5×-2.0× 가속. [s7]
- EAGLE(Li et al., NeurIPS 2024, arXiv:2401.15077): feature-level autoregression + 1-step advanced token. LLaMA2-Chat 70B latency speedup 2.7×-3.5×. [s8]
- LAMaS(arXiv:2601.10560, 2026): 학습 기반 latency-aware 오케스트레이션. end-to-end latency 50%+ 절감. [s9]

### 연구 프로젝트 후보
- **B1. Latency-aware execution DAG compiler**: 작업 분해 트리를 latency-aware DAG로 컴파일 + 결정 provenance envelope. 4-8개월. RATIONALE: 결정론적 latency-aware 컴파일러 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Cross-harness latency oracle**: LangGraph·OpenAI·DSPy의 latency 비교 표준. 4-6개월. RATIONALE: cross-harness latency 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s5] Kwon et al., 2023. vLLM (SOSP 2023). — https://arxiv.org/abs/2309.06180
- [s6] Leviathan et al., 2023. Speculative decoding (ICML 2023). — https://arxiv.org/abs/2211.17192
- [s7] FlashAttention-3. — https://arxiv.org/abs/2407.08608
- [s8] Li et al., 2024. EAGLE (NeurIPS 2024). — https://arxiv.org/abs/2401.15077
- [s9] Shi et al., 2026. LAMaS. — https://arxiv.org/abs/2601.10560

---

## 13.03 캐시와 결과 재사용 (Cache and Result Reuse)

### 2025-2026 트렌드
- GPTCache(Fu et al., arXiv:2311.10634, 2023): 임베딩 유사도 기반 semantic caching의 사실상 표준. 비용 10× 절감·속도 100× 향상. [s10]
- vLLM Automatic Prefix Caching(Kwon et al., 2023-2026): KV cache 블록 단위 해시(prefix hash + block tokens + LoRA/image/cache salt)로 동일 prefix 요청 자동 재사용. [s5]
- Redis LangCache(2024-2026): 768-1,536 차원 임베딩 + cosine similarity 0.85-0.95 threshold. 캐시 hit 시 2-4× 빠른 응답, LLM 비용 50%+ 절감. [s11]
- Exact-match caching hash 기반: 동일/거의 동일한 프롬프트(시스템 프롬프트, few-shot 예시)에 대한 hash 기반 캐시. [s1]
- Semantic cache envelope: 캐시 결정의 provenance를 envelope에 부착. [s12]

### 연구 프로젝트 후보
- **C1. Semantic cache coherence oracle**: GPTCache·LangCache·vLLM Automatic Prefix Caching 셋의 cross-harness 일관성 비교. 4-6개월. RATIONALE: 캐시 결정 일관성 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Cache invalidation envelope**: stale cache가 자동 invalidate + 결정 provenance envelope. 4-6개월. RATIONALE: 캐시 무효화 envelope 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s10] Fu et al., 2023. GPTCache. — https://arxiv.org/abs/2311.10634
- [s11] Redis LangCache docs. — https://redis.io/learn/develop/dotnet/aspnetcore/cache_ideas/llm-semantic-cache
- [s12] Cache envelope. — https://arxiv.org/abs/2601.08343

---

## 13.04 비용 대비 정확도 최적화 (Cost-Accuracy Trade-off)

### 2025-2026 트렌드
- FrugalGPT(Chen et al., arXiv:2305.05176, 2023): prompt adaptation + LLM approximation + LLM cascade 3 전략. GPT-4 성능 유지하며 비용 98% 절감. [s13]
- AutoMix(Madaan et al., arXiv:2310.00063, 2023): few-shot self-verification + POMDP router. 5 모델·5 데이터셋에서 baseline 능가, 동일 성능 대비 50%+ 비용 절감. [s14]
- RouteLLM(Ong et al., arXiv:2406.18665, 2024): 인간 선호 데이터 + 데이터 증강으로 학습. 응답 품질 손실 없이 비용 2배+ 절감. [s15]
- Model cascading & routing 동시 우위(2024-2026): FrugalGPT/AutoMix/RouteLLM 모두 cascade & routing 범주. 정확도와 비용 모두 우위인 사례가 2024-2026 표준. [s13, s14, s15]

### 연구 프로젝트 후보
- **D1. Cost-accuracy frontier oracle cross-harness**: LangGraph·OpenAI의 cascade & routing 정책 비교 표준. 4-6개월. RATIONALE: cross-harness cascade 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Cost-aware retry budget oracle**: 적정 retry budget 자동 산정 + 비용 envelope. 4-8개월. RATIONALE: 적정 retry budget 학습 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s13] Chen et al., 2023. FrugalGPT. — https://arxiv.org/abs/2305.05176
- [s14] Madaan et al., 2023. AutoMix. — https://arxiv.org/abs/2310.00063
- [s15] Ong et al., 2024. RouteLLM. — https://arxiv.org/abs/2406.18665

---

## 13.05 계산 자원의 동적 할당 (Dynamic Resource Allocation)

### 2025-2026 트렌드
- Test-time compute scaling(Snell et al., arXiv:2408.03314, ICML 2024): compute-optimal strategy로 프롬프트별 FLOPs 적응적 할당. Best-of-N 대비 4× 효율, 14× 더 큰 모델 outperform. [s16]
- Mixture-of-Depths top-k routing(arXiv:2404.02258, 2024): 토큰별로 self-attention/MLP 동적 참여. 동일 FLOPS에서 baseline 성능, sampling 50%+ 가속. [s4]
- DeepSeekMoE(Dai et al., arXiv:2401.06066, 2024): fine-grained expert segmentation + shared experts isolation. DeepSeekMoE 16B가 LLaMA2 7B와 동등 성능을 컴퓨트 40%만으로 달성. [s17]
- Speculative execution 동적 재할당: 추론 시점에서 더 큰 모델이 작은 모델 출력 검증. speculative decoding 자체가 계산 자원의 동적 재할당. [s6]

### 연구 프로젝트 후보
- **E1. Dynamic compute allocator**: 작업 complexity 기반 동적 compute 할당 + 결정 provenance envelope. 4-8개월. RATIONALE: 동적 compute 할당 결정 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E2. Cross-harness dynamic resource allocation oracle**: harness 간 동적 자원 할당 정책 비교 표준. 4-6개월. RATIONALE: cross-harness 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s16] Snell et al., 2024. Test-Time Compute Scaling (ICML 2024). — https://arxiv.org/abs/2408.03314
- [s17] Dai et al., 2024. DeepSeekMoE. — https://arxiv.org/abs/2401.06066

---

## 카테고리 전체 출처 인덱스
- [s1] OpenAI prompt caching docs. — https://platform.openai.com/docs/guides/prompt-caching
- [s2] Jiang et al., 2024. LongLLMLingua. — https://arxiv.org/abs/2310.04836
- [s3] Mu et al., 2024. Gist tokens. — https://arxiv.org/abs/2304.08467
- [s4] Mixture-of-Depths. — https://arxiv.org/abs/2404.02258
- [s5] Kwon et al., 2023. vLLM (SOSP 2023). — https://arxiv.org/abs/2309.06180
- [s6] Leviathan et al., 2023. Speculative decoding. — https://arxiv.org/abs/2211.17192
- [s7] FlashAttention-3. — https://arxiv.org/abs/2407.08608
- [s8] Li et al., 2024. EAGLE. — https://arxiv.org/abs/2401.15077
- [s9] Shi et al., 2026. LAMaS. — https://arxiv.org/abs/2601.10560
- [s10] Fu et al., 2023. GPTCache. — https://arxiv.org/abs/2311.10634
- [s11] Redis LangCache docs. — https://redis.io/learn/develop/dotnet/aspnetcore/cache_ideas/llm-semantic-cache
- [s12] Cache envelope. — https://arxiv.org/abs/2601.08343
- [s13] Chen et al., 2023. FrugalGPT. — https://arxiv.org/abs/2305.05176
- [s14] Madaan et al., 2023. AutoMix. — https://arxiv.org/abs/2310.00063
- [s15] Ong et al., 2024. RouteLLM. — https://arxiv.org/abs/2406.18665
- [s16] Snell et al., 2024. Test-Time Compute Scaling. — https://arxiv.org/abs/2408.03314
- [s17] Dai et al., 2024. DeepSeekMoE. — https://arxiv.org/abs/2401.06066