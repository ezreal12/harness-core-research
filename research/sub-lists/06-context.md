# 06 컨텍스트 하위 리스트

> 1차 카테고리 06 컨텍스트의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.

## 06.01 관련 정보 선택
- **Self-RAG(reflection token 기반 on-demand retrieval)** — 검색 시점과 관련성을 모델이 reflection token으로 스스로 결정·평가하는 자기-판단 RAG 기법. 무관한 passage가 포함될 위험을 검색 단계에서 줄인다. [s1]
- **Corrective RAG(CRAG; retrieval evaluator + decompose-then-recompose)** — 검색된 문서의 confidence를 평가해 다른 retrieval action(정제·web 확장·재구성)을 트리거하는 corrective 프레임워크. 관련 없는 문서가 섞였을 때의 fallback과 핵심 정보만 남기는 알고리즘을 포함한다. [s2]
- **RAG 작업 분류(explicit fact / implicit fact / interpretable rationale / hidden rationale)** — Microsoft survey가 제안한 4단계 query taxonomy로, 각 단계의 "관련 정보 선택" 핵심 기법과 도전 과제를 정리한 종합 참고 문헌. [s3]
- **BGE-M3 + bge-reranker-v2-m3 기반 RAG 파이프라인 최적화(예: Arabic RAG)** — 임베딩과 cross-encoder reranker를 결합한 실증 비교 연구로, BGE-M3와 bge-reranker-v2-m3가 multilingual 환경에서 관련 정보 선택 정확도를 유의미하게 높임을 보였다. [s4]
- **Self-RAG vs CRAG vs Adaptive Retrieval 비교** — retrieval on-demand, corrective retrieval, semantic uncertainty 기반 adaptive retrieval의 비용/정확도 trade-off는 RAG 구현 시 중요한 비교축이다. [s2, s3]

### 인용
- [s1] Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection — https://arxiv.org/abs/2310.11511
- [s2] Corrective Retrieval Augmented Generation — https://arxiv.org/abs/2401.15884
- [s3] Retrieval Augmented Generation (RAG) and Beyond: A Comprehensive Survey — https://arxiv.org/abs/2409.14924
- [s4] Optimizing RAG Pipelines for Arabic: A Systematic Analysis of Core Components — https://arxiv.org/abs/2506.06339

---

## 06.02 정보 배치 순서
- **Lost-in-the-Middle(U자형 위치 편향)** — long-context LM이 관련 정보를 시작·끝에 둘 때 성능이 가장 높고 중간에서 급격히 떨어지는 현상을 multi-document QA와 key-value retrieval에서 실증한 고전 논문. "정보 배치 순서"의 표준 baseline. [s5]
- **Found in the Middle(attention bias calibration)** — U자형 intrinsic attention bias를 calibration 단계로 보정해 중간 위치 정보 활용도를 회복하는 기법. RAG 정확도를 최대 15%p 향상시켰다. [s6]
- **Multi-scale Positional Encoding(Ms-PoE, plug-and-play RoPE rescaling)** — RoPE의 long-term decay를 head별 scaling ratio로 완화하고 short/long 거리 정보를 multi-scale로 융합해, fine-tuning 없이 lost-in-the-middle를 개선하는 positional encoding 기법. [s7]
- **관련 정보를 시작/끝에 배치하는 prompt 재구성(re-ordering heuristic)** — Lost-in-the-Middle 결과를 그대로 prompt-engineering 휴리스틱으로 옮겨, 관련 청크를 앞/뒤로 옮기는 단순하지만 효과적인 배치 전략. [s5, s6]

### 인용
- [s5] Lost in the Middle: How Language Models Use Long Contexts — https://arxiv.org/abs/2307.03172
- [s6] Found in the Middle: Calibrating Positional Attention Bias — https://arxiv.org/abs/2406.16008
- [s7] Found in the Middle: Multi-scale Positional Encoding (Ms-PoE) — https://arxiv.org/abs/2403.04797

---

