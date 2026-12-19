# 16 평가 하위 리스트

> 1차 카테고리 16 평가의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.

## 16.01 작업 성공 기준 설계

- **SWE-bench의 FAIL_TO_PASS/PASS_TO_PASS 이중 테스트 기준**: 이슈가 실제로 해결되었는지(FAIL_TO_PASS)와 회귀가 발생하지 않았는지(PASS_TO_PASS)를 단위 테스트 통과로 동시에 판정하는 실세계 표준 사례 [s1]
- **tau-bench의 데이터베이스 상태 기반 성공 판정**: 단순한 출력 비교가 아닌 외부 상태(데이터베이스) 변화를 성공 기준으로 삼는 다중 턴 대화 에이전트 평가의 정교한 사례 [s2]
- **SWE-bench Verified의 4단계 인간 주석 라벨 체계**: 문제 명세(0-3)와 평가 테스트 타당성(0-3)을 분리하여 인간 주석자가 라벨링하고, 보수적 앙상블로 필터링하는 절차적 정례 [s3]
- **작업 난이도 라벨링 표준화**: SWE-bench Verified의 <15분 / 15분-1시간 / 1-4시간 / >4시간 4단계 난이도 측정과 METR의 시간 지평 측정 — 난이도를 시간으로 정규화하는 표준 [s3, s4]
- **pass^k 메트릭으로 보는 신뢰성**: k번의 독립 시행 중 k번 모두 성공할 확률로 에이전트의 행동 일관성을 측정 — 단순 성공률이 놓치는 신뢰성 차원을 드러냄 [s2]

### 인용
- [s1] Jimenez et al., "SWE-bench: Can Language Models Resolve Real-World GitHub Issues?" — https://arxiv.org/abs/2310.06770
- [s2] Yao et al., "τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains" — https://arxiv.org/abs/2406.12045
- [s3] Chowdhury et al., "Introducing SWE-bench Verified" — https://openai.com/index/introducing-swe-bench-verified/

---

## 16.02 정확성·완결성 측정

- **HumanEval의 pass@k 메트릭 표준화**: docstring에서 함수 본문을 합성하고 사전 정의된 단위 테스트로 기능적 정확성을 측정. 100개 샘플 중 하나라도 통과하면 성공으로 간주하여 **잠재적 능력**을 측정하는 패러다임 확립 [s4]
- **MMLU-Pro의 측정 노이즈 통제**: 선택지를 4개에서 10개로 확장해 무작위 정답 확률을 10%로 낮추고, 24개 프롬프트 스타일로 모델 점수의 변동을 측정해 **평가 도구의 강건성 자체를 측정** [s5]
- **RewardBench로 본 측정 도구의 메타-평가**: 보상 모델이라는 평가자 자체의 정확성을 별도로 측정하는 메타-평가 체계 — RLHF 기반 에이전트의 품질 상한을 결정하는 핵심 [s6]
- **PRM800K와 과정 감독**: 단순한 결과 정확성뿐 아니라 단계별 정확성을 측정하는 과정 감독이 결과 감독을 MATH에서 78% 해결로 능가 — **"왜 성공했는가"**를 측정하는 도구 [s7]
- **데이터 큐레이션이 측정에 미치는 영향**: MMLU-Pro가 trivial/noisy한 질문을 제거해 정확도 분포가 16-33% 하락한 사례 — **측정 대상의 데이터 품질이 능력 측정을 좌우** [s5]

### 인용
- [s4] Chen et al., "Evaluating Large Language Models Trained on Code" — https://arxiv.org/abs/2107.03374
- [s5] Wang et al., "MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark" — https://arxiv.org/abs/2406.01574
- [s6] Lambert et al., "RewardBench: Evaluating Reward Models for Language Modeling" — https://arxiv.org/abs/2403.13787
- [s7] Lightman et al., "Let's Verify Step by Step" — https://arxiv.org/abs/2305.20050

---

## 16.03 효율성과 정확성의 동시 평가

