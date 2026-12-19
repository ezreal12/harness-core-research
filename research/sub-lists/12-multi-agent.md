# 12 멀티에이전트 하위 리스트

> 1차 카테고리 12 멀티에이전트의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.

## 12.01 역할 분배
- AutoGen의 사용자 정의 가능한 conversable 에이전트와 GroupChatManager가 다중 역할의 발언 순서를 자동 조율하는 "역할·페르소나 선언형 구성" 기법 [s1]
- MetaGPT의 Product Manager→Architect→Engineer→QA SOP와 어셈블리 라인형 핸드오프를 통해 "도메인 전문 역할의 명시적 분업"을 구현한 사례 [s2]
- ChatDev의 워터폴 단계별 CEO/CTO/Programmer/Reviewer/Tester 분담과 "communicative dehallucination"으로 "단계 기반 분업 + 동일 역할 내 자가 검증"을 결합한 설계 [s3]
- AgentVerse의 Recruitment→Decision→Action→Evaluation 4단계에서 매 라운드 역할 풀을 재모집하는 "동적 역할 재구성" 메커니즘 [s4]
- 사회심리학 기반 2×2 조합 실험(성격: easy-going/overconfident × 사고 패턴: debate/reflection)으로 측정한 "성격·사고유형 기반 역할 분배" 효과 [s5]

### 인용
- [s1] AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation — https://arxiv.org/abs/2308.08155
- [s2] MetaGPT: Meta Programming for A Multi-Agent Collaborative Framework — https://arxiv.org/abs/2308.00352
- [s3] ChatDev: Communicative Agents for Software Development — https://arxiv.org/abs/2307.07924
- [s4] AgentVerse: Facilitating Multi-Agent Collaboration and Exploring Emergent Behaviors — https://arxiv.org/abs/2308.10848
- [s5] Exploring Collaboration Mechanisms for LLM Agents: A Social Psychology View — https://arxiv.org/abs/2310.02124

---

## 12.02 에이전트 선택
- RouteLLM이 인간 선호 데이터로 학습한 라우터로 매 쿼리마다 강한 모델과 약한 모델을 선택해 비용을 2배 이상 줄인 "능력 기반 비용 효율 라우팅" 기법 [s6]
- DyLAN의 "Agent Importance Score" 기반 비지도 팀 선발로 작업에 가장 기여하는 에이전트를 사전 1회 시험으로 골라내는 "동적 팀 선발(dynamic team selection)" 알고리즘 [s7]
- OpenHands의 CodeAct/Planner/Browser/Critic 전문 에이전트 풀에서 작업 단계별로 에이전트를 디스패치하는 "오픈 플랫폼 수준 에이전트 선택·라우팅" 인프라 [s8]
- LLM 기반 멀티에이전트 서베이의 "에이전트 프로파일링" 절이 정리한 능력·페르소나·전문성 기준 분류(capability, persona, expertise 등) [s9]

### 인용
- [s6] RouteLLM: Learning to Route LLMs with Preference Data — https://arxiv.org/abs/2406.18665
- [s7] A Dynamic LLM-Powered Agent Network for Task-Oriented Agent Collaboration — https://arxiv.org/abs/2310.02170
- [s8] OpenHands: An Open Platform for AI Software Developers as Generalist Agents — https://arxiv.org/abs/2407.16741
- [s9] Large Language Model based Multi-Agents: A Survey of Progress and Challenges — https://arxiv.org/abs/2402.01680

---

## 12.03 통신량 최적화
- iAgents의 InfoNav 추론 메커니즘이 140명·588관계·약 70,000 메시지 규모에서도 작업 해결에 필요한 정보만 교환해 3분 안에 작업을 끝내는 "정보 비대칭 환경 선별 통신" 기법 [s10]
- Agent Forest가 N개 에이전트를 서로 통신시키지 않고 다수결만으로 통합해 통신 오버헤드를 사실상 0으로 만드는 "통신 제거 + 다수결" baseline [s11]
- 사회심리학 기반 4조합 실험이 "어떤 협업 패턴(easy-going + debate)이 정확도를 유지하면서도 API 토큰을 줄이는지"를 측정한 "토큰 비용 기준 통신 패턴 최적화" 실증 [s5]
- (보조) Collaboration Mechanisms 논문은 본 항목의 정확도와 토큰 효율 trade-off 측정 결과로 위 [s5]에 함께 인용됨

