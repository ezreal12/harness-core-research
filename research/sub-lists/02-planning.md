# 02 계획 하위 리스트

> 1차 카테고리 02 계획의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.

## 02.01 작업 난이도 추정
- **PlanBench 기반 난이도 등급 분류**: 국제 플래닝 경연 대회(IPC)에서 사용하는 도메인 복잡도에 맞춰 LLM이 다룰 수 있는 작업 난이도의 등급을 정량화한 표준 벤치마크. 작업 난이도가 올라갈수록 모델별 격차가 벌어지는 현상을 측정한 핵심 자료다. [s1]
- **GAIA의 인간-기반 상대 난이도 사다리**: 사람에게는 개념적으로 쉬우나 다단계 추론·도구 사용·멀티모달이 필요한 작업을 모아 난이도를 계층화한 벤치마크. GPT-4가 인간의 92%에 비해 15%만 해결해 "난이도 기준을 인간 능력으로 정의"하는 표준 사례다. [s2]
- **MMLU-Pro의 난이도 표준화 기법**: 4지선다 → 10지선다, 지식 → 추론으로 난이도를 끌어올리고, 24개 프롬프트 스타일로 난이도-민감도를 분리 측정해 안정적인 작업 난이도 지표를 제공한다. 작업 난이도 표준화의 정량 분석 사례로 활용 가능. [s3]
- **AgentBench의 다중 환경 난이도 축**: 8개 서로 다른 인터랙티브 환경에서 추론·결정 난이도를 다축으로 평가하고, 모델별 실패 원인을 분류한다. 단일 점수가 아닌 난이도 벡터로 에이전트를 벤치마킹하는 표준 도구. [s4]
- **SWE-bench의 장기·고난이도 코딩 작업**: 2,294개 실제 GitHub 이슈로 구성된 다중 파일·실행 환경·긴 컨텍스트 작업의 난이도 기준선이다. 최고 모델도 1.96%만 해결해 "에이전트 난이도 상한"의 대표 지표로 쓰인다. [s5]
- **FrugalGPT의 난이도 기반 라우팅**: 작업 난이도가 낮으면 작은 모델로, 높으면 큰 모델로 보내는 캐스케이드를 학습해 비용 98% 절감·정확도 4% 향상을 동시에 달성한다. 난이도 추정 결과를 즉시 자원 배분에 연결한 응용 사례로 인용된다. [s6]

### 인용
- [s1] PlanBench: An Extensible Benchmark for Evaluating Large Language Models on Planning and Reasoning about Change — https://arxiv.org/abs/2206.10498
- [s2] GAIA: a benchmark for General AI Assistants — https://arxiv.org/abs/2311.12983
- [s3] MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark — https://arxiv.org/abs/2406.01574
- [s4] AgentBench: Evaluating LLMs as Agents — https://arxiv.org/abs/2308.03688
- [s5] SWE-bench: Can Language Models Resolve Real-World GitHub Issues? — https://arxiv.org/abs/2310.06770
- [s6] FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance — https://arxiv.org/abs/2305.05176

