# 14 학습 트렌드 리서치

> 1차 카테고리 14 학습의 2차 주제 4개에 대한 **2025-2026 LATEST 트렌드**와 **연구 프로젝트 후보**를 정리한 문서.
> 본 문서는 하네스 공통 기술 연구(harness-core-research) 카탈로그용으로 작성되며, 상용/제품 아이디어가 아닌 **research-oriented** 후보만 다룬다.
> 각 후보는 OSS_EXISTS / COMMERCIAL_ONLY / NO_IMPLEMENTATION으로 표시한다. 기존 OSS로 이미 구현된 동일 컨셉은 **제안 대상에서 제외**(EXCLUDE)한다.
> 모든 출처에 출판 연도·출처 URL을 명기한다.

---

## 14.01 실행 경험으로부터 개선

### 2025-2026 트렌드

1. **In-context experience replay로 폐쇄형 모델을 own weight 업데이트 없이 개선하는 패턴이 표준화**되고 있다. Voyager/ExpeL/Reflexion이 정착시킨 "skill library + 자연어 reflection" 패턴은 2025년 들어 두 가지로 분화한다: (a) **trajectory를 곧 학습 데이터로 환원**하는 self-evolving curriculum (WebRL, 2024-11 제출 / ICLR 2025) [s1], (b) **대규모 rollout 없이 자연어 반성만으로 빠르게 적응**하는 Genetic-Pareto 진화(GEPA, 2025-07 / ICLR 2026 oral) [s2]. 둘 다 **under-the-hood 학습이 아닌 in-context 메모리/프롬프트 진화**로 옮겨가는 흐름의 대표 사례다.
2. **Recursive language model (RLM)** 패턴이 등장해 "프롬프트를 모델 안으로 통째로 넣는" 한계를 넘어, LLM이 외부의 long prompt를 **재귀적으로 분할·조회**하도록 한다(arXiv:2512.24601, 2025-12 제출, Khattab 공동 저자). 이는 "경험이 곧 컨텍스트"라는 아이디어를 컨텍스트 윈도우 자체의 재구성으로 끌어올렸다.
3. **절차적 메모리(procedural memory)와 프로그래매틱 스킬 트레이싱**이 일반화 라이브러리(mem0, Letta 등 2025 OSS) 수준에서 양산되기 시작했다. 이는 Voyager의 skill library 사상이 범용 메모리 인프라로 흡수되는 신호다.
4. **Self-generated curriculum의 효율성 검증**이 강조된다. WebRL은 Llama-3.1-8B를 4.8% → 42.4%로 끌어올렸고(s1), 이는 "failure trajectory를 곧 training data로 환원"하는 흐름이 폐쇄형 모델에서도 재현 가능한지를 다음 단계 research question으로 만든다.
5. **Reward-free in-context self-improvement**에 대한 회의와 재정의가 동시에 일어난다. GEPA는 RL을 의도적으로 우회하면서도 GRPO 대비 35× 적은 rollout으로 +6%(최대 +20%)을 보였고(s2), 이는 "성공/실패 라벨이 sparse하면 자연어 반성이 더 학습 신호가 풍부하다"는 주장의 실증이다.

### 연구 프로젝트 후보 (2-4개)

#### 후보 A. **반성(retrospective) 자체를 평가하는 메타 반성 — "자기 강건성(self-grounded) 반성 품질 측정기"**

- **한 줄 설명**: 에이전트가 실패 후 작성한 자유 형식 반성 텍스트를 자동으로 채점해, "이 반성이 다음 시도에 실제로 도움이 되었는가"를 trajectory-level로 평가할 수 있는 측정 프레임워크를 만든다.
- **RATIONALE**: Reflexion·ExpeL·GEPA가 모두 "반성 = 좋음"을 가정하지만, 반성 품질을 독립적으로 평가하는 OSS 도구는 2026-08 시점 기준으로 부재. 반성이 거짓 패턴(자기 확증, 모순)을 학습하는 실패 모드는 Huang et al. 2023 ("LLMs Cannot Self-Correct Reasoning Yet")이 경고한 그 영역이다 [s3].
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION (평가 메트릭 자체가 없음).
- **RECOMMENDED_FORM**: benchmark + evaluator library (trajectory 쌍·반성 메타데이터 공개 데이터셋 + 자동 채점기).
- **SOURCE_LINKS**:
  - Huang et al., 2023/2024. Large Language Models Cannot Self-Correct Reasoning Yet. arXiv:2310.01798 (ICLR 2024) — https://arxiv.org/abs/2310.01798
  - Shinn et al., 2023. Reflexion: Language Agents with Verbal Reinforcement Learning. arXiv:2303.11366 — https://arxiv.org/abs/2303.11366
  - Agrawal et al., 2025/2026. GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning. arXiv:2507.19457 (ICLR 2026 oral) — https://arxiv.org/abs/2507.19457
  - Qi et al., 2024/2025. WebRL: Self-Evolving Online Curriculum RL for Web Agents. arXiv:2411.02337 (ICLR 2025) — https://arxiv.org/abs/2411.02337

#### 후보 B. **Cross-harness 경험 이식성 측정 — "skill library portability bench"**