## 06.03 압축·요약 정확성
- **LLMLingua(coarse-to-fine prompt compression; 20x 압축)** — budget controller, token-level iterative compression, distribution alignment로 구성된 coarse-to-fine 압축. GSM8K·BBH·ShareGPT·Arxiv-March23에서 최대 20x 압축에서도 정확도 손실이 적다. [s8]
- **LLMLingua-2(token classification + data distillation; faithfulness)** — prompt compression을 token classification으로 재정의하고 LLM data distillation으로 faithfulness를 명시적으로 학습. XLM-R 기반 작은 모델로 3-6x 빠르고 2-5x 압축비를 달성한다. [s9]
- **LongLLMLingua(long-context 전용 압축; 21.4% 성능 향상)** — long-context 시나리오에 특화된 압축으로 핵심 정보의 밀도와 위치를 동시에 다룬다. NaturalQuestions 21.4% 성능 향상과 LooGLE 94% 비용 절감을 보이며, 압축-정확성 trade-off 연구의 핵심 baseline이다. [s10]
- **압축 후 핵심 정보 손실 측정(GSM8K / LongBench / LooGLE 평가)** — 압축 정확성을 평가할 때 사용되는 표준 벤치마크군. 압축 비율과 정확도 곡선을 비교하기 위한 사실상 표준 측정 도구. [s8, s9, s10]

### 인용
- [s8] LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models — https://arxiv.org/abs/2310.05736
- [s9] LLMLingua-2: Data Distillation for Efficient and Faithful Task-Agnostic Prompt Compression — https://arxiv.org/abs/2403.12968
- [s10] LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression — https://arxiv.org/abs/2310.06839

---

## 06.04 불필요 정보 제거
- **END(Early Noise Dropping; early-layer prober로 noisy chunk 제거)** — LLM 초기 layer의 hidden state로 informative / noisy chunk을 구분해 generation 전에 노이즈를 제거. fine-tuning 없이 RAG, table QA, in-context learning 전반에서 성능·효율 향상을 보였다. [s11]
- **CUB(Context Utilisation Benchmark; noisy context 체계 비교)** — 다양한 noisy 조건(irrelevant / contradicting / outdated)에서 context utilisation technique(CMT) 7종을 11개 LM에 평가한 종합 benchmark. 불필요 정보 제거 기법의 실효성을 비교하는 표준 도구. [s12]
- **HaystackCraft(실제형 heterogeneous distractor 구성)** — Wikipedia hyperlink network와 sparse/dense/hybrid/graph reranker로 실제와 유사한 distractor를 구성해 long-context LLM을 평가. 어떤 retriever가 더 해로운 distractors를 만드는지 정량화한다. [s13]
- **OpAmp adaptation(golden context로 attention zoom-in)** — OpAmp 원리를 모방한 plug-in adapter로 noisy reference documents 사이에서 "golden context"에 attention을 집중시킨다. differential attention의 한계를 효율적으로 해결한다. [s14]
- **graph-based reranking이 harmful distractors를 동시에 줄이는 현상(HaystackCraft 관찰)** — reranker 설계가 recall과 함께 noise suppression 효과까지 가져온다는 관찰로, "불필요 정보 제거"를 retrieval 단계에서 함께 다루는 근거를 제공한다. [s13]

### 인용
- [s11] END: Early Noise Dropping for Efficient and Effective Context Denoising — https://arxiv.org/abs/2502.18915
- [s12] CUB: Benchmarking Context Utilisation Techniques for Language Models — https://arxiv.org/abs/2505.16518
- [s13] Haystack Engineering: Context Engineering for Heterogeneous and Agentic Long-Context Evaluation — https://arxiv.org/abs/2510.07414
- [s14] Efficient OpAmp Adaptation for Zoom Attention to Golden Contexts — https://arxiv.org/abs/2502.12502

---

## 06.05 장문맥 성능 저하 방지
- **RULER(NIAH 확장으로 multi-hop/aggregation까지 평가)** — vanilla NIAH 한계를 지적하고 13개 task로 long-context LM을 평가. 17개 모델 중 절반만 32K에서 만족스러운 성능을 보이며, 장문맥 성능 저하의 정량적 benchmark가 된다. [s15]
- **NoLiMa(literal matching 없는 latent association 검색)** — needle과 질문 간 lexical overlap을 최소화해 literal matching 없이 latent association을 추론해야만 검색 성공하는 benchmark. GPT-4o도 99.3% → 69.7%로 떨어지는 등 attention 메커니즘의 한계를 실증했다. [s16]
- **Gemini 1.5(million-token context NIAH 만점)** — sparse MoE Transformer로 1M token까지 NIAH 만점을 달성한 대표 사례. 장문맥 성능 저하 완화가 실제로 가능한 모델 구조를 보여주는 reference. [s17]
- **Lost-in-the-Middle를 long-context 평가의 baseline으로 사용** — context length가 늘어나도 lost-in-the-middle가 동시에 악화되는 현상을 정량화한 표준 측정 도구. [s15]