### 인용
- [s10] Autonomous Agents for Collaborative Task under Information Asymmetry (iAgents) — https://arxiv.org/abs/2406.14928
- [s11] More Agents Is All You Need — https://arxiv.org/abs/2402.05120
- [s5] Exploring Collaboration Mechanisms for LLM Agents: A Social Psychology View — https://arxiv.org/abs/2310.02124

---

## 12.04 결과 통합
- LLM-Blender의 PairRanker(쌍대 비교 랭킹) + GenFuser(상위 후보 생성·융합)로 다수 LLM의 출력을 결합한 "쌍대 랭킹 + 생성적 융합" 프레임워크 [s12]
- DyLAN이 선발된 에이전트들의 결과를 DAG 형태로 누적·병합해 MMLU 일부 과목에서 정확도를 최대 25.0% 끌어올린 "동적 그래프 기반 점진적 결과 통합" 사례 [s7]
- Agent Forest의 샘플링 + 다수결 voting이 작업 난이도와 에이전트 수에 따라 정확도를 확장시킨 "샘플링 + 다수결" baseline [s11]

### 인용
- [s12] LLM-Blender: Ensembling Large Language Models with Pairwise Ranking and Generative Fusion — https://arxiv.org/abs/2306.02561
- [s7] A Dynamic LLM-Powered Agent Network for Task-Oriented Agent Collaboration — https://arxiv.org/abs/2310.02170
- [s11] More Agents Is All You Need — https://arxiv.org/abs/2402.05120

---

## 12.05 집단 오류 억제
- MAD(Multi-Agent Debate)가 "Degeneration-of-Thought(DoT)" 문제를 "tit for tat" 토론으로 억제해 자가 반성만으로는 못 깨는 초기 확신 편향을 교정한 표준 사례 [s13]
- "LLMs Cannot Self-Correct Reasoning Yet"이 외부 피드백 없는 자가 수정이 오히려 성능을 떨어뜨릴 수 있음을 보여, 다중 에이전트 상호 견제 기반 집단 오류 억제 기법의 필요성을 정당화 [s14]
- AgentVerse가 그룹 내 사회적 행동(순응, 전문화, 반발)의 출현을 분석하고 부정적 사회 행동을 완화하는 전략을 제시한 "집단 역학 관점 그룹 오류 분석" 사례 [s4]

### 인용
- [s13] Encouraging Divergent Thinking in Large Language Models through Multi-Agent Debate — https://arxiv.org/abs/2305.19118
- [s14] Large Language Models Cannot Self-Correct Reasoning Yet — https://arxiv.org/abs/2310.01798
- [s4] AgentVerse: Facilitating Multi-Agent Collaboration and Exploring Emergent Behaviors — https://arxiv.org/abs/2308.10848

---

## 카테고리 전체 출처 인덱스
- [s1] AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation — https://arxiv.org/abs/2308.08155
- [s2] MetaGPT: Meta Programming for A Multi-Agent Collaborative Framework — https://arxiv.org/abs/2308.00352
- [s3] ChatDev: Communicative Agents for Software Development — https://arxiv.org/abs/2307.07924
- [s4] AgentVerse: Facilitating Multi-Agent Collaboration and Exploring Emergent Behaviors — https://arxiv.org/abs/2308.10848
- [s5] Exploring Collaboration Mechanisms for LLM Agents: A Social Psychology View — https://arxiv.org/abs/2310.02124
- [s6] RouteLLM: Learning to Route LLMs with Preference Data — https://arxiv.org/abs/2406.18665
- [s7] A Dynamic LLM-Powered Agent Network for Task-Oriented Agent Collaboration — https://arxiv.org/abs/2310.02170
- [s8] OpenHands: An Open Platform for AI Software Developers as Generalist Agents — https://arxiv.org/abs/2407.16741
- [s9] Large Language Model based Multi-Agents: A Survey of Progress and Challenges — https://arxiv.org/abs/2402.01680
- [s10] Autonomous Agents for Collaborative Task under Information Asymmetry (iAgents) — https://arxiv.org/abs/2406.14928
- [s11] More Agents Is All You Need — https://arxiv.org/abs/2402.05120
- [s12] LLM-Blender: Ensembling Large Language Models with Pairwise Ranking and Generative Fusion — https://arxiv.org/abs/2306.02561
- [s13] Encouraging Divergent Thinking in Large Language Models through Multi-Agent Debate — https://arxiv.org/abs/2305.19118
- [s14] Large Language Models Cannot Self-Correct Reasoning Yet — https://arxiv.org/abs/2310.01798
