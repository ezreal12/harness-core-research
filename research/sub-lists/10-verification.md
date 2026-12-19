# 10 검증 하위 리스트

> 1차 카테고리 10 검증의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2022-2026 자료에 기반하며 출처를 인용합니다.
> 보안(safety) 분야는 카테고리 09 환경과 중복되므로 별도 분리하지 않고 자기검증 관점에서만 다룹니다.

## 10.01 사실과 근거 확인 (fact-grounding)

- **SelfCheckGPT 기반 zero-resource 환각 검출** — 동일 모델의 다중 샘플링 응답 간 일관성(consistency)을 점수화해 fact hallucination을 외부 데이터베이스 없이 검출하는 대표적 zero-resource 자기검증 기법 [s1].
- **RAG faithfulness 메트릭 (Ragas)** — 검색 컨텍스트 문서에 대한 답변의 충실도(groundedness), 정답 관련성, 컨텍스트 정밀도/재현율을 자동 측정해 RAG 파이프라인의 사실성을 평가하는 사실상 표준 프레임워크 [s2].
- **FACTS Grounding Leaderboard (Google DeepMind)** — 최대 32k 토큰 컨텍스트에 대한 모델 응답이 그 문서에 얼마나 충실하게 근거를 두는지 자동 judge(복수 judge 모델 앙상블)로 평가하는 공개 리더보드 [s3].
- **Hallucination taxonomy (Huang et al. 2023/2024)** — LLM 환각을 factuality vs faithfulness, intrinsic vs extrinsic으로 분류하고 mitigation 기법 카탈로그를 정리한 survey [s4].
- **FActScore 기반 long-form factuality 측정** — 생성이 길어질수록 누적되는 factual error 비율을 atomic fact 단위로 분해 측정해 긴 응답의 사실성을 정량화하는 방법론 [s4].

### 인용
- [s1] SelfCheckGPT (Manakul et al., EMNLP 2023) — https://arxiv.org/abs/2303.08896
- [s2] Ragas: Automated Evaluation of Retrieval Augmented Generation (Es et al., arXiv 2023/v2 2025) — https://arxiv.org/abs/2309.15217
- [s3] FACTS Grounding Leaderboard (Jacovi et al., DeepMind, arXiv 2025) — https://arxiv.org/abs/2501.03200
- [s4] A Survey on Hallucination in LLMs (Huang et al., ACM TOIS 2024) — https://arxiv.org/abs/2311.05232

---

## 10.02 불확실성·자신감 보정 (calibration)

- **P(True) / P(IK) self-evaluation (Anthropic)** — 모델이 자신의 답변 정답 여부를 P(True) 확률로 직접 산출하도록 훈련/프롬프팅하고, "내가 답을 아는가"를 의미하는 P(IK)를 분리해 보정(calibration)하는 표준 메커니즘 [s5].
- **Verbalized confidence (Just Ask for Calibration)** — RLHF 이후 LLM에서 softmax 토큰 확률보다 "Confidence: 0.72" 같은 verbalized 신뢰도가 ECE 기준 더 잘 calibrate됨을 보인 EMNLP 2023 연구 [s6].
- **Conformal Language Modeling** — 자유 형식 생성 LM에 conformal prediction을 적용해 통계적 보장 하에 "최소 하나는 정답인 후보 집합"을 만들고, 그 안의 환각 문구까지 식별하는 distribution-free 보정 기법 [s7].
- **Process-level verbalized uncertainty (CoT 시 신뢰도)** — chain-of-thought 추론 도중 단계별 확신도를 verbalize하도록 유도하는 패턴으로, 멀티홉 추론에서 분기 결정 임계값으로 직접 사용됨 [s5, s6].

### 인용
- [s5] Language Models (Mostly) Know What They Know (Kadavath et al., Anthropic 2022) — https://arxiv.org/abs/2207.05221
- [s6] Just Ask for Calibration (Tian et al., EMNLP 2023) — https://arxiv.org/abs/2305.14975
- [s7] Conformal Language Modeling (Quach et al., ICLR 2024) — https://arxiv.org/abs/2306.10193

---

## 10.03 오류 탐지와 자기수정 (error-detection-correction)

