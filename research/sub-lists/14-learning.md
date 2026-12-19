# 14 학습 하위 리스트

> 1차 카테고리 14 학습의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.
> 본 카테고리에는 경험→개선, 실패 패턴 축적, 작업별 전략 적응, 하네스 구성 자동 최적화의 4개 하위 주제가 있다.

## 14.01 실행 경험으로부터 개선

- Voyager의 ever-growing skill library: Minecraft에서 실행 가능한 코드 스킬을 누적·재사용해 신규 작업을 zero-shot에 가깝게 해결하는 lifelong learning 사례로, 하네스에서 가장 자주 인용되는 경험 축적 reference다 [s1].
- ExpeL(Experiential Learning Agent)의 자연어 통찰 축적: 파라미터 업데이트 없이 학습 trajectory에서 추출한 자연어 통찰을 메모리에 저장하고 추론 시 회상해 의사결정에 활용한다 [s2].
- Reflexion의 episodic memory buffer + verbal reflection: 실패 시 자유 형식 반성 텍스트를 episodic memory에 누적해 다음 시도에서 회피하도록 한다. HumanEval 91% pass@1 달성으로 유명하다 [s3].
- OS-Copilot / FRIDAY의 generalist 자가 개선: OS 전반(웹·터미널·파일·앱)에서 누적 스킬을 미학습 앱에 전이해 GAIA 35% 상대 성능 향상 [s4].
- WebRL의 self-evolving curriculum: 실패 시도를 학습 데이터로 환원해 오픈 LLM(Llama-3.1-8B)을 WebArena-Lite에서 4.8% → 42.4%로 끌어올린 온라인 RL 사례 [s5].

### 인용
- [s1] Voyager: An Open-Ended Embodied Agent with Large Language Models — https://arxiv.org/abs/2305.16291
- [s2] ExpeL: LLM Agents Are Experiential Learners — https://arxiv.org/abs/2308.10144
- [s3] Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
- [s4] OS-Copilot: Towards Generalist Computer Agents with Self-Improvement — https://arxiv.org/abs/2402.07456
- [s5] WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning — https://arxiv.org/abs/2411.02337

---

## 14.02 실패 패턴의 축적

- Reflexion의 반성 누적 패턴: 실패마다 자유 형식 텍스트 한 단위를 episodic memory에 더해 단순하지만 강력한 baseline을 제시한다 [s3].
- MAST-Data / MAST taxonomy: UC Berkeley·Stanford 등이 7개 멀티에이전트 프레임워크에서 1,600+ 트레이스를 수집·주석해 14개 실패 모드·3개 카테고리 분류 체계(시스템 설계·에이전트 간 정렬·작업 검증)로 축적 [s6].
- "Large Language Models Cannot Self-Correct Reasoning Yet": LLM이 외부 피드백 없이 추론을 자체 교정하면 오히려 성능이 떨어질 수 있다는 반증으로, 자기교정형 실패 패턴 축적에 신중해야 함을 시사 [s7].

### 인용
- [s3] Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
- [s6] Why Do Multi-Agent LLM Systems Fail? — https://arxiv.org/abs/2503.13657
- [s7] Large Language Models Cannot Self-Correct Reasoning Yet — https://arxiv.org/abs/2310.01798

---

## 14.03 작업별 전략 적응

- PromptAgent의 MCTS 기반 prompt 전략 탐색: 작업별 전문가 수준 prompt를 Monte Carlo Tree Search로 자동 합성해 BBH·도메인 NLP 12개 작업에서 CoT 등 베이스라인을 능가 [s8].
- WebRL의 self-evolving curriculum: 실패 경험을 학습 데이터로 환원해 점점 더 넓은 작업 분포에 정책을 적응시키는 online RL 구조 [s5].
- Voyager의 automatic curriculum + skill library retrieval: 작업 난이도와 환경 상태에 맞춰 다음 도전 과제와 사용할 스킬을 자동으로 결정 [s1].
- EvoAgent의 진화적 멀티에이전트 확장: 단일 전문 에이전트를 진화 연산으로 멀티에이전트로 자동 확장해 작업 분포 변화에 적응 [s9].

### 인용
- [s1] Voyager: An Open-Ended Embodied Agent with Large Language Models — https://arxiv.org/abs/2305.16291
- [s5] WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning — https://arxiv.org/abs/2411.02337
- [s8] PromptAgent: Strategic Planning with Language Models Enables Expert-level Prompt Optimization — https://arxiv.org/abs/2310.16427
- [s9] EvoAgent: Towards Automatic Multi-Agent Generation via Evolutionary Algorithms — https://arxiv.org/abs/2406.14228

