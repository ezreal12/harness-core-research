# 09 품질 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 09 품질(Quality assurance)의 2차 주제 8개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 09.01 정답에 다가 확인 (Near-Miss Detection)

### 2025-2026 트렌드
- Rabinovich et al. (arXiv:2603.29665, GEM@ACL2026, 2026): near-miss / latent policy failure 개념 정식 도입. τ²-verified Airlines 벤치마크에서 frontier LLM 8-17% trajectory에서 발생. [s1]
- Advani (arXiv:2601.00513, Trustagent@AAAI 2026): Reasoning Integrity Score. 7-9B 소형 모델의 50-69% 정답에 결함 reasoning이 포함된다을 10,734 trace 분석으로 실증. [s2]
- Maharana et al. (arXiv:2504.06581, 2025): LLM이 95% 정확도로 RA를 진단하지만 의사가 평가한 reasoning 중 68%가 잘못. [s3]
- Lim et al. (H-DDx, GenAI4Health@NeurIPS 2025, arXiv:2510.03700): ICD-10 계층 구조에 매핑해 DDx flat metric이 놓치는 clinically meaningful near-miss를 탐지. [s4]
- Yang et al. (RadSEM, arXiv:2606.17062, 2026): atomic finding 문장 분리 + contradiction-aware matching으로 부분 점수. SSREE에서 Kendall tau_b=0.957. [s5]

### 연구 프로젝트 후보
- **A1. NearMiss-Audit**: LLM 에이전트 trajectory의 잠재 정책 실패 검출 오픈 라이브러리. 4-8개월. RATIONALE: Rabinovich 8-17% 잠재 실패 실증했지만 도메인 일반화·severity grading·pluggable verifier 미공개. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. AnswerProximity-Bench**: 4,000쌍 × 8도메인 × 5축(semantic/structural/factual/entailment/severity) × 12 LLM-judge × 5 reward model 정량 비교 표준. 6-10개월. RATIONALE: cross-domain answer-proximity 평가 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Rabinovich et al., 2026. Near-Miss (GEM@ACL2026). — https://arxiv.org/abs/2603.29665
- [s2] Advani, 2026. AAAI TrustAgent. — https://arxiv.org/abs/2601.00513
- [s3] Maharana et al., 2025. Right Prediction, Wrong Reasoning. — https://arxiv.org/abs/2504.06581
- [s4] Lim et al., 2025. H-DDx (NeurIPS 2025). — https://arxiv.org/abs/2510.03700
- [s5] Yang et al., 2026. RadSEM. — https://arxiv.org/abs/2606.17062

---

## 09.02 정확성 검증·자기 검증 (Self-Verification)

### 2025-2026 트렌드
- J1(Whitehouse et al., arXiv:2505.10320, 2025): RL로 thinking-judge를 학습. J1-Qwen-32B가 JudgeBench·RewardBench에서 state-of-the-art. [s6]
- GenPRM(Zhao et al., arXiv:2504.00891, 2025): 1.5B 모델로 GPT-4o, 7B 모델로 72B PRM 능가. [s7]
- Heimdall(Shi & Jin, arXiv:2504.10337, 2025): long-CoT verification LLM으로 62.5% → 94.5% 검증 정확도. Pessimistic Verification으로 AIME2025 54.2% → 70.0% (16× budget). [s8]
- BadJudge(Tong et al., ICLR 2025, arXiv:2503.00596): training data 1% single-token backdoor로 evaluator 점수 3배 부풀려짐. weight poisoning에서 1.5/5 → 4.9/5. [s9]
- Reasoning-based Bias Detector(Yang et al., NeurIPS 2025, arXiv:2505.17100): plug-in 모듈로 verbosity/position/bandwagon/sentiment bias 평가 정확도 평균 +18.5%. RBD-8B가 prompting baseline +12.8%, fine-tuned judge +17.2%. [s10]
- Meta-judging(Li et al., arXiv:2504.17087, 2025): JudgeBench에서 raw 대비 +15.55%, single-agent baseline 대비 +8.37% 개선. [s11]