### 인용
- [s15] RULER: What's the Real Context Size of Your Long-Context Language Models? — https://arxiv.org/abs/2404.06654
- [s16] NoLiMa: Long-Context Evaluation Beyond Literal Matching — https://arxiv.org/abs/2502.05167
- [s17] Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context — https://arxiv.org/abs/2403.05530

---

## 06.06 정보 출처·변환 추적
- **ALCE benchmark(fluency / correctness / citation quality 자동 metric)** — LLM이 citation을 포함해 답변하도록 요구하는 최초의 end-to-end benchmark. citation 정확도를 자동 측정할 수 있어 "정보 출처 추적" 연구의 표준 평가 도구. [s18]
- **FRONT(fine-grained grounded citation 학습)** — coarse document-level citation을 fine-grained supporting quotes로 대체하도록 LLM을 학습시키는 framework. ALCE에서 LLaMA-2-7B가 ChatGPT를 능가하며 citation quality 14.21% 향상. [s19]
- **C^2-Cite(citation marker � 참조 문서 semantic alignment)** — citation marker를 generic placeholder에서 referenced source로 능동 연결하는 contextual alignment 메커니즘. ALCE에서 citation quality 5.8%, 응답 정확도 17.4% 향상. [s20]
- **출처 변환 추적을 위한 long-context 활용(ALCE의 long-form QA 데이터셋)** — 답변 출처를 추적하려면 다중 문서 통합 능력이 필수이며, 이는 곧 long-context 처리 능력과 직결된다. [s18]

### 인용
- [s18] Enabling Large Language Models to Generate Text with Citations (ALCE) — https://arxiv.org/abs/2305.14627
- [s19] Learning Fine-Grained Grounded Citations for Attributed Large Language Models (FRONT) — https://arxiv.org/abs/2408.04568
- [s20] C^2-Cite: Contextual-Aware Citation Generation for Attributed Large Language Models — https://arxiv.org/abs/2602.00004

---

## 카테고리 전체 출처 인덱스
- [s1] Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection — https://arxiv.org/abs/2310.11511
- [s2] Corrective Retrieval Augmented Generation — https://arxiv.org/abs/2401.15884
- [s3] Retrieval Augmented Generation (RAG) and Beyond: A Comprehensive Survey — https://arxiv.org/abs/2409.14924
- [s4] Optimizing RAG Pipelines for Arabic: A Systematic Analysis of Core Components — https://arxiv.org/abs/2506.06339
- [s5] Lost in the Middle: How Language Models Use Long Contexts — https://arxiv.org/abs/2307.03172
- [s6] Found in the Middle: Calibrating Positional Attention Bias — https://arxiv.org/abs/2406.16008
- [s7] Found in the Middle: Multi-scale Positional Encoding (Ms-PoE) — https://arxiv.org/abs/2403.04797
- [s8] LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models — https://arxiv.org/abs/2310.05736
- [s9] LLMLingua-2: Data Distillation for Efficient and Faithful Task-Agnostic Prompt Compression — https://arxiv.org/abs/2403.12968
- [s10] LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression — https://arxiv.org/abs/2310.06839
- [s11] END: Early Noise Dropping for Efficient and Effective Context Denoising — https://arxiv.org/abs/2502.18915
- [s12] CUB: Benchmarking Context Utilisation Techniques for Language Models — https://arxiv.org/abs/2505.16518
- [s13] Haystack Engineering: Context Engineering for Heterogeneous and Agentic Long-Context Evaluation — https://arxiv.org/abs/2510.07414
- [s14] Efficient OpAmp Adaptation for Zoom Attention to Golden Contexts — https://arxiv.org/abs/2502.12502
- [s15] RULER: What's the Real Context Size of Your Long-Context Language Models? — https://arxiv.org/abs/2404.06654
- [s16] NoLiMa: Long-Context Evaluation Beyond Literal Matching — https://arxiv.org/abs/2502.05167
- [s17] Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context — https://arxiv.org/abs/2403.05530
- [s18] Enabling Large Language Models to Generate Text with Citations (ALCE) — https://arxiv.org/abs/2305.14627
- [s19] Learning Fine-Grained Grounded Citations for Attributed Large Language Models (FRONT) — https://arxiv.org/abs/2408.04568
- [s20] C^2-Cite: Contextual-Aware Citation Generation for Attributed Large Language Models — https://arxiv.org/abs/2602.00004