- **Self-Refine 패턴** — 동일 LLM이 Generator → Feedback Provider → Refiner로 순환하며 자기 출력을 iterative refinement하는 대표적 자기수정 패턴. 7개 작업에서 약 20% 절대 성능 향상 [s8].
- **Intrinsic self-correction 한계 (Huang et al.)** — 외부 피드백 없는 intrinsic self-correction은 reasoning에서 오히려 성능을 떨어뜨릴 수 있다는 ICLR 2024 반증 연구. 자기수정 루프는 외부 검증자/도구가 필수라는 설계 원칙 정립 [s9].
- **Training/generation/post-hoc 자기수정 taxonomy** — 자기수정 전략을 3개 시점(training-time, generation-time, post-hoc)으로 분류한 표준 survey. hallucination/추론 오류/유해 출력 결함 자동 보정 기법 카탈로그 [s10].
- **외부 도구 기반 자기비평 (CRITIC 류)** — LLM이 도구(코드 실행기, 검색 API 등)로 자기 답변을 비평·교정하는 패턴. intrinsic 자기수정의 한계를 "외부 검증 도구"로 보완하는 표준 패턴 (별도 자료로 보강 권장) [s9, s10].

### 인용
- [s8] Self-Refine (Madaan et al., NeurIPS 2023) — https://arxiv.org/abs/2303.17651
- [s9] Large Language Models Cannot Self-Correct Reasoning Yet (Huang et al., ICLR 2024) — https://arxiv.org/abs/2310.01798
- [s10] Automatically Correcting Large Language Models: Survey (Pan et al., 2023) — https://arxiv.org/abs/2308.03188

---

## 10.04 독립 검증자 설계 (verifier-design)

- **Process Reward Model (PRM) / PRM800K** — OpenAI의 "Let's Verify Step by Step"으로, outcome supervision 대비 추론 단계별 process supervision으로 학습한 검증자가 MATH에서 78% 해결률을 달성. 공개된 80만 step-level 라벨 데이터셋 [s11].
- **LLM-as-a-Judge (MT-Bench / Chatbot Arena)** — 강한 LLM(GPT-4급)이 인간 평가자와 80% 이상 일치하면서 인간 선호도를 scalable하게 근사함을 입증. position bias, verbosity bias, self-enhancement bias 등 알려진 결함과 mitigation 정리 [s12].
- **Weak-to-Strong Generalization (OpenAI Superalignment)** — 약한 모델이 라벨링 → 강한 모델 fine-tune 시 강한 모델이 약한 supervisor보다 뛰어나게 일반화되는 현상 입증. "검증자보다 강한 에이전트"의 한계를 정량화하고 auxiliary confidence loss 같은 보정 기법 제시 [s13].
- **Best-of-N + Reward Model reranking** — N개 후보를 생성 모델이 만들고 별도 학습된 reward model이 reranking해 최종 선택하는 패턴. PRM과 결합 시 step-level reranking으로 확장 가능 [s11].

### 인용
- [s11] Let's Verify Step by Step (Lightman et al., OpenAI 2023) — https://arxiv.org/abs/2305.20050
- [s12] Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (Zheng et al., NeurIPS 2023) — https://arxiv.org/abs/2306.05685
- [s13] Weak-to-Strong Generalization (Burns et al., OpenAI 2023) — https://arxiv.org/abs/2312.09390

---

## 10.05 테스트 범위 결정 (test-scope)

- **SWE-bench (real-world GitHub issue-Pull Request 기반)** — 12개 Python 레포에서 2,294개 실제 issue를 단위 테스트로 평가하는 표준 코드 에이전트 벤치마크. 다중 파일 의존성과 실행 환경 상호작용을 포함해 "어디까지 검증할 것인가"의 표준 범위 정의 [s14].
- **TestBench (Java class-level test generation)** — LLM이 생성한 단위 테스트를 5가지 측면(구문 정확성, 컴파일, 정확성, 코드 커버리지, 결함 검출률)으로 평가하고, self-contained / full / simple context 3종 프롬프트 변형에 따른 성능 차이 분석 [s15].
- **TestEval (LeetCode 기반 Python test generation)** — 17개 LLM을 210개 Python 프로그램의 3가지 작업(전체 커버리지 / targeted line/branch 커버리지 / targeted path 커버리지)으로 평가. 테스트 깊이(전체 vs targeted)에 따른 능력 차이를 정량화 [s16].
- **컨텍스트 범위 vs 노이즈 trade-off** — TestBench 분석 결과, 너무 넓은 컨텍스트(full context)는 소형 모델에서 노이즈가 되어 성능 저하, abstract syntax tree 분석으로 추출한 simple context가 더 효과적. 검증 범위 결정 시 단순화가 도움 [s15].

### 인용
- [s14] SWE-bench (Jimenez et al., ICLR 2024) — https://arxiv.org/abs/2310.06770
- [s15] TestBench (Zhang et al., 2024) — https://arxiv.org/abs/2409.17561
- [s16] TestEval (Wang et al., Findings of NAACL 2025) — https://aclanthology.org/2025.findings-naacl.197/

---

## 10.06 완료 후 추가 행동 방지 (over-action-prevention)

