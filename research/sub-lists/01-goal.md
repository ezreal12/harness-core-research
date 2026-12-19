# 01 목표 하위 리스트

> 1차 카테고리 01 목표의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.
> 출처 본문 전문은 `research/sources/01-goal/` 디렉터리의 개별 마크다운 파일에 백업되어 있습니다.

## 01.01 사용자 의도 이해

- IN3 벤치마크의 "explicit query를 통한 implicit intention 검사" 평가 프로토콜로 사용자 의도 명료화 정확도를 측정할 수 있다. [s1]
- URS(User Reported Scenarios) 데이터셋이 23개국 712명 사용자, 1,846개 실제 사례에서 추출한 6가지 사용자 의도 타입은 멀티 인텐트 분류의 사용자 중심 평가 기준으로 활용된다. [s2]
- VitaBench는 다중 시나리오 작업에서 에이전트가 다중 턴 대화를 거치며 변하는 사용자 의도를 추적하는 능력을 평가하며, 가장 진보된 모델도 cross-scenario 작업의 30%만 성공한다. [s3]
- Qian et al.의 Mistral-Interact는 task vagueness를 사전에 평가한 뒤 사용자 의도를 능동적으로 묻고 실행 가능한 목표로 정제(refine)하는 "사전 명료화(upstream clarification)" 패턴을 제시한다. [s1]
- GPT-4-as-Judge와 사람 선호의 Pearson 상관 0.95/0.94를 보이는 URS 평가 방식은 사용자 의도 충족도 측정에서 자동 judge의 신뢰 가능성을 실증한다. [s2]

### 인용
- [s1] Qian et al., 2024. Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents. ACL 2024. — https://aclanthology.org/2024.acl-long.61/
- [s2] Wang et al., 2024. A User-Centric Multi-Intent Benchmark for Evaluating Large Language Models. EMNLP 2024 (Resource Paper Award). — https://aclanthology.org/2024.emnlp-main.210/
- [s3] He et al., 2025. VitaBench: Benchmarking LLM Agents with Versatile Interactive Tasks in Real-world Applications. arXiv:2509.26490. — https://arxiv.org/abs/2509.26490

## 01.02 요구사항·제약 추적

- "An Interactive Agent for Requirement-Driven Candidate Sourcing"은 자연어 사람 찾기 요청을 정보 검색이 아닌 요구사항 공학 작업으로 재정의하고, bounded elicitation + workflow templates + two-stage commit protocol + bidirectional termination guards로 요구사항 lifecycle을 운영한다. [s4]
- OOMRAM 격자 기반 Neuro-Symbolic 에이전트는 LLM을 비결정적 휴리스틱으로만 두고 결정적 기호 검증기로 모든 구조적 제약을 강제해 hallucinated requirement combinations를 구성적으로 제거한다(자율 벤치마크 100% 커버리지, 0.2% 제약 위반). [s5]
- AEI(Agent Epistemic Integrity)의 4단계 계층(goal validity / action-archetype sequencing / tool-instance selection / invocation-level failure discrimination)은 장기 실행 에이전트가 사용자 목표·약속을 하네스 경계에서 일관되게 보존·추적하는 architectural contract를 정의한다. [s6]
- MUSE는 텍스트 기반 3D 씬 생성을 점적 요구사항 충족(incremental requirement satisfaction)으로 공식화하고, Architect/Sculptor/Inspector 다중 에이전트 + Working/Scene/Skill 메모리로 요구 단위 상태를 추적한다(AuthorBench 편집 풀 99.9% 보존율, 0.6% 의도치 않은 변경). [s7]
- Three-valued(T/I/F: Truth/Indeterminacy/Falsity) 불확실성 점수 프레임워크는 LLM의 요구사항 결정을 검증 전후에 정량화해, 37개 프로젝트 비전 중 35개(94.6%)에서 구조적 불일치를 완전히 제거하고 24.7%가 "discretionary indeterminacy"임을 보였다. [s8]

### 인용
- [s4] He et al., 2026. An Interactive Agent for Requirement-Driven Candidate Sourcing. arXiv:2608.23501. — https://arxiv.org/abs/2608.23501
- [s5] Ibrahim, 2026. Neuro-Symbolic Agents for Hallucination-Free Requirements Reuse. arXiv:2605.01562. — https://arxiv.org/abs/2605.01562
- [s6] Shen, 2026. Neither Layer Alone: Epistemic Integrity Requires Hierarchical Joint Design for Long-Running AI Agents. arXiv:2606.04017. — https://arxiv.org/abs/2606.04017
- [s7] Xu et al., 2026. MUSE: Agentic 3D Scene Authoring via Memory-Grounded Incremental Requirement Satisfaction. arXiv:2606.14168. — https://arxiv.org/abs/2606.14168
- [s8] Ibrahim, 2026. Model-Driven Requirements Configuration with Three-Valued Uncertainty Scoring. arXiv:2607.26220. — https://arxiv.org/abs/2607.26220