## 02.02 문제 분해 정확성
- **HuggingGPT의 4단계 작업 분해 파이프라인**: 사용자 요청을 LLM이 받아 (1) 작업 계획 → (2) 모델 선택 → (3) 부분 작업 실행 → (4) 응답 요약으로 자동 분해한다. 멀티모달 복합 작업을 다수의 단일 모델 작업으로 정확히 분할하는 대표 사례다. [s7]
- **Least-to-Most Prompting의 점진적 분해**: 복잡한 문제를 더 쉬운 부분 문제들로 분해해 순차적으로 푸는 전략이다. SCAN 길이 분할에서 CoT 16% → 99%로 끌어올려 "분해 정확성"이 쉬운→어려운 일반화 능력에 직결됨을 입증했다. [s8]
- **Plan-and-Solve의 단계 누락 오류 분석**: Zero-shot-CoT에서 자주 발생하는 "missing-step error"를 명시적으로 분석하고, "먼저 계획을 세워 부분 작업으로 분할"한 뒤 수행하도록 지시한다. 분해 누락이 추론 붕괴로 이어지는 메커니즘을 정량화한 연구다. [s9]
- **ADaPT의 as-needed 재귀 분해**: LLM이 실행하지 못하는 부분 작업이 발견되면 그때만 재귀적으로 분해한다. ALFWorld·WebShop·TextCraft에서 분해 과잉·부족 사이의 균형을 잡아 성공률을 27~33%P 끌어올렸다. 분해 깊이를 능동 조정하는 최신 기법이다. [s10]
- **Toolformer의 도구 단위 분해**: LLM이 어떤 API를 호출할지·언제 호출할지를 자체 지도 학습으로 결정하게 한다. 작업을 의미 단위로 분해해 각 단위에 가장 적합한 도구를 매핑하는 정확성 문제를 다룬다. [s11]
- **ReAct의 분해–행동 인터리빙**: "생각(Reason)"과 "행동(Act)"을 한 트레이스에서 번갈아 생성해 분해와 실행을 동시에 진행한다. 단순 CoT의 환각·오류 전파 문제를 외부 정보로 보정하는 패턴의 원형이다. [s12]

### 인용
- [s7] HuggingGPT: Solving AI Tasks with ChatGPT and its Friends in Hugging Face — https://arxiv.org/abs/2303.17580
- [s8] Least-to-Most Prompting Enables Complex Reasoning in Large Language Models — https://arxiv.org/abs/2205.10625
- [s9] Plan-and-Solve Prompting: Improving Zero-Shot Chain-of-Thought Reasoning by Large Language Models — https://arxiv.org/abs/2305.04091
- [s10] ADaPT: As-Needed Decomposition and Planning with Language Models — https://arxiv.org/abs/2311.05772
- [s11] Toolformer: Language Models Can Teach Themselves to Use Tools — https://arxiv.org/abs/2302.04761
- [s12] ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629

## 02.03 실행 순서 최적화
- **Voyager의 자동 커리큘럼 + 스킬 라이브러리**: 진행 상황에 맞춰 다음 과제를 자동 정렬하고, 습득한 코드를 인덱싱·재사용한다. Minecraft에서 핵심 마일스톤 도달을 SOTA 대비 15.3배 빠르게 만들며, 난이도·의존성 기반 동적 실행 순서 최적화의 대표 사례다. [s13]
- **RAP의 월드 모델 + MCTS 실행 경로 탐색**: LLM을 월드 모델과 추론 에이전트로 동시에 사용하고 Monte Carlo Tree Search로 다수의 후보 실행 순서를 시뮬레이션·평가한다. LLAMA-33B + RAP가 GPT-4 + CoT를 33% 상대 차이로 앞서는 계획을 생성했다. [s14]
- **Tree of Thoughts의 트리 탐색 백트래킹**: 단위 사고(thought)를 트리 노드로 표현하고 BFS/DFS로 탐색·평가·백트래킹한다. Game of 24에서 CoT 4% → 74% 성공률 향상은 단순 좌-우 토큰열이 아닌 트리 차원의 실행 순서 탐색 덕분이다. [s15]
- **Self-Consistency의 다중 경로 다수결**: 다양한 추론 경로를 다수 샘플링해 가장 일관된 답을 선택한다. 단일 greedy 경로에 의존하지 않고 여러 후보 실행 순서를 동시에 평가하는 기법으로, GSM8K에서 +17.9% 향상을 기록했다. [s16]
- **CodeAct의 통합 Python 액션 스페이스**: LLM 액션을 실행 가능한 Python 코드로 통합해 변수·루프·함수 호출로 다중 도구를 자유롭게 조합·순차 실행한다. 17개 LLM 비교에서 기존 방식 대비 최대 20% 성공률 향상을 보였다. [s17]

### 인용
- [s13] Voyager: An Open-Ended Embodied Agent with Large Language Models — https://arxiv.org/abs/2305.16291
- [s14] Reasoning with Language Model is Planning with World Model — https://arxiv.org/abs/2305.14992
- [s15] Tree of Thoughts: Deliberate Problem Solving with Large Language Models — https://arxiv.org/abs/2305.10601
- [s16] Self-Consistency Improves Chain of Thought Reasoning in Language Models — https://arxiv.org/abs/2203.11171
- [s17] Executable Code Actions Elicit Better LLM Agents — https://arxiv.org/abs/2402.01030

