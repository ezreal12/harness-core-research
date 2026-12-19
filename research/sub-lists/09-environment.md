# 09 환경 하위 리스트

> 1차 카테고리 09 환경의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.

## 09.01 실제 상태 인식
- OSWorld 369개 실제 컴퓨터 작업의 GUI/파일/앱 상태 인식 격차: 사람 72.36% vs 최고 모델 12.24% — 실패의 주 원인은 "GUI grounding"과 "operational knowledge" 부족이다. [s1]
- SWE-bench(2,294개 GitHub 이슈, 12개 Python 레포)에서 코드베이스의 실제 상태 인식 정확도 — Claude 2의 1.96%라는 초기 정량 실패가 이후 SWE-bench Verified, SWE-bench Multilingual, SWE-bench Live의 출발점이 됐다. [s3]
- WebVoyager 15개 실제 웹사이트 multimodal 작업 59.1% 성공률과 GPT-4V 자동 평가(인간 85.3% 일치) — LMM이 실제 화면 상태를 읽는 능력이 환경 자동화의 병목이라는 직접 증거. [s2]
- SeeClick의 ScreenSpot 벤치마크 — mobile/desktop/web의 GUI grounding 정확도 측정이 "환경 인식의 가장 좁은 정의"에 대한 표준 reference를 제공한다. [s4]
- ShowUI 2B 모델의 zero-shot screenshot grounding 75.1%와 UI-Guided Visual Token Selection — 작은 모델이 화면 상태를 어떻게 읽는지, redundant 영역을 어떻게 제거하는지를 보여주는 reference. [s5]
- Tree Search for LM Agents — VisualWebArena에서 GPT-4o + 트리 탐색이 39.7% 상대 향상 — "환경 인식 정확도가 test-time compute에 어떻게 스케일하는가"라는 비용-정확도 트레이드오프 측정. [s6]

### 인용
- [s1] OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments — https://arxiv.org/abs/2404.07972
- [s2] WebVoyager: Building an End-to-End Web Agent with Large Multimodal Models — https://arxiv.org/abs/2401.13919
- [s3] SWE-bench: Can Language Models Resolve Real-World GitHub Issues? — https://arxiv.org/abs/2310.06770
- [s4] SeeClick: Harnessing GUI Grounding for Advanced Visual GUI Agents — https://arxiv.org/abs/2401.10935
- [s5] ShowUI: One Vision-Language-Action Model for GUI Visual Agent — https://arxiv.org/abs/2411.17465
- [s6] Tree Search for Language Model Agents — https://arxiv.org/abs/2407.01476

---

## 09.02 관찰 정보의 최신성 판단
- R-Tuning(NAACL 2024)의 refusal-aware instruction tuning — "알고 있는 observation vs 모르는 observation"을 구분해 모르는 것은 답변 거부. parametric knowledge 밖의 observation이 fresh한지 판단하는 메커니즘을 학습시킨다. [s7]
- WebVoyager의 "매 step fresh screenshot 강제 캡처" 정책 — stale observation 위험을 환경 차원에서 통제하는 self-discipline 패턴. fresh vs cached observation trade-off가 59.1% vs text-only baseline 격차의 일부를 설명한다. [s8]
- OSWorld의 "초기 상태 setup + 실행 기반 평가" 메커니즘 — GUI state drift로 인한 stale observation 위험을 평가 단계에서 통제하는 표준 프로토콜. fresh state 재시작 시 동일 task를 풀 수 있는지(즉, stale obs에 얼마나 의존했는지)를 정량화할 수 있다. [s9]