- **한 줄 설명**: 한 하네스(Voyager/OS-Copilot/ReAct)에서 축적한 skill/insight를 별도 하네스(DSPy/LangChain/AutoGen)로 옮겨도 **재생 가능**한지를 정량 측정하는 벤치마크 프로토콜을 설계한다.
- **RATIONALE**: 경험 축적이 harness-specific 자료구조(스킬 라이브러리, episodic buffer, slot memory)에 갇혀 있어 cross-harness 일반화가 측정되지 않는다. 본 프로젝트의 Pi/Hermes baseline 차원과 직접 맞물리는 연구 질문이다.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION (cross-harness portability 평가 인프라 부재).
- **RECOMMENDED_FORM**: cross-harness benchmark (3-4개 하네스 × 동일 task 세트 × skill export/import 어댑터).
- **SOURCE_LINKS**:
  - Wang et al., 2023. Voyager. arXiv:2305.16291 — https://arxiv.org/abs/2305.16291
  - Wu et al., 2024. OS-Copilot / FRIDAY. arXiv:2402.07456 — https://arxiv.org/abs/2402.07456
  - Khattab et al., 2024/2026. DSPy framework — https://dspy.ai/
  - Zhang, Kraska, Khattab, 2025-12/2026-05. Recursive Language Models. arXiv:2512.24601 — https://arxiv.org/abs/2512.24601

#### 후보 C. **실패 trajectory를 학습 데이터로 환원할 때의 안전성(c) — "anti-pattern memorization firewall"**

- **한 줄 설명**: WebRL 식 self-evolving curriculum이 **prompt injection / 부적절 행동 패턴**을 학습 데이터로 흡수하지 못하도록, trajectory를 학습 자원으로 승격하기 전에 한 번 더 거르는 반사 필터를 만든다.
- **RATIONALE**: WebRL·AFlow·GEPA는 trajectory를 그대로 미래의 학습 신호로 환원한다. 그러나 기존 2025-2026 시점까지 OSS에서 trajectory-환원 단계의 "안전 등급"을 판정하는 별도 필터는 부재. Prompt injection 공격 표면은 ASPI 2026 보고로 확대된 상태라(s4) 특히 중요.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: 시뮬레이션 환경 + 필터 library + 안전 등급 라벨링 프로토콜 (audit-grade).
- **SOURCE_LINKS**:
  - Sehwag et al., 2026. ASPI: Seeking Ambiguity Clarification Amplifies Prompt Injection. arXiv:2605.17324 — https://arxiv.org/abs/2605.17324
  - Qi et al., 2024/2025. WebRL. arXiv:2411.02337 — https://arxiv.org/abs/2411.02337
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Cemri et al., 2025/2025. Why Do Multi-Agent LLM Systems Fail? (MAST-Data). arXiv:2503.13657 — https://arxiv.org/abs/2503.13657

#### 후보 D. **Recursive experience compression — "long memory at bounded cost"**

- **한 줄 설명**: long-running trajectory(예: 100+ step)를 누적된 skills/insight로 손실 압축해 다음 세션에 **일정 토큰 예산 안에서** 회상 가능하도록 하는 온디스크 절약형 procedural memory 인덱서를 만든다.
- **RATIONALE**: 기존 ExpeL, Reflexion, Voyager는 episodic memory를 텍스트 그대로 누적해 매 세션 컨텍스트가 폭증한다. "어떤 패치만 남기고 원본 trajectory는 인덱싱"하는 절약형 구조는 RLM(arXiv:2512.24601)의 spirit와도 일치하지만, RLM은 컨텍스트 윈도우 문제만 다루고 누적 메모리 문제는 다룰 여지가 있다.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: 알고리즘 논문 + 참조 구현 + 압축률-회상 정확도 trade-off 곡선.
- **SOURCE_LINKS**:
  - Zhao et al., 2023/2024. ExpeL: LLM Agents Are Experiential Learners. arXiv:2308.10144 (AAAI-24) — https://arxiv.org/abs/2308.10144
  - Shinn et al., 2023. Reflexion. arXiv:2303.11366 — https://arxiv.org/abs/2303.11366
  - Wang et al., 2023. Voyager. arXiv:2305.16291 — https://arxiv.org/abs/2305.16291
  - Zhang, Kraska, Khattab, 2025-12/2026-05. RLM. arXiv:2512.24601 — https://arxiv.org/abs/2512.24601

### 카테고리 14.01 인용

- [s1] Qi et al., 2024/2025. WebRL. arXiv:2411.02337 — https://arxiv.org/abs/2411.02337
- [s2] Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
- [s3] Huang et al., 2023/2024. LLMs Cannot Self-Correct Reasoning Yet. arXiv:2310.01798 — https://arxiv.org/abs/2310.01798
- [s4] Sehwag et al., 2026. ASPI. arXiv:2605.17324 — https://arxiv.org/abs/2605.17324

---

## 14.02 실패 패턴의 축적

### 2025-2026 트렌드