## 02.04 상황 변화에 따른 재계획
- **ReAct의 사이클 단위 재계획 패턴**: 매 행동 후 환경 관찰(Observation)을 추론 트레이스에 다시 넣어 다음 Thought 단계에서 자연스럽게 계획을 수정한다. 한 사이클 단위로 재계획이 일어나는 가장 표준적인 패턴이다. [s12]
- **Reflexion의 반성 메모리 + 재계획**: 실패 후 자연어 반성(reflection)을 에피소드 메모리에 저장해 다음 시도 때 계획을 다시 세우게 한다. HumanEval에서 pass@1을 80% → 91%로 끌어올려 명시적 재계획 메커니즘의 효과를 입증한 가장 인용되는 연구다. [s18]
- **Self-Refine의 자체 피드백 루프**: 동일 LLM이 출력→피드백→재출력 사이클을 반복해 자체 개선한다. 환경 변화 감지 없이도 자체 오류를 점검하는 가장 가벼운 재계획 루프로, 7개 작업에서 평균 약 20% 성능 향상을 보였다. [s19]
- **SwiftSage의 듀얼 프로세스 재계획**: 빠른 직관(Swift, 소형 모델)과 신중한 계획(Sage, GPT-4)을 휴리스틱으로 통합한다. 실패나 복잡한 상황에서 Sage가 발동해 재계획을 트리거하며, ScienceWorld 30개 작업에서 SayCan·ReAct·Reflexion보다 큰 폭으로 우수했다. [s20]

### 인용
- [s12] ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629
- [s18] Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
- [s19] Self-Refine: Iterative Refinement with Self-Feedback — https://arxiv.org/abs/2303.17651
- [s20] SwiftSage: A Generative Agent with Fast and Slow Thinking for Complex Interactive Tasks — https://arxiv.org/abs/2305.17390

## 02.05 장기 작업의 일관성 유지
- **Voyager의 영구 스킬 라이브러리**: 결코 끝나지 않는 Minecraft 세션에서 스킬 라이브러리에 점점 더 많은 코드를 누적·재사용한다. 학습한 스킬이 시간적으로 확장 가능하고 합성 가능하도록 설계되어 치명적 망각을 완화하며, 100단계가 넘는 장기 일관 작업에서 SOTA 대비 15.3배 빠른 마일스톤 도달을 보였다. [s13]
- **LongAgent의 128K 다중 에이전트 협업**: 초장문 컨텍스트를 다수의 팀원이 분할 처리하고, 리더가 의도를 파악해 통합하는 구조다. "lost in the middle" 현상을 우회해 LLaMA-7B 팀이 GPT-4를 능가하는 128k 검색·다중 홉 QA 성능을 달성했다. [s21]
- **MemGPT의 OS 스타일 가상 컨텍스트**: LLM에 OS의 가상 메모리 계층을 도입해 컨텍스트 윈도우를 넘어서는 장기 대화·거대 문서 분석을 가능하게 한다. 컨텍스트를 능동적으로 스왑·요약하는 메모리 인프라의 표준 구현. [s22]
- **Generative Agents의 메모리–반영–계획 파이프라인**: 25명의 에이전트가 며칠 동안 일관된 인격·관계·일정을 유지한다. 관찰 → 메모리 스트림 → 반영(reflection) → 동적 검색 → 계획의 파이프라인은 장기 행동을 묶는 표준 아키텍처로 인용된다. [s23]
- **LATS의 MCTS 기반 장기 탐색 일관성**: MCTS + LM 가치함수 + 자기 반성을 결합해 장기에 걸친 탐색 경로의 일관성을 유지한다. HumanEval 92.7% pass@1, WebShop 75.9점 등 다단계 환경에서 장기 계획 일관성을 보여주는 핵심 사례다. [s24]
- **MARPLE의 장기 추론 벤치마크**: 시뮬레이션 가정에서 발생한 일련의 사건을 거슬러 올라가 추론하는 능력을 계량화한다. GPT-4가 인간보다 현저히 낮은 성능을 보이는 점이 장기 일관성·추론의 어려움을 잘 드러내며, 평가 도구로 직접 활용된다. [s25]

