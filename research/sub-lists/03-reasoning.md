# 03 추론 하위 리스트

> 1차 카테고리 03 추론의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.
> 본 카테고리는 LLM의 추론 품질과 추론 비용을 동시에 제어하기 위한 5개 축으로 구성됩니다.

## 03.01 추론 방식 선택
- **CoT 대비 Tree/Graph-of-Thought의 정확도/비용 비교**: Game of 24에서 GPT-4 + CoT 4% vs Tree of Thoughts 74%, Creative Writing/Mini Crosswords에서도 ToT가 일관되게 우세 — 후속 비교의 표준 baseline [s1, s2]
- **Zero-shot "Let's think step by step" CoT**: 별도 few-shot 예시 없이도 MultiArith 17.7→78.7%, GSM8K 10.4→40.7%로 끌어올린 Zero-Shot-CoT는 "few-shot CoT vs zero-shot CoT vs 즉답" 비교의 출발점 [s3]
- **Self-Consistency 디코딩으로 정확도–비용 곡선 이동**: 단일 greedy 경로 대신 N개 샘플 후 다수결로 GSM8K +17.9%, SVAMP +11.0%, AQuA +12.2%를 얻는 ICLR 2023 기법 — 동일 정확도에 필요한 "샘플 수"가 곧 추론 비용을 결정 [s4]
- **Self-Refine (generator + critic + refiner 자기 루프)**: 같은 LLM이 자기 출력에 피드백을 주며 반복 개선해 7개 작업에서 평균 ~20% 절대 성능 향상. "한 번에 끝낼지 vs 피드백 루프를 돌릴지"의 표준 trade-off [s5]
- **ReAct: 추론 + 도구/검색 인터리브**: CoT의 환각을 외부 Wikipedia API로 보정하고 ALFWorld +34%, WebShop +10% 성공률을 얻은 ICLR 2023 기법 — "내부 추론만 vs 외부 도구 인터리브" 선택의 기준 [s6]
- **o1/Journey Learning 패러다임**: OpenAI o1의 긴 hidden 사고를 327개 학습 샘플만으로 부분 재현, MATH에서 supervised baseline 대비 +8%. "단순 CoT vs o1-style long thought" 분기를 촉발한 사건 [s7]

### 인용
- [s1] Chain-of-Thought Prompting Elicits Reasoning in Large Language Models — https://arxiv.org/abs/2201.11903
- [s2] Tree of Thoughts: Deliberate Problem Solving with Large Language Models — https://arxiv.org/abs/2305.10601
- [s3] Large Language Models are Zero-Shot Reasoners — https://arxiv.org/abs/2205.11916
- [s4] Self-Consistency Improves Chain of Thought Reasoning in Language Models — https://arxiv.org/abs/2203.11171
- [s5] Self-Refine: Iterative Refinement with Self-Feedback — https://arxiv.org/abs/2303.17651
- [s6] ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629
- [s7] O1 Replication Journey: A Strategic Progress Report -- Part 1 — https://arxiv.org/abs/2410.18982

---

## 03.02 추론 예산 배분
- **Prompt에 token budget 주입 (TALE/Token-Budget-Aware CoT)**: "X 토큰 이내로 답하라"는 한 줄 추가로 CoT 길이를 대폭 압축, 정확도 손실은 적음. 문제 난이도별 동적 budget 할당 프레임워크 [s8]
- **Budget-aware 평가로 strategy 우열 재해석**: 단순 정확도 비교가 아닌 동일 compute budget에서 Self-Consistency가 복잡한 multi-agent debate/Reflexion을 종종 앞질러, 단순 baseline이 놓치던 budget 곡선을 정면 검증 [s9]
- **Control token 기반 학습형 budget 적응 (BudgetThinker)**: 추론 중 주기적으로 "남은 budget"을 알리는 control token을 삽입하고 SFT + curriculum RL로 정확도와 budget 준수 동시 최적화 [s10]
- **Sleep-time compute로 budget 시점을 테스트 이전으로 이동**: 쿼리 도착 전 context에 대해 미리 사고를 끝내 두어 Stateful GSM-Symbolic/AIME에서 같은 정확도에 필요한 테스트 시점 compute를 ~5x 절감. 쿼리 예측 가능성이 효과를 결정 [s11]