1. **실패 분류 체계의 다차원화**. 기존 MAST-14 (Cemri et al., 2025/2025)는 7개 멀티에이전트 프레임워크에서 1,600+ 트레이스를 14개 모드·3개 카테고리(system design / inter-agent misalignment / task verification)로 분류해, 다중 모델(GPT-4, Claude 3, Qwen2.5, CodeLlama)에 걸친 비교를 가능케 했다 [s5].
2. **"외부 피드백 없는 자기교정은 오히려 성능을 떨어뜨린다"는 Huang et al. (2023/2024)의 정량 반증**은 여전히 유효한 제약이다. 이는 본 카테고리에서 단순 "log everything and self-correct" 식 안티패턴의 근거로 자주 인용된다 [s3].
3. **결정론적 trace replay가 회복 가능한 메모리 인프라 표준의 일부로 자리 잡는 중**. RLM(arXiv:2512.24601), DSPy의 GEPA, LangChain의 LangSmith 트레이스 재실행 같은 2025-2026 흐름은 모두 "실패 → 재실행 → 비교" 루프가 가능한 인프라를 전제로 한다 [s2, s6].
4. **실패를 데이터셋으로 축적할 때의 PII·프롬프트 인젝션 표면**. 2026년 ASPI 보고는 명료화 도중 표면이 1.8% → 34.0%까지 확장됨을 보였다 [s4]. 이는 "실패 trajectory 축적 = 곧 안전 위협 축적"이라는 새로운 정량적 신호다.
5. **반성(reflection) 자체가 거짓 패턴을 학습할 수 있다는 가능성**은 2026에서도 미해결. Huang et al.은 단순 자기교정이 추론에서 실패한다고 결론지었지만, "반성의 인과적 도움"을 직접 측정하는 follow-up은 부족하다.

### 연구 프로젝트 후보 (2-4개)

#### 후보 A. **실행 가능한 postmortem — "replayable failure case library"**

- **한 줄 설명**: 실패 trajectory를 raw 로그가 아니라 **재실행 가능한 executable script + 환경 스냅샷 + 분류 라벨** 묶음으로 저장하는 라이브러리/벤치마크를 만든다. 재실행 시 동일 환경에서 동일 실패가 재현되어야 한다.
- **RATIONALE**: Reflexion·GEPA·ExpeL은 자연어 반성만 저장해 재실행 신뢰성이 없다. ASPI 2026이 강조한 표면 확장 위협에 대응해, 실패가 "재현 가능한 자산"이 되어야 안전한 비교·학습이 가능하다. 기존 MAST-Data는 분류 체계만 줄 뿐 재실행 인프라를 제공하지 않는다 [s5].
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION (재현 가능한 failure artifact 표준 부재).
- **RECOMMENDED_FORM**: 데이터셋 + replay runner + 분류 라벨 schema (cross-harness 비교 가능).
- **SOURCE_LINKS**:
  - Cemri et al., 2025/2025. MAST-Data & taxonomy. arXiv:2503.13657 — https://arxiv.org/abs/2503.13657
  - Shinn et al., 2023. Reflexion. arXiv:2303.11366 — https://arxiv.org/abs/2303.11366
  - Sehwag et al., 2026. ASPI. arXiv:2605.17324 — https://arxiv.org/abs/2605.17324
  - Khattab et al., 2024/2026. DSPy framework (replay 가능한 평가 인프라) — https://dspy.ai/

#### 후보 B. **Anti-pattern injection을 막는 "실패 카드뭉치" — negative skill library**

- **한 줄 설명**: Voyager 식 skill library의 **부정쌍(anti-skills)** — "이전 시도에서 실제로 통하지 않은 행동, 회피해야 할 도구 호출 시퀀스"를 별도 인덱스로 보관하고, 신규 시도에서 자동 회수하는 negative-memory 인프라를 만든다.
- **RATIONALE**: 기존 skill library는 **긍정적** 재사용만 모델링한다. 실패 패턴을 "해야 할 것"과 동등한 자원으로 격상해 회수하는 연구는 2026 시점까지 OSS로 부재. GEPA·AFlow이 다루는 자연어 반성도 결국 긍정적 patch 제안이지 anti-pattern 인덱싱은 아니다.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: skill library 확장 라이브러리 + 멀티-에이전트 task에서의 회수 효과 평가.
- **SOURCE_LINKS**:
  - Wang et al., 2023. Voyager. arXiv:2305.16291 — https://arxiv.org/abs/2305.16291
  - Shinn et al., 2023. Reflexion. arXiv:2303.11366 — https://arxiv.org/abs/2303.11366
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Zhao et al., 2023/2024. ExpeL. arXiv:2308.10144 — https://arxiv.org/abs/2308.10144

#### 후보 C. **MAST-14 이후 — 실패 분류 체계의 종단 검증**

