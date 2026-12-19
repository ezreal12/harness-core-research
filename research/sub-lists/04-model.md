# 04 모델 하위 리스트

> 1차 카테고리 04 모델의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.

## 04.01 작업별 모델 선택
- RouteLLM이 인간 선호(Chatbot Arena) 데이터로 학습한 라우터가 매 쿼리마다 강한 모델(GPT-4 등)과 약한 모델(Mistral 8x7B 등) 중 어디로 보낼지 결정해 MT-Bench에서 GPT-4 품질을 유지하면서 비용을 2배 이상 줄인 "선호 데이터 기반 작업 라우팅" 기법 [s1]
- FrugalGPT의 LLM cascade가 cheap 모델(GPT-3.5 등)의 출력에 score function을 적용해 accept/escalate를 결정하고, 같은 모델 조합에서도 데이터셋·작업별로 다른 임계값·깊이가 자연스럽게 등장해 GPT-4 성능을 최대 98% 비용 절감으로 재현한 "cascade 기반 작업별 모델 선택" 기법 [s2]
- OpenRouter의 provider routing이 같은 모델이라도 endpoint별로 percentile latency(p50/p75/p90/p99)·throughput·price로 공급자를 선택하고 `:nitro`/`:floor` 슬러그·performance threshold·`require_parameters`·`data_collection` 정책으로 "운영 환경 endpoint-level 공급자 선택" 인프라를 구성한 사례 [s3]
- RouteLLM 라우터가 학습 시점이 아닌 strong/weak 모델이 바뀌어도 동일하게 작동해 "모델 진화에 강건한 cross-model 작업 라우팅"을 입증한 사례 [s1]

### 인용
- [s1] RouteLLM: Learning to Route LLMs with Preference Data — https://arxiv.org/abs/2406.18665
- [s2] FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance — https://arxiv.org/abs/2305.05176
- [s3] OpenRouter Provider Routing Documentation — https://openrouter.ai/docs/guides/routing/provider-selection

---

## 04.02 동적 모델 라우팅
- Hybrid LLM(ICLR 2024)의 query difficulty 분류기 + tunable quality threshold 조합이 test-time에서 라우팅 비율을 즉시 조정해 큰 모델 호출을 40%까지 줄이면서 품질을 유지한 "query-level 라우터 + quality budget" 표준 사례 [s4]
- AutoMix(NeurIPS 2024)가 few-shot self-verification으로 작은 모델 결과의 신뢰도를 추정한 뒤 POMDP 기반 라우터가 accept/escalate/verify-again 중 하나를 매 쿼리마다 결정해 5개 LM × 5개 데이터셋에서 50% 이상 비용을 절감한 "self-verification 기반 동적 라우팅" 기법 [s5]
- OpenRouter Auto Router가 ~30개 fine-grained task type(`code:debugging`, `agent:multi_step_planning`, `math` 등)으로 분류한 뒤 trailing 7일 시장 spend share로 모델을 매 요청마다 선택하고 5단계 `cost_tier`로 비용 band를 통제하는 "운영 환경 task-type 동적 모델 라우팅" 시스템 [s6]
- OpenRouter Auto Router의 session stickiness가 멀티턴 대화에서 캐시 효율을 위해 모델/공급자를 고정하면서도 작업 성격이 바뀌면 다른 모델이 자동으로 win하게 하는 "session-aware 동적 라우팅" 메커니즘 [s6]

### 인용
- [s4] Hybrid LLM: Cost-Efficient and Quality-Aware Query Routing — https://arxiv.org/abs/2404.14618
- [s5] AutoMix: Automatically Mixing Language Models — https://arxiv.org/abs/2310.12963
- [s6] OpenRouter Auto Router Documentation — https://openrouter.ai/docs/guides/routing/routers/auto-router

---

## 04.03 소형·대형 모델 협업
- Speculative decoding(ICML 2023 Oral)이 작은 drafter 모델이 제안한 K개 토큰을 큰 target 모델이 한 번의 병렬 forward pass로 검증해 출력 분포를 정확히 보존하면서 T5-XXL에서 2-3배 speedup을 달성한 "draft–verify 손실 없는 협업" 표준 기법 [s7]
- EAGLE-2가 drafter 모델의 confidence가 target의 실제 acceptance rate와 well-calibrated라는 점에 착안해 매 컨텍스트마다 동적으로 깊이·너비가 변하는 dynamic draft tree를 구성해 LLaMA·Mistral·Qwen-2 시리즈 6개 작업에서 3.05x-4.26x lossless speedup을 보인 "confidence-aware draft–verify 협업" 후속 연구 [s8]
- Mixtral 8x7B(Mistral AI)가 8개 expert FFN 중 토큰당 top-2만 활성화하는 Sparse MoE 구조로 47B 총 파라미터 중 13B active parameters만으로 Llama 2 70B·GPT-3.5를 추월한 "모델 내부 sparse expert 라우팅 협업" 사례 [s9]
- FrugalGPT의 LLM cascade가 작은 모델(예: GPT-3.5)을 먼저 시도하고 임계값 미달 시 큰 모델(예: GPT-4)로 escalate하는 형태의 "작은 모델 → 큰 모델 점진적 협업" 패턴을 정의한 사례 — 동일 모델군 안에서 cascade 깊이·임계값을 데이터셋별로 학습 가능 [s2]