### 인용
- [s13] Voyager: An Open-Ended Embodied Agent with Large Language Models — https://arxiv.org/abs/2305.16291
- [s21] LongAgent: Scaling Language Models to 128k Context through Multi-Agent Collaboration — https://arxiv.org/abs/2402.11550
- [s22] MemGPT: Towards LLMs as Operating Systems — https://arxiv.org/abs/2310.08560
- [s23] Generative Agents: Interactive Simulacra of Human Behavior — https://arxiv.org/abs/2304.03442
- [s24] Language Agent Tree Search Unifies Reasoning Acting and Planning in Language Models — https://arxiv.org/abs/2310.04406
- [s25] MARPLE: A Benchmark for Long-Horizon Inference — https://arxiv.org/abs/2410.01926

---

## 카테고리 전체 출처 인덱스
- [s1] PlanBench: An Extensible Benchmark for Evaluating Large Language Models on Planning and Reasoning about Change — https://arxiv.org/abs/2206.10498
- [s2] GAIA: a benchmark for General AI Assistants — https://arxiv.org/abs/2311.12983
- [s3] MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark — https://arxiv.org/abs/2406.01574
- [s4] AgentBench: Evaluating LLMs as Agents — https://arxiv.org/abs/2308.03688
- [s5] SWE-bench: Can Language Models Resolve Real-World GitHub Issues? — https://arxiv.org/abs/2310.06770
- [s6] FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance — https://arxiv.org/abs/2305.05176
- [s7] HuggingGPT: Solving AI Tasks with ChatGPT and its Friends in Hugging Face — https://arxiv.org/abs/2303.17580
- [s8] Least-to-Most Prompting Enables Complex Reasoning in Large Language Models — https://arxiv.org/abs/2205.10625
- [s9] Plan-and-Solve Prompting: Improving Zero-Shot Chain-of-Thought Reasoning by Large Language Models — https://arxiv.org/abs/2305.04091
- [s10] ADaPT: As-Needed Decomposition and Planning with Language Models — https://arxiv.org/abs/2311.05772
- [s11] Toolformer: Language Models Can Teach Themselves to Use Tools — https://arxiv.org/abs/2302.04761
- [s12] ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629
- [s13] Voyager: An Open-Ended Embodied Agent with Large Language Models — https://arxiv.org/abs/2305.16291
- [s14] Reasoning with Language Model is Planning with World Model — https://arxiv.org/abs/2305.14992
- [s15] Tree of Thoughts: Deliberate Problem Solving with Large Language Models — https://arxiv.org/abs/2305.10601
- [s16] Self-Consistency Improves Chain of Thought Reasoning in Language Models — https://arxiv.org/abs/2203.11171
- [s17] Executable Code Actions Elicit Better LLM Agents — https://arxiv.org/abs/2402.01030
- [s18] Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
- [s19] Self-Refine: Iterative Refinement with Self-Feedback — https://arxiv.org/abs/2303.17651
- [s20] SwiftSage: A Generative Agent with Fast and Slow Thinking for Complex Interactive Tasks — https://arxiv.org/abs/2305.17390
- [s21] LongAgent: Scaling Language Models to 128k Context through Multi-Agent Collaboration — https://arxiv.org/abs/2402.11550
- [s22] MemGPT: Towards LLMs as Operating Systems — https://arxiv.org/abs/2310.08560
- [s23] Generative Agents: Interactive Simulacra of Human Behavior — https://arxiv.org/abs/2304.03442
- [s24] Language Agent Tree Search Unifies Reasoning Acting and Planning in Language Models — https://arxiv.org/abs/2310.04406
- [s25] MARPLE: A Benchmark for Long-Horizon Inference — https://arxiv.org/abs/2410.01926