- **한 줄 설명**: MAST-14가 2025년 3월 공개된 분류 체계로, 후속 다중 에이전트 시스템(2025-2026 신규 프레임워크)에서도 동일 분류가 안정적인지, 누락된 카테고리가 있는지 종단 비교 분석을 한다. 또한 도메인 특화(코딩·웹·로봇·데이터 분석)별 분포 차이를 정량화한다.
- **RATIONALE**: MAST-Data는 2025년 기준 1,600+ 트레이스이지만, 그 후 18개월간 새로 등장한 프레임워크 (e.g., OpenAI Agents SDK 2025, Anthropic MCP·Tool Use 2025, Claude Skills 2025)에서의 실패 분포는 검증되지 않았다. 동시에 도메인별 가중치·신규 모드 발굴이 가능하다.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION (MAST-Data 자체는 OSS이나 2025-2026 신규 시스템을 추가한 후속 공개물 부재).
- **RECOMMENDED_FORM**: large-scale 비교 분석 논문 + 확장 데이터셋(MAST v2) + 분류기 학습.
- **SOURCE_LINKS**:
  - Cemri et al., 2025/2025. Why Do Multi-Agent LLM Systems Fail? arXiv:2503.13657 — https://arxiv.org/abs/2503.13657
  - MCP / OpenAI Tools 2025 사양 문서 (참조 형식 비교용) — https://modelcontextprotocol.io/
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Cao et al., 2026. Procedure-Aware Evaluation (PAE). arXiv:2603.03116 — https://arxiv.org/abs/2603.03116 (corrupt success 분류 체계)

#### 후보 D. **결정론적 replay 기반 "조용한(silent) 실패" 검출기**

- **한 줄 설명**: 명시적 실패(throw, timeout, wrong answer)가 아니라 "성공이라 보고되었지만 실제로는 부패한 성공(corrupt success)"인 경우를 **결정론적 replay 비교**로 검출하는 메트릭을 만든다. PAE(2026)가 4축으로 잡은 corrupt success를 harness-level 결정적 신호로 환원한다.
- **RATIONALE**: PAE는 절차 위반을 conceptual하게 보여주지만, 하네스가 자동으로 corrupt success를 잡으려면 결정론적 트레이스·도구 입력 동결·외부 모델 고정 등 replay 인프라가 필요하다. 본 카테고리에서 "실패 패턴 축적이 silent failure까지 잡는가"는 핵심 research question.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: replay harness + 검출 메트릭 + 표준 benchmark (PAE의 4축을 정량화).
- **SOURCE_LINKS**:
  - Huang et al., 2023/2024. LLMs Cannot Self-Correct Reasoning Yet. arXiv:2310.01798 — https://arxiv.org/abs/2310.01798
  - Cemri et al., 2025/2025. MAST. arXiv:2503.13657 — https://arxiv.org/abs/2503.13657
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Zhang, Kraska, Khattab, 2025-12/2026-05. RLM (deterministic 환경에서 트레이스 re-execution 예시). arXiv:2512.24601 — https://arxiv.org/abs/2512.24601

### 카테고리 14.02 인용

- [s5] Cemri et al., 2025/2025. Why Do Multi-Agent LLM Systems Fail? arXiv:2503.13657 — https://arxiv.org/abs/2503.13657
- [s3] Huang et al., 2023/2024. LLMs Cannot Self-Correct Reasoning Yet. arXiv:2310.01798 — https://arxiv.org/abs/2310.01798
- [s4] Sehwag et al., 2026. ASPI. arXiv:2605.17324 — https://arxiv.org/abs/2605.17324
- [s2] Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
- [s6] Khattab et al., 2024/2026. DSPy framework (replay 인프라) — https://dspy.ai/

---

## 14.03 작업별 전략 적응

### 2025-2026 트렌드

1. **프롬프트가 곧 정책이라는 인식의 정착**. PromptAgent(2023/2023)의 MCTS 기반 prompt optimization [s7] 이후, GEPA(2025-07/ICLR 2026 oral)는 자연어 반성을 Genetic-Pareto 진화로 결합해 GRPO 대비 +6% / 최대 +20% (35× 적은 rollout)을 보였다 [s2]. 즉 "전략 = 어떤 prompt를 어떤 모듈에 꽂을지"라는 정의를 거의 표준으로 끌어올렸다.
2. **자체 진화 curriculum RL(WebRL, ICLR 2025)**은 같은 정책 위에서 **작업 분포를 시스템이 확장**하는 사례로, 적응의 axis가 prompt → training distribution으로 옮겨간 신호다 [s1].
3. **하네스 토폴로지 자체의 적응**. EvoAgent(NAACL 2025)는 단일 에이전트를 진화 연산으로 멀티에이전트로 자동 확장하며, "전략 = 어떤 에이전트 구성"이라는 layer를 만들었다 [s8].
4. **자동화된 워크플로우 탐색**이 한 단계 더 일반화됐다. AFlow는 6개 벤치마크 평균 +5.7%, 일부 작업에서 작은 모델이 GPT-4o의 4.55% 비용으로 능가했다 [s9]. 이는 작업별 cost-quality trade-off 자동화가 가능하다는 2024-2025 시점의 데모다.
5. **장기화(long-horizon) 작업에서 작업 분류(task taxonomy) 정확도가 점점 더 적응의 병목**으로 부상. 단순 "이번 작업은 코딩이다" 분류조차 2025-2026 큰 모델에서도 cross-scenario 30%만 성공하는 VitaBench 결과로 보아, 적응 자체의 정밀도 한계가 확인된다.

### 연구 프로젝트 후보 (2-4개)

#### 후보 A. **작업 feature → 정책 라우팅을 학습 없이도 적응시키는 — "feature-conditioned playbook index"**