### 인용
- [s8] Token-Budget-Aware LLM Reasoning — https://arxiv.org/abs/2412.18547
- [s9] Reasoning in Token Economies: Budget-Aware Evaluation of LLM Reasoning Strategies — https://arxiv.org/abs/2406.06461
- [s10] BudgetThinker: Empowering Budget-aware LLM Reasoning with Control Tokens — https://arxiv.org/abs/2508.17196
- [s11] Sleep-time Compute: Beyond Inference Scaling at Test-time — https://arxiv.org/abs/2504.13171

---

## 03.03 탐색과 즉답의 선택
- **System 1 vs System 2 스펙트럼 정렬**: 동일 모델을 산술·상징 추론은 System 2(분석적 CoT), 상식 추론은 System 1(직관 즉답) 정렬 데이터로 학습시키면 정확도–효율 trade-off가 작업별로 달라짐. 응답 엔트로피로 두 모형을 라우팅해 추가 학습 없이 거의 모든 벤치마크에서 최고 성능 달성 [s12]
- **Route-To-Reason: (모델 × 추론 전략) 동적 라우팅**: 작업 난이도와 budget 제약 안에서 7개 오픈소스 모델 × 4개 추론 전략(즉답/CoT/Self-Consistency/...) 중 매 쿼리마다 최적 조합을 선택, 최강 단일 모델 대비 정확도는 더 높이고 토큰은 60% 이상 절감 [s13]
- **ReAct 패턴을 검색 vs 즉답 라우팅의 출발점으로 사용**: CoT만으로는 환각이 누적될 때 외부 검색/도구 호출을 끼워 넣어 multi-hop QA 정확도와 해석가능성을 동시에 회복 — 즉답이 안 되는 영역을 탐색으로 분기하는 표준 baseline [s6]

### 인용
- [s12] Reasoning on a Spectrum: Aligning LLMs to System 1 and System 2 Thinking — https://arxiv.org/abs/2502.12470
- [s13] Route to Reason: Adaptive Routing for LLM and Reasoning Strategy Selection — https://arxiv.org/abs/2505.19435
- [s6] ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629

---

## 03.04 과추론·반복 억제
- **o1 계열 overthinking 현상의 정량 측정**: GSM8K/MATH500/GPQA/AIME에서 "2+3=?" 수준의 단순 문제에도 o1-like 모델이 수천 토큰을 쓰며 정확도는 동일함을 보임. 결과/과정 양면의 효율 지표와 self-training 기반 억제 기법 제안 [s14]
- **Stop Overthinking Survey의 3축 분류**: 효율 추론 연구를 (1) 모델 기반 축소, (2) 출력/추론 단계 동적 축소, (3) 입력 프롬프트 제어(난이도·길이 hint)로 분류한 TMLR 2025 표준 분류 체계와 awesome-list [s15]
- **Concise CoT(CCoT)**: "Be concise" 한 줄 추가로 GPT-3.5/4 응답을 48.7% 단축, MCQA 정확도는 거의 유지 — 단, 수학에서는 GPT-3.5 정확도 -27.69%로 작업 의존성이 큼 [s16]
- **수렴 시점 기준 조기 종료 (Answer Convergence)**: 수학 추론에서 모델이 추론의 약 60% 지점에서 이미 최종 답에 수렴함을 측정, 답 일치성 기반 조기 종료·종료 신호 증폭·내부 활성화 기반 종료 3가지 추론 시간 효율화 전략 [s17]
- **Inverse Scaling in Test-Time Compute**: LRM에서 추론을 길게 할수록 정확도가 떨어지는 5가지 실패 모드(distraction, framing overfit, spurious shift, focus 손실, 안전 행위 증폭)를 실증 — "더 길게 = 더 정확" 가정을 깨는 표준 반례 [s18]

### 인용
- [s14] Do NOT Think That Much for 2+3=? On the Overthinking of o1-Like LLMs — https://arxiv.org/abs/2412.21187
- [s15] Stop Overthinking: A Survey on Efficient Reasoning for Large Language Models — https://arxiv.org/abs/2503.16419
- [s16] The Benefits of a Concise Chain of Thought on Problem-Solving in Large Language Models — https://arxiv.org/abs/2401.05618
- [s17] Answer Convergence as a Signal for Early Stopping in Reasoning — https://arxiv.org/abs/2506.02536
- [s18] Inverse Scaling in Test-Time Compute — https://arxiv.org/abs/2507.14417

---