### 연구 프로젝트 후보
- **B1. META-VERIFY**: 다중 에이전트 자기검증의 circularity·collusion을 탐지하는 verifier-of-verifier. 6-9개월. RATIONALE: Cemri et al.(arXiv 2503.13657)이 14가지 실패 모드 카탈로그화했지만 circular dependency 검출 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. CALIB-DRIFT**: 다회 rollout에서 self-verifier 보정 drift를 감지하고 재보정. 6개월. RATIONALE: Huang et al.(arXiv 2504.02902)가 ECE 누적 증가 실증했지만 자동 drift 감지 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B3. VERIFIER-BIAS-AUDIT**: 5+ bias class에 대한 reproducible 평가 하네스 + 리더보드. 9-12개월. RATIONALE: 분산된 bias class 단일 audit suite 미통합. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s6] Whitehouse et al., 2025. J1. — https://arxiv.org/abs/2505.10320
- [s7] Zhao et al., 2025. GenPRM. — https://arxiv.org/abs/2504.00891
- [s8] Shi & Jin, 2025. Heimdall. — https://arxiv.org/abs/2504.10337
- [s9] Tong et al., 2025. BadJudge (ICLR 2025). — https://arxiv.org/abs/2503.00596
- [s10] Yang et al., 2025. RBD (NeurIPS 2025). — https://arxiv.org/abs/2505.17100
- [s11] Li et al., 2025. Meta-Judging. — https://arxiv.org/abs/2504.17087

---

## 09.03 정답 탐색 자기 점검 (Self-Checkpointing During Search)

### 2025-2026 트렌드
- Self-Refine(Madaan et al., NeurIPS 2023, arXiv:2303.17651): 동일 LLM이 Generator→Feedback Provider→Refiner 순환. 7개 작업 평균 +20% 절대 향상. [s12]
- Huang et al. (ICLR 2024, arXiv:2310.01798): 외부 피드백 없는 self-correction이 reasoning에서 오히려 성능 저하 가능. 자기수정 루프는 외부 검증자/도구가 필수. [s13]
- Process-based Self-Rewarding(Zhang et al., arXiv:2503.03746, 2025): long-thought reasoning + step-wise preference optimization 결합. [s14]
- Tree Search for LM Agents(Koh et al., ICLR 2024 v4 2026, arXiv:2407.01476): VisualWebArena GPT-4o agent +39.7% 상대 향상. [s15]
- PACER(Zhang et al., arXiv:2602.02828, 2026): consensus packet으로 multi-trace peer-review. 256-sample majority voting과 동등한 정확도를 단일 revision step으로 달성. [s16]
- WebVoyager(2024): 매 step fresh screenshot 강제 캡처. [s17]

### 연구 프로젝트 후보
- **C1. REFLECTOR**: 자기수정 루프가 도움/해침을 정확히 결정하는 calibrate된 trigger. 5-8개월. RATIONALE: Advani 결과는 meta-cognitive self-critique가 small model에서 d=-0.14~-0.33 해로움. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. MIDTRAJ-AUDIT**: tool-using trajectory에 step-level verifier를 pluggable middleware로 주입. 6-9개월. RATIONALE: pluggable verifier middleware 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s12] Madaan et al., 2023. Self-Refine. — https://arxiv.org/abs/2303.17651
- [s13] Huang et al., 2024. LLMs Cannot Self-Correct (ICLR 2024). — https://arxiv.org/abs/2310.01798
- [s14] Zhang et al., 2025. Process-based Self-Rewarding. — https://arxiv.org/abs/2503.03746
- [s15] Koh et al., 2024 (v4 2026). Tree Search for LM Agents. — https://arxiv.org/abs/2407.01476
- [s16] Zhang et al., 2026. PACER. — https://arxiv.org/abs/2602.02828
- [s17] WebVoyager. — https://arxiv.org/abs/2401.13919

---

## 09.04 정답 근접 판단 (Answer Proximity Judgment)

### 2025-2026 트렌드
- H-DDx(Lim et al., GenAI4Health@NeurIPS 2025, arXiv:2510.03700): ICD-10 계층 partial-credit. [s4]
- RadSEM(Yang et al., arXiv:2606.17062, 2026): atomic finding + contradiction-aware matching. [s5]
- Object Aligner(arXiv:2607.01972, 2026): Weisfeiler-Leman identifier bijection deterministic tree/graph partial-credit scoring. GEPA prompt optimization primitive. [s18]
- SLMEval(Daynauth et al., arXiv:2505.16003, 2025): entropy-based calibration. [s19]
- BERTScore(Zhang et al., 2020): embedding-based proximity metric. monotone semantic similarity의 partial surrogate. [s20]

### 연구 프로젝트 후보
- **D1. HAPM**: cross-domain Hierarchical Answer Proximity Metric 표준화 (8개 도메인 × 5축 × 12 LLM-judge × 5 reward model). 6-10개월. RATIONALE: cross-domain proximity 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. PARTIAL-CREDIT-BENCH**: long-form 답변 atomic-fact 부분 점수 benchmark. 8-12개월. RATIONALE: cross-domain atomic-fact decomposition benchmark 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s18] Object Aligner (2026). — https://arxiv.org/abs/2607.01972
- [s19] Daynauth et al., 2025. SLMEval. — https://arxiv.org/abs/2505.16003
- [s20] Zhang et al., 2020. BERTScore. — https://arxiv.org/abs/1904.09675

---

## 09.05 테스트 생성 (Test Generation)