- **한 줄 설명**: 작업(task)을 소수의 interpretable feature (도메인, 깊이, 위험도, 도구 의존성 등)로 라벨링하고, 그 feature 키로 미리 작성한 "작업 playbook"(예: 어떤 모듈 어떤 순서)을 인덱싱·자동 선택하는 lookup 기반 적응기를 만든다. **no retraining**이 핵심.
- **RATIONALE**: WebRL·GEPA·EvoAgent은 모두 training/finetuning/evolution cost가 든다. 하네스 차원에서 "미리 만든 playbook을 작업 feature로 인덱싱하는 가벼운 적응"은 동일 효과를 더 작은 비용으로 제공할 잠재력이 있으나 2026 OSS에 부재.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION (no-train 적응 라우터 부재).
- **RECOMMENDED_FORM**: library + benchmark (작업 분포 × playbook 인덱스).
- **SOURCE_LINKS**:
  - Qi et al., 2024/2025. WebRL. arXiv:2411.02337 — https://arxiv.org/abs/2411.02337
  - Wang et al., 2023. PromptAgent. arXiv:2310.16427 — https://arxiv.org/abs/2310.16427
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Zhang et al., 2024/2025. AFlow. arXiv:2410.10762 — https://arxiv.org/abs/2410.10762

#### 후보 B. **Bandit-based strategy selector — "online per-task strategy evaluator"**

- **한 줄 설명**: 다수의 prompt 전략/모듈 조합을 시드 pool로 두고, 작업이 들어올 때마다 LinUCB/Thompson Sampling으로 **가장 예측 정확도 높은 전략**을 그 순간 선택한다. 학습은 빈도 가중치만 업데이트하며 LLM 자체는 재학습하지 않는다.
- **RATIONALE**: 기존 PromptAgent은 사전에 좋은 prompt를 한 번 만들어 두지만, 작업 분포가 streaming으로 들어올 때 **즉시 라우팅을 갱신**하는 bandit 기반 라우터는 OSS에 부재. 이는 본 프로젝트 harness-core에서 비용·지연을 직접 다루는 라우팅 연구와 직접 연결된다.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: 알고리즘 논문 + 작은 reference 구현 + log-bandit-eval 공개 데이터셋.
- **SOURCE_LINKS**:
  - Lattimore & Szepesvári, 2020. Bandit Algorithms (foundational textbook) — https://tor-lattimore.com/downloads/book.pdf
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Qi et al., 2024/2025. WebRL. arXiv:2411.02337 — https://arxiv.org/abs/2411.02337
  - DSPy framework 2024/2026 — https://dspy.ai/

#### 후보 C. **Cross-harness "이식 가능한 정책" 측정 — portability metric**

- **한 줄 설명**: 한 하네스에서 학습된 prompt·playbook·tool graph가 **다른 하네스에서도 그대로 동작**하는 정량 지표를 정의하고, 이식성 향상(transfer learning in harness layer) 실험을 한다.
- **RATIONALE**: "전략 적응"의 다음 단계는 "다른 하네스에도 적응". PromptAgent, EvoAgent, AFlow 모두 자체 harness 안에서만 측정되며 cross-harness transfer는 2026 OSS에 부재. 본 연구의 Pi↔Hermes baseline 이 직접 활용 가능한 testbed가 된다.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: cross-harness benchmark (여러 harness adapter × 동일 작업 × portability 측정).
- **SOURCE_LINKS**:
  - Khattab et al., 2024/2026. DSPy — https://dspy.ai/
  - Wang et al., 2023. PromptAgent. arXiv:2310.16427 — https://arxiv.org/abs/2310.16427
  - Hu, Lu, Clune, 2024/2025. ADAS. arXiv:2408.08435 — https://arxiv.org/abs/2408.08435
  - Yuan et al., 2024/2025. EvoAgent. arXiv:2406.14228 (NAACL 2025) — https://arxiv.org/abs/2406.14228

#### 후보 D. **Promptless strategy — "도구 시퀀스 자동 라우팅" with no prompt overrides**

- **한 줄 설명**: 자연어 prompt 최적화에 머무르지 않고, **도구 호출 그래프 자체**를 작업 feature 기반으로 선택/조립하는 라우팅 메타-정책을 만든다. AFlow의 노드-엣지 그래프 표현을 작업 분류기로 분기한다.
- **RATIONALE**: AFlow·ADAS는 그래프 전체를 MCTS로 탐색하지만, 이미 검증된 sub-graph를 **라우팅**하는 메타-계층은 부족하다. 비용·지연 최적화에 직접 연결되며 14.04(자동 최적화)와 자연스럽게 연결된다.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: 알고리즘 + benchmark (tool graph repository + 라우팅 메트릭).
- **SOURCE_LINKS**:
  - Zhang et al., 2024/2025. AFlow. arXiv:2410.10762 — https://arxiv.org/abs/2410.10762
  - Hu, Lu, Clune, 2024/2025. ADAS. arXiv:2408.08435 — https://arxiv.org/abs/2408.08435
  - Wang et al., 2023. PromptAgent. arXiv:2310.16427 — https://arxiv.org/abs/2310.16427
  - Qi et al., 2024/2025. WebRL. arXiv:2411.02337 — https://arxiv.org/abs/2411.02337

### 카테고리 14.03 인용