- **Constitutional AI (Anthropic)** — "원칙 목록(constitution)"으로 모델 행동 범위를 명시적으로 제한하고, RLAIF로 자기 답변을 헌장 규칙에 따라 자기비평·수정하도록 훈련. 에이전트가 자기 행동의 과잉을 원칙 기반 제약으로 막는 표준 메커니즘 [s17].
- **Reason-then-Act (ReAct) 패턴** — Thought / Action / Observation 인터리빙으로 "왜 이 행동이 필요한가"를 명시적 추론하지 않으면 다음 행동을 발동하지 못하게 만듦. 불필요한 추가 행동(over-action)을 기본적으로 억제하는 표준 패턴 [s19].
- **Emergent abilities 메트릭 mirage (Schaeffer et al.)** — "emergent ability"는 nonlinear 메트릭 선택에 의해 만들어진 환영일 수 있음을 입증. 에이전트가 갑자기 emergent over-action을 보일 때 그것이 실제 능력이 아니라 메트릭 비선형성 때문일 수 있음을 경고 [s18].
- **Stop sequence + action budget** — ReAct 계열에서 "Finish" 토큰, 최대 step 수, 도구 호출 횟수 budget 같은 명시적 stop 조건으로 에이전트가 완료 후 불필요한 추가 액션을 발동하지 못하게 차단하는 표준 메커니즘 [s19].

### 인용
- [s17] Constitutional AI: Harmlessness from AI Feedback (Bai et al., Anthropic 2022) — https://arxiv.org/abs/2212.08073
- [s18] Are Emergent Abilities of Large Language Models a Mirage? (Schaeffer et al., NeurIPS 2023) — https://arxiv.org/abs/2304.15004
- [s19] ReAct: Synergizing Reasoning and Acting in Language Models (Yao et al., ICLR 2023) — https://arxiv.org/abs/2210.03629

---

## 카테고리 전체 출처 인덱스

- [s1] SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection for Generative LLMs (Manakul et al., EMNLP 2023) — https://arxiv.org/abs/2303.08896
- [s2] Ragas: Automated Evaluation of Retrieval Augmented Generation (Es et al., 2023/v2 2025) — https://arxiv.org/abs/2309.15217
- [s3] The FACTS Grounding Leaderboard (Jacovi et al., Google DeepMind 2025) — https://arxiv.org/abs/2501.03200
- [s4] A Survey on Hallucination in Large Language Models (Huang et al., ACM TOIS 2024) — https://arxiv.org/abs/2311.05232
- [s5] Language Models (Mostly) Know What They Know (Kadavath et al., Anthropic 2022) — https://arxiv.org/abs/2207.05221
- [s6] Just Ask for Calibration (Tian et al., EMNLP 2023) — https://arxiv.org/abs/2305.14975
- [s7] Conformal Language Modeling (Quach et al., ICLR 2024) — https://arxiv.org/abs/2306.10193
- [s8] Self-Refine: Iterative Refinement with Self-Feedback (Madaan et al., NeurIPS 2023) — https://arxiv.org/abs/2303.17651
- [s9] Large Language Models Cannot Self-Correct Reasoning Yet (Huang et al., ICLR 2024) — https://arxiv.org/abs/2310.01798
- [s10] Automatically Correcting Large Language Models: Surveying the landscape of diverse self-correction strategies (Pan et al., 2023) — https://arxiv.org/abs/2308.03188
- [s11] Let's Verify Step by Step (Lightman et al., OpenAI 2023) — https://arxiv.org/abs/2305.20050
- [s12] Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (Zheng et al., NeurIPS 2023) — https://arxiv.org/abs/2306.05685
- [s13] Weak-to-Strong Generalization: Eliciting Strong Capabilities With Weak Supervision (Burns et al., OpenAI 2023) — https://arxiv.org/abs/2312.09390
- [s14] SWE-bench: Can Language Models Resolve Real-World GitHub Issues? (Jimenez et al., ICLR 2024) — https://arxiv.org/abs/2310.06770
- [s15] TestBench: Evaluating Class-Level Test Case Generation Capability of LLMs (Zhang et al., 2024) — https://arxiv.org/abs/2409.17561
- [s16] TestEval: Benchmarking Large Language Models for Test Case Generation (Wang et al., Findings of NAACL 2025) — https://aclanthology.org/2025.findings-naacl.197/
- [s17] Constitutional AI: Harmlessness from AI Feedback (Bai et al., Anthropic 2022) — https://arxiv.org/abs/2212.08073
- [s18] Are Emergent Abilities of Large Language Models a Mirage? (Schaeffer et al., NeurIPS 2023) — https://arxiv.org/abs/2304.15004
- [s19] ReAct: Synergizing Reasoning and Acting in Language Models (Yao et al., ICLR 2023) — https://arxiv.org/abs/2210.03629