### 2025-2026 트렌드
- TestBench(Zhang et al., arXiv:2409.17561, 2024): 108 Java 프로그램 × 5측면 평가 (syntactic/compilation/correctness/coverage/defect detection). [s21]
- TestEval(Wang et al., NAACL 2025): 17개 LLM × 210개 Python 프로그램 3개 작업 평가. [s22]
- SWE-bench Verified(Jimenez et al., ICLR 2024, arXiv:2310.06770): FAIL_TO_PASS/PASS_TO_PASS 이중 테스트 기준. [s23]
- FoVer(ACL 2026 Findings): Lean/Z3로 PRM 학습 데이터 합성. formal verification × LLM 결합. [s24]
- OpenComputer(Wei et al., 2026): 33개 desktop 앱 × 1,000 auditable partial-credit task. [s25]

### 연구 프로젝트 후보
- **E1. ADAPT-TESTGEN**: 변경된 코드에 대해 자동 회귀 테스트 재생성 라이브러리. 4-7개월. RATIONALE: SWE-bench Verified 데이터셋은 정적, 변경 감지→회귀 테스트 재생성 자동화 OSS 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: CodiumAI/Qodana/Diffblue Cover.
- **E2. PROPERTY-FUZZ-LLM**: LLM이 생성한 property-based test의 mutant kill rate·false positive rate·edge coverage 측정 benchmark. 6-10개월. RATIONALE: LLM 생성 property의 quality 측정 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E3. ADVERSARIAL-AGENT-TESTGEN**: LLM 에이전트 자체에 대한 adversarial test case 생성 시스템. 8-12개월. RATIONALE: agent를 "test"하는 도구 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s21] Zhang et al., 2024. TestBench. — https://arxiv.org/abs/2409.17561
- [s22] Wang et al., NAACL 2025. TestEval. — https://arxiv.org/abs/2410.00752
- [s23] Jimenez et al., 2024. SWE-bench. — https://arxiv.org/abs/2310.06770
- [s24] FoVer. — https://arxiv.org/abs/2603.15831
- [s25] OpenComputer (2026). — https://arxiv.org/abs/2601.00023

---

## 09.06 완료 후 추가 행동 점검 (Post-completion Action Audit)

### 2025-2026 트렌드
- ReAct(Yao et al., ICLR 2023, arXiv:2210.03629): Thought/Action/Observation 인터리빙으로 "왜 이 행동이 필요한가"를 명시적 추론 없으면 다음 행동 발동 안 함. [s26]
- Constitutional AI(Bai et al., 2022, arXiv:2212.08073): 원칙 목록으로 모델 행동 범위 명시적 제한. RLAIF로 자기 답변을 헌장 규칙에 따라 자기비평·수정. [s27]
- Emergent Abilities Mirage(Schaeffer et al., NeurIPS 2023, arXiv:2304.15004): "emergent ability"가 nonlinear 메트릭 선택에 의해 만들어진 환영일 수 있음. [s28]
- τ²-verified Airlines(Rabinovich et al., 2026): 정책 확인 우회한 over-action을 latent failure로 정의. 8-17% trajectory. [s1]

### 연구 프로젝트 후보
- **F1. OVERACTION-DETECTOR**: trajectory에서 "이제 그만해야" 신호 학습 분류기. 5-8개월. RATIONALE: τ-bench pass^k는 k-trial 일관성 측정, single trajectory 완료-추가 행동 경계 측정 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **F2. AGENT-STOP-BUDGET**: tool-call 예산을 데이터 기반으로 자동 산정 라이브러리. 4-6개월. RATIONALE: 적정 budget 자동 산정 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s26] Yao et al., 2023. ReAct. — https://arxiv.org/abs/2210.03629
- [s27] Bai et al., 2022. Constitutional AI. — https://arxiv.org/abs/2212.08073
- [s28] Schaeffer et al., 2023. Emergent Abilities Mirage (NeurIPS 2023). — https://arxiv.org/abs/2304.15004

---

## 09.07 중복 행동 점검 (Redundant Action Detection)

### 2025-2026 트렌드
- MAST-Data(Cemri et al., arXiv:2503.13657, 2025): 14 multi-agent failure mode 중 "system design issues" 카테고리에 redundant step·repeat tool call·loop 포함. 1,600 trace. [s29]
- ReAct stop sequence + action budget: 명시적 stop 조건으로 무한 루프 차단. 의미적으로 다른 parameter로 같은 effect를 내는 hidden loop는 미탐지. [s26]
- Tree Search for LM Agents(Koh et al., 2026): best-first tree search로 explicit visited-set 유지. production agent framework는 보통 visited-set을 명시적 두지 않음. [s15]