### 인용
- [s7] Fast Inference from Transformers via Speculative Decoding — https://arxiv.org/abs/2211.17192
- [s8] EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees — https://arxiv.org/abs/2406.16858
- [s9] Mixtral of Experts — https://arxiv.org/abs/2401.04088
- [s2] FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance — https://arxiv.org/abs/2305.05176

---

## 04.04 모델 간 결과 비교·합의
- LLM-Blender(ACL 2023)가 PairRanker(쌍대 비교 cross-encoder 랭킹) + GenFuser(seq2seq 생성적 융합) 두 모듈로 다수 LLM의 출력을 결합해 개별 LLM과 단순 ensemble baseline 모두를 일관되게 추월한 "쌍대 비교 랭킹 + 생성적 융합 ensemble" 표준 baseline [s10]
- Self-Consistency(ICLR 2023)가 같은 모델의 다수 sampling 경로를 majority vote로 합쳐 GSM8K +17.9%, SVAMP +11.0%, AQuA +12.2%, StrategyQA +6.4%, ARC-Challenge +3.9% 향상을 얻은 "single-model 다수결 voting 합의" 표준 baseline [s11]
- Multi-Agent Debate(EMNLP 2024)가 여러 LLM 에이전트를 "tit for tat"으로 reasoning 경로 전체를 비교·반박하게 한 뒤 judge LLM이 최종 답을 결정해 자가 반성(self-reflection)이 일찍 확신에 갇히는 Degeneration-of-Thought 문제를 억제한 "다중 모델 토론 합의" 기법 [s12]
- AutoMix가 작은 모델의 자기검증 결과를 큰 모델의 escalate 결정에 그대로 활용하는 "작은 모델 self-verification → 큰 모델 arbitration" 패턴의 합의 메커니즘을 보여, 단순 majority voting을 넘어 모델 간 verify-then-escalate 합의가 가능함을 보인 사례 [s5]

### 인용
- [s10] LLM-Blender: Ensembling Large Language Models with Pairwise Ranking and Generative Fusion — https://arxiv.org/abs/2306.02561
- [s11] Self-Consistency Improves Chain of Thought Reasoning in Language Models — https://arxiv.org/abs/2203.11171
- [s12] Encouraging Divergent Thinking in Large Language Models through Multi-Agent Debate — https://arxiv.org/abs/2305.19118
- [s5] AutoMix: Automatically Mixing Language Models — https://arxiv.org/abs/2310.12963

---

## 카테고리 전체 출처 인덱스
- [s1] RouteLLM: Learning to Route LLMs with Preference Data — https://arxiv.org/abs/2406.18665
- [s2] FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance — https://arxiv.org/abs/2305.05176
- [s3] OpenRouter Provider Routing Documentation — https://openrouter.ai/docs/guides/routing/provider-selection
- [s4] Hybrid LLM: Cost-Efficient and Quality-Aware Query Routing — https://arxiv.org/abs/2404.14618
- [s5] AutoMix: Automatically Mixing Language Models — https://arxiv.org/abs/2310.12963
- [s6] OpenRouter Auto Router Documentation — https://openrouter.ai/docs/guides/routing/routers/auto-router
- [s7] Fast Inference from Transformers via Speculative Decoding — https://arxiv.org/abs/2211.17192
- [s8] EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees — https://arxiv.org/abs/2406.16858
- [s9] Mixtral of Experts — https://arxiv.org/abs/2401.04088
- [s10] LLM-Blender: Ensembling Large Language Models with Pairwise Ranking and Generative Fusion — https://arxiv.org/abs/2306.02561
- [s11] Self-Consistency Improves Chain of Thought Reasoning in Language Models — https://arxiv.org/abs/2203.11171
- [s12] Encouraging Divergent Thinking in Large Language Models through Multi-Agent Debate — https://arxiv.org/abs/2305.19118