- [s7] Wang et al., 2023. PromptAgent. arXiv:2310.16427 — https://arxiv.org/abs/2310.16427
- [s2] Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
- [s1] Qi et al., 2024/2025. WebRL. arXiv:2411.02337 — https://arxiv.org/abs/2411.02337
- [s8] Yuan et al., 2024/2025. EvoAgent. arXiv:2406.14228 (NAACL 2025) — https://arxiv.org/abs/2406.14228
- [s9] Zhang et al., 2024/2025. AFlow. arXiv:2410.10762 — https://arxiv.org/abs/2410.10762

---

## 14.04 하네스 구성 자동 최적화

### 2025-2026 트렌드

1. **프롬프트 최적화의 표준화 + 확장**. GEPA(2025-07/ICLR 2026 oral)는 자연어 반성 + Genetic-Pareto로 GRPO 대비 35× 적은 rollout + 평균 6% (최대 20%) 우위를 보였고, MIPROv2와도 +10% 우위. DSPy/AFlow 통합까지 진행 중이다 [s2].
2. **"자연어 그래디언트" 패러다임의 정착**. TextGrad(2024/2024)는 PyTorch 스타일 API로 compound AI 시스템을 자동 미분해 GPT-4o GPQA 51 → 55%, LeetCode-Hard +20% 상대 성능을 달성 [s10].
3. **에이전트 코드 자체의 archive 진화**. ADAS(Meta Agent Search)는 에이전트 정의를 코드로 표현하고 archive에 누적·변이시켜 cross-domain transfer까지 자동으로 일어남을 보여줬다 [s11].
4. **워크플로우 노드-엣지 그래프 MCTS 자동탐색**. AFlow는 6개 벤치마크 평균 +5.7%, 작은 모델이 GPT-4o의 4.55% 비용으로 능가. 이는 "어떤 모듈을 어떤 순서"가 최적화 대상임을 실증 [s9].
5. **자기 자신의 optimizer를 재귀 개선**. STOP(COLM 2024)는 seed improver가 자기 자신의 scaffolding 코드를 개선하는 메타-루프를 시연. 2025-2026 시점에도 recursiveness는 hot topic으로, RLM(arXiv:2512.24601)이 이를 컨텍스트 윈도우 영역으로 확장 [s12].
6. **벤치마크·프로덕션 통합의 가속**. DSPy 3.x는 2026까지 38k GitHub stars, 6.6M+ monthly downloads, Shopify·Dropbox·AWS·JetBlue production 사례를 보이며 자동 하네스 최적화의 de-facto 표준으로 자리 잡았다 [s6].
7. **안전 제약 동시 최적화**. 2026 ASPI 결과는 최적화 중 안전(injection 방어 등)이 어떻게 영향받는지 정량 신호를 만들기 시작했다 [s4]. 단순 task metric만 최적화하는 기존 optimizer에서 safety-aware optimality로 관심이 옮겨가는 흐름.

### 연구 프로젝트 후보 (2-4개)

#### 후보 A. **Retry/backtrack topology 자동 탐색 — "에이전트 회복 정책 optimizer"**

- **한 줄 설명**: 실패 후 retry·backtrack·replan 분기를 어떻게, 몇 번, 어떤 조건에서 활성화할지를 **자동으로 탐색**하는 optimizer를 만든다. 그래프는 노드(원본 step) + 백트래킹 엣지(에러 시 재시도) + 메타 노드(상태 점검)로 표현된다.
- **RATIONALE**: 기존 prompt/workflow optimizer는 forward graph만 다룬다. 에이전트의 회복 행동(retry, backtrack, replan)은 workflow의 핵심 부분이지만 OSS 자동화 부재. 본 harness-core의 비용-안전 trade-off 연구와 직접 연결.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: 그래프 MCTS + 회복 노드 템플릿 + 도구별 실패 시그널 통합.
- **SOURCE_LINKS**:
  - Zhang et al., 2024/2025. AFlow. arXiv:2410.10762 — https://arxiv.org/abs/2410.10762
  - Hu, Lu, Clune, 2024/2025. ADAS. arXiv:2408.08435 — https://arxiv.org/abs/2408.08435
  - Yuksekgonul et al., 2024. TextGrad. arXiv:2406.07496 — https://arxiv.org/abs/2406.07496
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457

#### 후보 B. **자동 tool schema refinement — "도구 설명·인자 자동 재작성기"**

- **한 줄 설명**: 도구의 자연어 description·파라미터 이름·예시를 작업별 trace 데이터로부터 **자동 재작성**해 도구 호출 정확도를 끌어올리는 모듈을 만든다. DSPy 시그니처 optimizer의 자연스러운 확장.
- **RATIONALE**: DSPy의 MIPROv2·GEPA는 **프롬프트**만 자동화하지 **도구 schema**는 자동화하지 않는다. 그러나 실제 도구 호출 실패의 큰 비중은 도구 schema 모호성에서 비롯된다. 본 연구의 도구 카테고리와 직접 연결되는 빈 영역.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: optimizer + schema corpus benchmark.
- **SOURCE_LINKS**:
  - Khattab et al., 2024/2026. DSPy (MIPROv2, GEPA). https://dspy.ai/ , https://arxiv.org/abs/2406.11695
  - Yuksekgonul et al., 2024. TextGrad. arXiv:2406.07496 — https://arxiv.org/abs/2406.07496
  - Hu, Lu, Clune, 2024/2025. ADAS. arXiv:2408.08435 — https://arxiv.org/abs/2408.08435
  - Sehwag et al., 2026. ASPI. arXiv:2605.17324 — https://arxiv.org/abs/2605.17324