- **Snell 등의 compute-optimal 스케일링**: 프롬프트 난이도에 따라 추론 시 컴퓨트를 적응적으로 할당해 best-of-N 대비 4배 효율적이며, 14배 작은 모델이 14배 큰 모델을 능가 — **정확성-컴퓨트 Pareto frontier**의 정량화 [s8]
- **HELM의 7메트릭 표준화**: 7가지 메트릭(정확성, 보정, 강건성, 공정성, 편향, 독성, 효율성) × 16개 시나리오 × 30개 모델을 표준 조건에서 평가 — **효율성을 정확성과 동등한 메트릭으로 격상** [s9]
- **FLOPs-matched 비교의 표준화**: 사전 학습 비용과 추론 비용을 명시적으로 매칭해 자원 제약 하에서의 에이전트 운영 가능성 평가 [s8]
- **다차원 트레이드오프의 시각화**: HELM 리더보드는 정확성 × 효율성 점 분포, 시나리오별 메트릭 트레이드오프, 모델 간 비교의 다차원 시각화를 도입 [s9]
- **METR의 시간 지평 = 자원-능력 정량화**: 작업을 완료하는 데 필요한 인간 시간을 자원(컴퓨트) 기준으로 삼아 능력 측정 — **자원 대비 능력의 정량화** [s10, s11]

### 인용
- [s8] Snell et al., "Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters" — https://arxiv.org/abs/2408.03314
- [s9] Liang et al., "Holistic Evaluation of Language Models (HELM)" — https://arxiv.org/abs/2211.09110
- [s10] Kwa et al., "Measuring AI Ability to Complete Long Software Tasks" — https://arxiv.org/abs/2503.14499
- [s11] METR, "Task-Completion Time Horizons of Frontier AI Models" — https://metr.org/time-horizons/

---

## 16.04 장기 작업 벤치마크

- **GAIA의 다단계 다중 모달리티 작업**: 추론 + 웹 브라우징 + 도구 사용의 결합으로 인간 92% vs GPT-4 15%의 격차를 측정. **다단계 작업의 자동 채점 가능성**이 벤치마크 실용성의 핵심 [s12]
- **WebArena의 현실적 웹사이트 환경**: 전자 상거래/소셜 포럼/협업 SW/콘텐츠 관리의 4개 도메인에서 GPT-4 에이전트 14.41% vs 인간 78.24% — **장기 작업의 어려운 본질**을 정량화 [s13]
- **METR의 50%-time horizon 메트릭**: 작업을 인간 완료 시간으로 정규화해 모델의 장기 능력을 측정. 2019년 이후 약 7개월마다 두 배씩 증가 — **시간 축에서의 능력 진화** 측정 [s10]
- **RE-Bench/HCAST/신규 작업 풀의 구성**: 자동 평가 가능한 명확한 성공 기준을 가진 작업들로 구성된 METR의 표준 작업 풀 [s10, s11]
- **장기 작업의 "작업" 정의**: 독립적인 조각으로 자를 수 없는 응집력 있고 자체 완결적인 작업 단위. 1시간짜리 작업 1000번 ≠ 1000시간 작업 — **진정한 "긴 작업"의 종속성 구조** [s11]
- **도메인별 시간 지평의 불균등성**: SWE/ML/보안에서 7개월 두 배 추세가 일반화되지만 절대 값은 도메인마다 다름 — **AI 능력의 jagged 특성** [s11]

### 인용
- [s10] Kwa et al., "Measuring AI Ability to Complete Long Software Tasks" — https://arxiv.org/abs/2503.14499
- [s11] METR, "Task-Completion Time Horizons of Frontier AI Models" — https://metr.org/time-horizons/
- [s12] Mialon et al., "GAIA: a benchmark for General AI Assistants" — https://arxiv.org/abs/2311.12983
- [s13] Zhou et al., "WebArena: A Realistic Web Environment for Building Autonomous Agents" — https://arxiv.org/abs/2307.13854

---

## 16.05 실제 사용자 작업 평가