## 01.03 모호성 탐지와 질문 판단

- ASPI(Ambiguous-State Prompt Injection)는 728개 task-attack 시나리오에서 명료화 상태 전이가 프롬프트 인젝션 공격 표면을 키운다는 사실을 보인다 — o3는 1.8%→34.0%, Gemini-3-Flash는 2.2%→35.7%로 공격 성공률이 비약적으로 상승한다. [s9]
- Naik et al.의 신경-기호 프레임워크는 교환 메시지에서 incompleteness/ambiguity를 도출 가능한 속성으로 정의하고, "불완전/모호 비율이 높은 데이터셋은 다중 턴이 필요"하며 "대화 길이를 늘리면 불완전성·모호성이 줄어든다"는 실증 결과를 제시한다. [s10]
- IN3 + Mistral-Interact은 (a) task vagueness 사전 평가, (b) 핵심 결여 정보의 능동적 질문, (c) 실행 가능 목표로의 정제 절차를 제시한다. ASPI가 보인 명료화의 보안 위험과 함께, 명료화의 효용-위험 트레이드오프를 짚는 균형 사례다. [s11]
- Naik et al.의 incompleteness/ambiguity 속성은 QA에서 추가 턴이 필요한지, 아니면 답할 수 없는 질문으로 선언할지를 정량적으로 판단하는 신호로 쓰일 수 있다. [s10]
- ASPI의 decomposition 분석은 모호성 상태에서의 취약성이 (1) 상태 의존적 입력 처리 변화, (2) 에이전트가 요청한 명료화 인터페이스라는 채널 특이 효과의 결합임을 보여, "ask vs act" 결정이 단순 UX가 아니라 보안 모델과 직결됨을 시사한다. [s9]

### 인용
- [s9] Sehwag et al., 2026. ASPI: Seeking Ambiguity Clarification Amplifies Prompt Injection Vulnerability in LLM Agents. arXiv:2605.17324. — https://arxiv.org/abs/2605.17324
- [s10] Naik et al., 2025. An Empirical Study of the Role of Incompleteness and Ambiguity in Interactions with Large Language Models. arXiv:2503.17936. — https://arxiv.org/abs/2503.17936
- [s11] Qian et al., 2024. Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents. ACL 2024. — https://aclanthology.org/2024.acl-long.61/

## 01.04 작업 완료 조건 정의

- PAE(Procedure-Aware Evaluation)는 4축(Utility, Efficiency, Interaction Quality, Procedural Integrity)으로 절차를 평가하고 다차원 게이팅으로 corrupt success를 실격 처리한다 — tau-bench에서 보고된 성공의 27~78%가 실제로는 절차/상호작용 무결성 위반인 부패한 성공이었다. [s12]
- Agent Assessment Framework는 MontyCloud 프로덕션 배포 한계를 실증 사례로 인용해, LLM/Memory/Tools/Environment 4개 기둥을 가진 평가 프레임워크를 제시하며 자율 CloudOps에서 기존 지표가 놓치는 행동 이탈을 잡아낸다. [s13]
- Trace Integrity는 트레이스가 (a) 명시적, (b) 실행 가능, (c) 스키마 유효, (d) 연산자 충실, (e) 재현 가능, (f) 답변 일관, (g) 감사 가능해야 한다는 7속성 기준이며, CAIT(정답/무효 트레이스) Rate로 무효 트레이스의 성공 오염을 측정한다 — BIRD Mini-Dev에서 CAIT Rate 45.8~59.1%. [s14]
- TraceGrant는 task-effect lifecycle을 명시적 Contract로 거버넌스한다 — (1) 실행 전 신뢰된 사용자 요청에서 task-effect boundary 도출, (2) 실행 중 Contract가 설정한 권한만 증거가 인스턴스화, (3) 실행 후 **작업 완료를 실제 도구 결과로 검증**(verified task completion against actual tool results). AgentDojo 949건·Agent Security Bench 400건 공격에서 0건 공격 성공. [s15]
- PAE의 모델별 실패 서명(GPT-5: 정책/실행/의도 분산, Kimi-K2-Thinking: 정책 충실도 78%, Mistral-Large-3: 충실도 우세)은 같은 작업 완료 지표 하에서도 모델마다 다른 "진짜 완료" 기준이 필요함을 보여준다. [s12]