## 03.05 중단·완료 시점 판단
- **REFRAIN: SW-UCB bandit으로 종료 임계값 자동 조절**: 학습 없이 reflective redundancy 검출기와 sliding-window UCB 컨트롤러로 4개 벤치마크·2개 모델에서 토큰 20–55% 절감 + 정확도 유지/향상. "when to stop"을 test-time scaling의 새 축으로 명시 [s19]
- **MiCP: Multi-turn reasoning용 Conformal Prediction**: adaptive RAG/ReAct 같은 multi-turn 파이프라인에 턴별 error budget을 분배해 coverage 보장을 유지하면서 조기 종료. heuristic 종료·고정 턴 budget의 보장 부재 문제를 정형화 [s20]
- **답 일치성(answer consistency)을 외부 종료 신호로 사용**: CoT 어느 시점부터 답이 안정되는지를 답 일치성으로 감지해 종료 — 외부 신호 기반 조기 종료의 가장 단순·직접적인 사례 [s17]
- **Sleep-time compute로 종료 시점을 테스트 이전으로 이동**: 사용자 쿼리가 예측 가능할 때 sleep 단계에서 사고를 미리 끝내 두면, 테스트 시점 추론은 사실상 중단해도 정확도가 유지됨. 종료 시점의 가장 극단적 형태 [s11]

### 인용
- [s19] Stop When Enough: Adaptive Early-Stopping for Chain-of-Thought Reasoning — https://arxiv.org/abs/2510.10103
- [s20] Adaptive Stopping for Multi-Turn LLM Reasoning — https://arxiv.org/abs/2604.01413
- [s17] Answer Convergence as a Signal for Early Stopping in Reasoning — https://arxiv.org/abs/2506.02536
- [s11] Sleep-time Compute: Beyond Inference Scaling at Test-time — https://arxiv.org/abs/2504.13171

---

## 카테고리 전체 출처 인덱스
- [s1] Chain-of-Thought Prompting Elicits Reasoning in Large Language Models — https://arxiv.org/abs/2201.11903
- [s2] Tree of Thoughts: Deliberate Problem Solving with Large Language Models — https://arxiv.org/abs/2305.10601
- [s3] Large Language Models are Zero-Shot Reasoners — https://arxiv.org/abs/2205.11916
- [s4] Self-Consistency Improves Chain of Thought Reasoning in Language Models — https://arxiv.org/abs/2203.11171
- [s5] Self-Refine: Iterative Refinement with Self-Feedback — https://arxiv.org/abs/2303.17651
- [s6] ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629
- [s7] O1 Replication Journey: A Strategic Progress Report -- Part 1 — https://arxiv.org/abs/2410.18982
- [s8] Token-Budget-Aware LLM Reasoning — https://arxiv.org/abs/2412.18547
- [s9] Reasoning in Token Economies: Budget-Aware Evaluation of LLM Reasoning Strategies — https://arxiv.org/abs/2406.06461
- [s10] BudgetThinker: Empowering Budget-aware LLM Reasoning with Control Tokens — https://arxiv.org/abs/2508.17196
- [s11] Sleep-time Compute: Beyond Inference Scaling at Test-time — https://arxiv.org/abs/2504.13171
- [s12] Reasoning on a Spectrum: Aligning LLMs to System 1 and System 2 Thinking — https://arxiv.org/abs/2502.12470
- [s13] Route to Reason: Adaptive Routing for LLM and Reasoning Strategy Selection — https://arxiv.org/abs/2505.19435
- [s14] Do NOT Think That Much for 2+3=? On the Overthinking of o1-Like LLMs — https://arxiv.org/abs/2412.21187
- [s15] Stop Overthinking: A Survey on Efficient Reasoning for Large Language Models — https://arxiv.org/abs/2503.16419
- [s16] The Benefits of a Concise Chain of Thought on Problem-Solving in Large Language Models — https://arxiv.org/abs/2401.05618
- [s17] Answer Convergence as a Signal for Early Stopping in Reasoning — https://arxiv.org/abs/2506.02536
- [s18] Inverse Scaling in Test-Time Compute — https://arxiv.org/abs/2507.14417
- [s19] Stop When Enough: Adaptive Early-Stopping for Chain-of-Thought Reasoning — https://arxiv.org/abs/2510.10103
- [s20] Adaptive Stopping for Multi-Turn LLM Reasoning — https://arxiv.org/abs/2604.01413