- **Arena AI(구 LMSYS Chatbot Arena)의 인간 선호도 Elo**: 사용자가 두 모델 응답을 비교 투표해 모델 순위 산출. 700M+ 대화, 82M+ 투표 데이터셋 공개 — **가장 큰 규모의 실제 사용자 평가** [s14]
- **WildBench의 자동-인간 상관관계 0.98**: 100만 개 이상 인간-챗봇 대화에서 1,024개 작업을 추출해 자동 메트릭이 인간 평가와 0.98의 상관을 달성 — **자동 평가가 인간 평가를 대체할 수 있음** 입증 [s15]
- **다중 카테고리 리더보드 (Agent Arena)**: 텍스트/코드/이미지/비전/비디오/검색/문서/에이전트 등 영역별 별도 측정. "Agent Arena: Causal Evaluation of Agents in the Real World"에서 단순 응답이 아닌 **실제 결과**로 평가 [s14]
- **AutoEval과 인간 투표의 결합**: 인간 투표가 누적되는 동안 즉시 보정된 자동 평가 점수 제공 — **신선도와 신뢰성의 동시 확보** [s14]
- **작업 비용 정보의 통합**: Agent Leaderboard에 **작업 종류와 비용**을 함께 표시 — 실제 사용자의 의사결정에 필요한 정보 [s14]
- **Anthropic RSP의 능력 등급화 제도화**: ASL-1부터 ASL-5+까지의 명확한 능력 등급과 각 등급별 필수 평가 항목. 평가는 **개발 과정의 게이트** 역할. ARC Evals 등 외부 기관과의 협력 [s16]
- **길이 편향의 명시적 처리**: WildBench의 승자 응답이 K자 이상 길면 "slightly better/worse"를 "tie"로 변환하는 방법 — **자동 메트릭의 흔한 함정 인식** [s15]
- **사실성 조정 리더보드**: 인간 선호도와 사실적 정확성을 동시에 고려한 랭킹 — **환각 문제에 대한 자동 대응** [s14]

### 인용
- [s14] Arena AI, "Arena AI: The Official AI Ranking & LLM Leaderboard" — https://lmarena.ai/
- [s15] Lin et al., "WildBench: Benchmarking LLMs with Challenging Tasks from Real Users in the Wild" — https://arxiv.org/abs/2406.04770
- [s16] Anthropic, "Announcing Anthropic's Responsible Scaling Policy" — https://www.anthropic.com/news/anthropics-responsible-scaling-policy

---

## 카테고리 전체 출처 인덱스

- [s1] Carlos E. Jimenez et al., "SWE-bench: Can Language Models Resolve Real-World GitHub Issues?" — https://arxiv.org/abs/2310.06770
- [s2] Shunyu Yao et al., "τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains" — https://arxiv.org/abs/2406.12045
- [s3] Neil Chowdhury et al., "Introducing SWE-bench Verified" — https://openai.com/index/introducing-swe-bench-verified/
- [s4] Mark Chen et al., "Evaluating Large Language Models Trained on Code" (HumanEval/Codex) — https://arxiv.org/abs/2107.03374
- [s5] Yubo Wang et al., "MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark" — https://arxiv.org/abs/2406.01574
- [s6] Nathan Lambert et al., "RewardBench: Evaluating Reward Models for Language Modeling" — https://arxiv.org/abs/2403.13787
- [s7] Hunter Lightman et al., "Let's Verify Step by Step" (PRM800K) — https://arxiv.org/abs/2305.20050
- [s8] Charlie Snell et al., "Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters" — https://arxiv.org/abs/2408.03314
- [s9] Percy Liang et al., "Holistic Evaluation of Language Models (HELM)" — https://arxiv.org/abs/2211.09110
- [s10] Thomas Kwa et al., "Measuring AI Ability to Complete Long Software Tasks" (METR) — https://arxiv.org/abs/2503.14499
- [s11] METR, "Task-Completion Time Horizons of Frontier AI Models" — https://metr.org/time-horizons/
- [s12] Grégoire Mialon et al., "GAIA: a benchmark for General AI Assistants" — https://arxiv.org/abs/2311.12983
- [s13] Shuyan Zhou et al., "WebArena: A Realistic Web Environment for Building Autonomous Agents" — https://arxiv.org/abs/2307.13854
- [s14] Arena AI, "Arena AI: The Official AI Ranking & LLM Leaderboard" (formerly LMSYS Chatbot Arena) — https://lmarena.ai/
- [s15] Bill Yuchen Lin et al., "WildBench: Benchmarking LLMs with Challenging Tasks from Real Users in the Wild" — https://arxiv.org/abs/2406.04770
- [s16] Anthropic, "Announcing Anthropic's Responsible Scaling Policy" — https://www.anthropic.com/news/anthropics-responsible-scaling-policy