#### 후보 C. **비용·지연·안전 동시 Pareto 최적화 — "multi-objective harness tuner"**

- **한 줄 설명**: 작업 정확도뿐 아니라 latency·token cost·unsafe-action rate를 동시에 Pareto frontier로 관리하는 multi-objective optimizer를 만든다. GEPA의 Genetic-Pareto를 비용/안전 축으로 확장.
- **RATIONALE**: GEPA는 정확도만 Pareto 최적화한다. 그러나 production 하네스에서 비용·안전은 동등하거나 더 중요한 축. 2025-2026 OSS에 multi-objective (정확도+cost+safety) Pareto optimizer 부재.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: 알고리즘 + reference 구현 + multi-objective benchmark.
- **SOURCE_LINKS**:
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Opsahl-Ong et al., 2024. MIPROv2. arXiv:2406.11695 — https://arxiv.org/abs/2406.11695
  - Sehwag et al., 2026. ASPI (안전 표면 정량화). arXiv:2605.17324 — https://arxiv.org/abs/2605.17324
  - Khattab et al., 2024/2026. DSPy framework — https://dspy.ai/

#### 후보 D. **자동 sandbox / 권한 정책 최적화 — "auto-narrowing capability envelope"**

- **한 줄 설명**: 작업 trace로부터 "이 작업에 필요한 최소 도구·읽기/쓰기 권한"을 자동으로 추론하고, 그 envelope을 좁혀가는 optimizer를 만든다. ASPI·MAST 등 2026 안전 분류를 최적화 목표에 직접 통합.
- **RATIONALE**: 기존 optimizer는 capability envelope을 사람이 미리 정한다. 그러나 TraceGrant(2026)·MAST(2025)이 보여주는 정량적 위험 신호를 **자동 envelope optimization의 입력**으로 쓰는 연구는 2026 OSS에 부재. 본 harness-core의 보안·권한 카테고리와 직결.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: multi-objective optimizer + 권한 envelope simulator + 작업별 최소 envelope 측정.
- **SOURCE_LINKS**:
  - Sehwag et al., 2026. ASPI. arXiv:2605.17324 — https://arxiv.org/abs/2605.17324
  - Cemri et al., 2025/2025. MAST. arXiv:2503.13657 — https://arxiv.org/abs/2503.13657
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Yuksekgonul et al., 2024. TextGrad. arXiv:2406.07496 — https://arxiv.org/abs/2406.07496

#### 후보 E (보너스). **Cross-harness optimizer portability — "optimizer transfer"**

- **한 줄 설명**: AFlow·GEPA·DSPy optimizers가 서로 다른 하네스(LangChain, AutoGen, OpenAI Agents SDK, Pi, Hermes) 간에 **이식 가능**한지 측정하는 benchmark와 변환 어댑터를 만든다.
- **RATIONALE**: 자동 optimizer는 자체 harness 가정에 깊이 묶여 있어 cross-harness 일반화가 측정되지 않는다. 본 harness-core 연구의 Pi↔Hermes baseline 차원과 직결.
- **OSS_EXISTS / COMMERCIAL_ONLY**: NO_IMPLEMENTATION.
- **RECOMMENDED_FORM**: cross-harness benchmark + 어댑터.
- **SOURCE_LINKS**:
  - Zhang et al., 2024/2025. AFlow. arXiv:2410.10762 — https://arxiv.org/abs/2410.10762
  - Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
  - Hu, Lu, Clune, 2024/2025. ADAS. arXiv:2408.08435 — https://arxiv.org/abs/2408.08435
  - Khattab et al., 2024/2026. DSPy — https://dspy.ai/

### 카테고리 14.04 인용

- [s2] Agrawal et al., 2025/2026. GEPA. arXiv:2507.19457 — https://arxiv.org/abs/2507.19457
- [s10] Yuksekgonul et al., 2024. TextGrad. arXiv:2406.07496 — https://arxiv.org/abs/2406.07496
- [s11] Hu, Lu, Clune, 2024/2025. ADAS. arXiv:2408.08435 — https://arxiv.org/abs/2408.08435
- [s9] Zhang et al., 2024/2025. AFlow. arXiv:2410.10762 — https://arxiv.org/abs/2410.10762
- [s12] Zelikman et al., 2023/2024. STOP. arXiv:2310.02304 (COLM 2024) — https://arxiv.org/abs/2310.02304
- [s6] Khattab et al., 2024/2026. DSPy framework (production 사례). https://dspy.ai/
- [s4] Sehwag et al., 2026. ASPI. arXiv:2605.17324 — https://arxiv.org/abs/2605.17324

---

## 카테고리 14 전체 후보 요약