### 인용
- [s12] Cao et al., 2026. Beyond Task Completion: Revealing Corrupt Success in LLM Agents through Procedure-Aware Evaluation. arXiv:2603.03116. — https://arxiv.org/abs/2603.03116
- [s13] Akshathala et al., 2025. Beyond Task Completion: An Assessment Framework for Evaluating Agentic AI Systems. arXiv:2512.12791. — https://arxiv.org/abs/2512.12791
- [s14] Dutta & Moharir, 2026. Trace Integrity for LLM Data Agents: A Vision for Auditable Structured Reasoning in Real-World Systems. arXiv:2608.26036. — https://arxiv.org/abs/2608.26036
- [s15] Liao et al., 2026. TraceGrant: A Contract-Governed Security Framework for the Task-Effect Lifecycle of Networked LLM Agents. arXiv:2608.21126. — https://arxiv.org/abs/2608.21126

---

## 카테고리 전체 출처 인덱스

- [s1] Qian et al., 2024. Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents. ACL 2024. — https://aclanthology.org/2024.acl-long.61/
- [s2] Wang et al., 2024. A User-Centric Multi-Intent Benchmark for Evaluating Large Language Models. EMNLP 2024. — https://aclanthology.org/2024.emnlp-main.210/
- [s3] He et al., 2025. VitaBench: Benchmarking LLM Agents with Versatile Interactive Tasks in Real-world Applications. arXiv:2509.26490. — https://arxiv.org/abs/2509.26490
- [s4] He et al., 2026. An Interactive Agent for Requirement-Driven Candidate Sourcing. arXiv:2608.23501. — https://arxiv.org/abs/2608.23501
- [s5] Ibrahim, 2026. Neuro-Symbolic Agents for Hallucination-Free Requirements Reuse. arXiv:2605.01562. — https://arxiv.org/abs/2605.01562
- [s6] Shen, 2026. Neither Layer Alone: Epistemic Integrity Requires Hierarchical Joint Design for Long-Running AI Agents. arXiv:2606.04017. — https://arxiv.org/abs/2606.04017
- [s7] Xu et al., 2026. MUSE: Agentic 3D Scene Authoring via Memory-Grounded Incremental Requirement Satisfaction. arXiv:2606.14168. — https://arxiv.org/abs/2606.14168
- [s8] Ibrahim, 2026. Model-Driven Requirements Configuration with Three-Valued Uncertainty Scoring. arXiv:2607.26220. — https://arxiv.org/abs/2607.26220
- [s9] Sehwag et al., 2026. ASPI: Seeking Ambiguity Clarification Amplifies Prompt Injection Vulnerability in LLM Agents. arXiv:2605.17324. — https://arxiv.org/abs/2605.17324
- [s10] Naik et al., 2025. An Empirical Study of the Role of Incompleteness and Ambiguity in Interactions with Large Language Models. arXiv:2503.17936. — https://arxiv.org/abs/2503.17936
- [s11] Qian et al., 2024. Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents. ACL 2024. — https://aclanthology.org/2024.acl-long.61/
- [s12] Cao et al., 2026. Beyond Task Completion: Revealing Corrupt Success in LLM Agents through Procedure-Aware Evaluation. arXiv:2603.03116. — https://arxiv.org/abs/2603.03116
- [s13] Akshathala et al., 2025. Beyond Task Completion: An Assessment Framework for Evaluating Agentic AI Systems. arXiv:2512.12791. — https://arxiv.org/abs/2512.12791
- [s14] Dutta & Moharir, 2026. Trace Integrity for LLM Data Agents: A Vision for Auditable Structured Reasoning in Real-World Systems. arXiv:2608.26036. — https://arxiv.org/abs/2608.26036
- [s15] Liao et al., 2026. TraceGrant: A Contract-Governed Security Framework for the Task-Effect Lifecycle of Networked LLM Agents. arXiv:2608.21126. — https://arxiv.org/abs/2608.21126

> 참고: [s1]과 [s11]은 동일 논문(ACL 2024 IN3)이며, 사용자 의도 이해와 모호성 탐지의 두 관점에서 각각 인용된다. 본문 백업은 `sources/01-goal/user-intent-understanding-1.md`와 `sources/01-goal/ambiguity-detection-3.md` 두 파일에 분리되어 있다.