### 연구 프로젝트 후보
- **G1. LOOP-DETECTOR**: trajectory에서 의미적 중복 action 자동 감지 라이브러리. 5-8개월. RATIONALE: hidden loop 자동 감지 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **G2. VISITED-SEMANTIC**: visited state의 embedding-based similarity cache. 6-9개월. RATIONALE: 실세계 UI/API는 미세한 변경이 잦아 exact match visited-set 무용. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s29] Cemri et al., 2025. MAST-Data. — https://arxiv.org/abs/2503.13657

---

## 09.08 실패한 행동 재시도 (Retrying Failed Actions)

### 2025-2026 트렌드
- Agentic loop의 retry: 통상 단순 try-catch 또는 max-retry budget. "왜 실패했는지" 분류 후 다른 전략 retry는 표준 아님. [s29]
- MAST 14 failure mode(Cemri et al., 2025): retry 전략을 failure mode별 매핑 표준 부재. [s29]
- J1(Whitehouse et al., 2025): verifier RL은 iterative self-correction 한계 보임. [s6]
- Heimdall pessimistic verification(2025): multi-trace 재선택으로 retry 효과. single trajectory 실패 분석 후 retry 자동화 미비. [s8]
- Process-based Self-Rewarding(Zhang et al., 2025): implicit retry이나 명시적 실패 분석-재시도 구조 아님. [s14]

### 연구 프로젝트 후보
- **H1. FAIL-AWARE-RETRY**: 실패 모드 분류 + 모드별 최적 retry 전략 선택 정책. 6-9개월. RATIONALE: MAST 14 failure mode와 retry 전략 매핑 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **H2. RETRY-BUDGET-RL**: 작업별 적정 retry budget을 RL로 산정. 5-8개월. RATIONALE: 적정 retry budget 학습 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

---

## 카테고리 전체 출처 인덱스
- [s1] Rabinovich et al., 2026. Near-Miss. — https://arxiv.org/abs/2603.29665
- [s2] Advani, 2026. AAAI TrustAgent. — https://arxiv.org/abs/2601.00513
- [s3] Maharana et al., 2025. Right Prediction, Wrong Reasoning. — https://arxiv.org/abs/2504.06581
- [s4] Lim et al., 2025. H-DDx. — https://arxiv.org/abs/2510.03700
- [s5] Yang et al., 2026. RadSEM. — https://arxiv.org/abs/2606.17062
- [s6] Whitehouse et al., 2025. J1. — https://arxiv.org/abs/2505.10320
- [s7] Zhao et al., 2025. GenPRM. — https://arxiv.org/abs/2504.00891
- [s8] Shi & Jin, 2025. Heimdall. — https://arxiv.org/abs/2504.10337
- [s9] Tong et al., 2025. BadJudge. — https://arxiv.org/abs/2503.00596
- [s10] Yang et al., 2025. RBD. — https://arxiv.org/abs/2505.17100
- [s11] Li et al., 2025. Meta-Judging. — https://arxiv.org/abs/2504.17087
- [s12] Madaan et al., 2023. Self-Refine. — https://arxiv.org/abs/2303.17651
- [s13] Huang et al., 2024. LLMs Cannot Self-Correct. — https://arxiv.org/abs/2310.01798
- [s14] Zhang et al., 2025. Process-based Self-Rewarding. — https://arxiv.org/abs/2503.03746
- [s15] Koh et al., 2024 (v4 2026). Tree Search for LM Agents. — https://arxiv.org/abs/2407.01476
- [s16] Zhang et al., 2026. PACER. — https://arxiv.org/abs/2602.02828
- [s17] WebVoyager. — https://arxiv.org/abs/2401.13919
- [s18] Object Aligner. — https://arxiv.org/abs/2607.01972
- [s19] Daynauth et al., 2025. SLMEval. — https://arxiv.org/abs/2505.16003
- [s20] Zhang et al., 2020. BERTScore. — https://arxiv.org/abs/1904.09675
- [s21] Zhang et al., 2024. TestBench. — https://arxiv.org/abs/2409.17561
- [s22] Wang et al., NAACL 2025. TestEval. — https://arxiv.org/abs/2410.00752
- [s23] Jimenez et al., 2024. SWE-bench. — https://arxiv.org/abs/2310.06770
- [s24] FoVer. — https://arxiv.org/abs/2603.15831
- [s25] OpenComputer (2026). — https://arxiv.org/abs/2601.00023
- [s26] Yao et al., 2023. ReAct. — https://arxiv.org/abs/2210.03629
- [s27] Bai et al., 2022. Constitutional AI. — https://arxiv.org/abs/2212.08073
- [s28] Schaeffer et al., 2023. Emergent Abilities Mirage. — https://arxiv.org/abs/2304.15004
- [s29] Cemri et al., 2025. MAST-Data. — https://arxiv.org/abs/2503.13657