| 2차 주제 | 후보 수 | OSS로 이미 존재(EXCLUDE) | 연구 후보 핵심 |
|---|---|---|---|
| 14.01 실행 경험으로부터 개선 | 4 | Voyager, ExpeL, Reflexion, OS-Copilot, WebRL | 반성 품질 측정기, cross-harness skill portability, anti-pattern firewall, recursive experience compression |
| 14.02 실패 패턴의 축적 | 4 | Reflexion, MAST-Data/Taxonomy | replayable postmortem, anti-pattern library, MAST v2, silent-failure detector |
| 14.03 작업별 전략 적응 | 4 | PromptAgent, WebRL, Voyager, EvoAgent | feature-conditioned playbook, bandit strategy selector, cross-harness portability, promptless routing |
| 14.04 하네스 구성 자동 최적화 | 5 (4 + 보너스 1) | ADAS, GEPA, TextGrad, STOP, AFlow, MIPROv2, EvoAgent, DSPy | retry topology, tool schema refinement, multi-objective Pareto, auto-narrowing envelope, cross-harness optimizer portability |

총 후보: **17개 (14.04는 보너스 포함 5, 나머지 각 4)** — 모두 NO_IMPLEMENTATION (2026-08 기준). COMMERCIAL_ONLY 사례는 의도적으로 제안 대상에서 배제.

## 카테고리 14 전체 출처 인덱스

- [s1] Qi et al., 2024/2025. WebRL: Self-Evolving Online Curriculum RL. arXiv:2411.02337 (ICLR 2025) — https://arxiv.org/abs/2411.02337
- [s2] Agrawal et al., 2025/2026. GEPA: Reflective Prompt Evolution Can Outperform RL. arXiv:2507.19457 (ICLR 2026 oral) — https://arxiv.org/abs/2507.19457
- [s3] Huang et al., 2023/2024. Large Language Models Cannot Self-Correct Reasoning Yet. arXiv:2310.01798 (ICLR 2024) — https://arxiv.org/abs/2310.01798
- [s4] Sehwag et al., 2026. ASPI: Ambiguity Clarification Amplifies Prompt Injection. arXiv:2605.17324 — https://arxiv.org/abs/2605.17324
- [s5] Cemri et al., 2025/2025. Why Do Multi-Agent LLM Systems Fail? (MAST-Data/Taxonomy). arXiv:2503.13657 — https://arxiv.org/abs/2503.13657
- [s6] Khattab et al., 2024/2026. DSPy — Program, don't prompt, your LLMs — https://dspy.ai/
- [s7] Wang et al., 2023. PromptAgent: Strategic Planning with Language Models Enables Expert-level Prompt Optimization. arXiv:2310.16427 — https://arxiv.org/abs/2310.16427
- [s8] Yuan et al., 2024/2025. EvoAgent: Towards Automatic Multi-Agent Generation via Evolutionary Algorithms. arXiv:2406.14228 (NAACL 2025) — https://arxiv.org/abs/2406.14228
- [s9] Zhang et al., 2024/2025. AFlow: Automating Agentic Workflow Generation. arXiv:2410.10762 — https://arxiv.org/abs/2410.10762
- [s10] Yuksekgonul et al., 2024. TextGrad: Automatic "Differentiation" via Text. arXiv:2406.07496 — https://arxiv.org/abs/2406.07496
- [s11] Hu, Lu, Clune, 2024/2025. Automated Design of Agentic Systems (ADAS). arXiv:2408.08435 — https://arxiv.org/abs/2408.08435
- [s12] Zelikman et al., 2023/2024. Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation. arXiv:2310.02304 (COLM 2024) — https://arxiv.org/abs/2310.02304

## 추가 인용 (후보 아이디어 배경)

- Zhang, Kraska, Khattab, 2025-12/2026-05. Recursive Language Models. arXiv:2512.24601 — https://arxiv.org/abs/2512.24601
- Wang et al., 2023. Voyager: An Open-Ended Embodied Agent. arXiv:2305.16291 — https://arxiv.org/abs/2305.16291
- Zhao et al., 2023/2024. ExpeL: LLM Agents Are Experiential Learners. arXiv:2308.10144 (AAAI-24) — https://arxiv.org/abs/2308.10144
- Shinn et al., 2023. Reflexion. arXiv:2303.11366 — https://arxiv.org/abs/2303.11366
- Wu et al., 2024. OS-Copilot / FRIDAY. arXiv:2402.07456 — https://arxiv.org/abs/2402.07456
- Opsahl-Ong et al., 2024. MIPROv2. arXiv:2406.11695 (EMNLP 2024) — https://arxiv.org/abs/2406.11695
- Cao et al., 2026. Beyond Task Completion: Revealing Corrupt Success in LLM Agents through Procedure-Aware Evaluation. arXiv:2603.03116 — https://arxiv.org/abs/2603.03116

> 작성 노트: 본 문서는 14-learning 카테고리에 대한 **research project catalog 후보 도출**이 목적이며, 이미 OSS로 공개된 동일 컨셉은 EXCLUDE 처리했다. 후보별 `implementation_status`는 모두 NO_IMPLEMENTATION(2026-08 기준). COMMERCIAL_ONLY 사례는 의도적으로 제안 대상에서 배제했다 — 본 연구는 OSS/harness 공통 기술 카탈로그이므로 상용 제품 아이디어는 부적합.