---

## 14.04 하네스 구성 자동 최적화

- ADAS / Meta Agent Search: 메타 에이전트가 코드로 정의된 에이전트 정의를 archive에 누적·변이시켜 더 나은 에이전트를 자동 발견하는 새로운 연구 영역 선언 [s10].
- GEPA(Genetic-Pareto) reflective prompt evolution: 자연어 반성만으로 GRPO 대비 35× 적은 rollout으로 평균 6%, 최대 20% 우위, AIME-2025에서 MIPROv2 대비 +12% [s11].
- TextGrad의 textual backpropagation: PyTorch 스타일 API로 compound AI 시스템의 컴포넌트/프롬프트를 자연어 그래디언트로 자동 미분·최적화. GPT-4o GPQA 51→55%, LeetCode-Hard +20% 상대 성능 [s12].
- Self-Taught Optimizer(STOP): scaffold 코드 자체를 모델이 개선하도록 한 재귀적 자기개선 시연. beam search·유전 알고리즘 등 전략이 모델이 스스로 제안됨 [s13].
- AFlow: 에이전틱 워크플로우 자체를 코드로 표현하고 MCTS로 자동 탐색. 6개 벤치마크 평균 5.7% 개선, 일부 작업에서 작은 모델이 GPT-4o를 4.55% 비용으로 능가 [s14].
- MIPROv2 (DSPy 내장 optimizer): 모듈러 LM 프로그램의 instruction·few-shot 데모를 다운스트림 메트릭만으로 공동 최적화. EMNLP 2024 [s15].
- EvoAgent의 진화적 하네스 변형: 사람의 손이 아닌 진화 연산으로 멀티에이전트 하네스 토폴로지를 자동 발전 [s9].
- DSPy 프레임워크 전반: signature·module·optimizer 추상화로 Shopify·Dropbox·AWS 등에서 production 규모의 자동 하네스 최적화를 가능하게 한 de-facto 표준 도구 [s16].

### 인용
- [s9] EvoAgent: Towards Automatic Multi-Agent Generation via Evolutionary Algorithms — https://arxiv.org/abs/2406.14228
- [s10] Automated Design of Agentic Systems — https://arxiv.org/abs/2408.08435
- [s11] GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning — https://arxiv.org/abs/2507.19457
- [s12] TextGrad: Automatic "Differentiation" via Text — https://arxiv.org/abs/2406.07496
- [s13] Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation — https://arxiv.org/abs/2310.02304
- [s14] AFlow: Automating Agentic Workflow Generation — https://arxiv.org/abs/2410.10762
- [s15] Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs — https://arxiv.org/abs/2406.11695
- [s16] DSPy — Program, don't prompt, your LLMs — https://dspy.ai/

---

## 카테고리 전체 출처 인덱스

- [s1] Voyager: An Open-Ended Embodied Agent with Large Language Models — https://arxiv.org/abs/2305.16291
- [s2] ExpeL: LLM Agents Are Experiential Learners — https://arxiv.org/abs/2308.10144
- [s3] Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
- [s4] OS-Copilot: Towards Generalist Computer Agents with Self-Improvement — https://arxiv.org/abs/2402.07456
- [s5] WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning — https://arxiv.org/abs/2411.02337
- [s6] Why Do Multi-Agent LLM Systems Fail? — https://arxiv.org/abs/2503.13657
- [s7] Large Language Models Cannot Self-Correct Reasoning Yet — https://arxiv.org/abs/2310.01798
- [s8] PromptAgent: Strategic Planning with Language Models Enables Expert-level Prompt Optimization — https://arxiv.org/abs/2310.16427
- [s9] EvoAgent: Towards Automatic Multi-Agent Generation via Evolutionary Algorithms — https://arxiv.org/abs/2406.14228
- [s10] Automated Design of Agentic Systems — https://arxiv.org/abs/2408.08435
- [s11] GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning — https://arxiv.org/abs/2507.19457
- [s12] TextGrad: Automatic "Differentiation" via Text — https://arxiv.org/abs/2406.07496
- [s13] Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation — https://arxiv.org/abs/2310.02304
- [s14] AFlow: Automating Agentic Workflow Generation — https://arxiv.org/abs/2410.10762
- [s15] Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs — https://arxiv.org/abs/2406.11695
- [s16] DSPy — Program, don't prompt, your LLMs — https://dspy.ai/