### 인용
- [s7] R-Tuning: Instructing Large Language Models to Say `I Don't Know' — https://arxiv.org/abs/2311.09677
- [s8] WebVoyager (freshness 측면) — https://arxiv.org/abs/2401.13919
- [s9] OSWorld (GUI state drift 측면) — https://arxiv.org/abs/2404.07972

---

## 09.03 모델 인식과 실제 상태 동기화
- WebArena(4개 실제 도메인, GPT-4 14.41% vs 인간 78.24%) — LLM mental model과 실제 DOM/URL 상태 사이의 동기화 실패를 정량화한 표준 테스트베드. VisualWebArena·WebArena-Lite·WebArena-Hard 모두 이 동기화 실패에서 출발한다. [s10]
- Inner Monologue의 closed-loop language feedback 구조 — 환경 피드백(success detection, scene description, human interaction)으로 LLM의 mental model을 실제 환경과 매 step reconcile. 이후 ReAct·Reflexion·Voyager·Auto-GUI·ShowUI 등 환경 동기화 기법의 출발점. [s11]
- Auto-GUI의 chain-of-action — 이전 action history + 미래 action plan을 함께 컨텍스트에 넣어 action-level synchronization을 달성. AITW 30K 지시에서 action type 정확도 90%, 전체 성공률 74%로 환경 동기화 실패(error propagation)를 직접 회피하는 접근. [s12]

### 인용
- [s10] WebArena: A Realistic Web Environment for Building Autonomous Agents — https://arxiv.org/abs/2307.13854
- [s11] Inner Monologue: Embodied Reasoning through Planning with Language Models — https://arxiv.org/abs/2207.05608
- [s12] Auto-GUI: You Only Look at Screens: Multimodal Chain-of-Action Agents — https://arxiv.org/abs/2309.11436

---

## 09.04 외부 변화에 대한 적응
- Voyager(Minecraft lifelong learning)의 automatic curriculum + skill library + iterative prompting — 환경이 계속 변하는 상황에서 skill library를 점진적으로 업데이트해 3.3× unique item, 2.3× distance, 15.3× tech tree milestone 가속. 환경 적응 결과를 캐싱하는 메커니즘 reference. [s13]
- WebRL(ICLR 2025)의 self-evolving online curriculum RL — 실패한 시도에서 자동으로 새 학습 task를 생성해 Llama-3.1-8B를 4.8%→42.4%, GLM-4-9B를 6.1%→43%로 끌어올림. GPT-4-Turbo(17.6%)·GPT-4o(13.9%)를 능가. policy distribution drift in online learning 문제를 직접 다룬다. [s14]

### 인용
- [s13] Voyager: An Open-Ended Embodied Agent with Large Language Models — https://arxiv.org/abs/2305.16291
- [s14] WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning — https://arxiv.org/abs/2411.02337

---

## 카테고리 전체 출처 인덱스
- [s1] OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments — https://arxiv.org/abs/2404.07972
- [s2] WebVoyager: Building an End-to-End Web Agent with Large Multimodal Models — https://arxiv.org/abs/2401.13919
- [s3] SWE-bench: Can Language Models Resolve Real-World GitHub Issues? — https://arxiv.org/abs/2310.06770
- [s4] SeeClick: Harnessing GUI Grounding for Advanced Visual GUI Agents — https://arxiv.org/abs/2401.10935
- [s5] ShowUI: One Vision-Language-Action Model for GUI Visual Agent — https://arxiv.org/abs/2411.17465
- [s6] Tree Search for Language Model Agents — https://arxiv.org/abs/2407.01476
- [s7] R-Tuning: Instructing Large Language Models to Say `I Don't Know' — https://arxiv.org/abs/2311.09677
- [s8] WebVoyager (freshness 측면) — https://arxiv.org/abs/2401.13919
- [s9] OSWorld (GUI state drift 측면) — https://arxiv.org/abs/2404.07972
- [s10] WebArena: A Realistic Web Environment for Building Autonomous Agents — https://arxiv.org/abs/2307.13854
- [s11] Inner Monologue: Embodied Reasoning through Planning with Language Models — https://arxiv.org/abs/2207.05608
- [s12] Auto-GUI: You Only Look at Screens: Multimodal Chain-of-Action Agents — https://arxiv.org/abs/2309.11436
- [s13] Voyager: An Open-Ended Embodied Agent with Large Language Models — https://arxiv.org/abs/2305.16291
- [s14] WebRL: Training LLM Web Agents via Self-Evolving Online Curriculum Reinforcement Learning — https://arxiv.org/abs/2411.02337