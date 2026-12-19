# 11 외부 효과 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 11 외부 효과의 2차 주제 5개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보 정리.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.
> 카테고리 11의 2차 주제는 (1) 외부 효과 검증, (2) 취소·보상·반영 절차, (3) 실패 후 외부 노출 제한, (4) 완료된 행동 일관성 보장, (5) 자동 행동 차단·고지의 다섯 가지입니다.

## 표기 규약

- **OSS_EXISTS**: 이미 OSS로 공개되어 연구 가치가 떨어지는 후보 (제외 권고).
- **COMMERCIAL_ONLY**: 상용 제품에만 존재하고 OSS에는 없거나 부분만 있는 후보 (연구 대상으로 적합).
- **RATIONALE**: 후보를 포함한 이유 / 중복 회피 논거.
- **SOURCE_LINKS**: 근거가 된 URL 목록.

---

## 11.01 외부 효과 검증 (Side-effect Verification)

### 2025-2026 트렌드
- Cordon (arXiv:2606.17573, 2026-06)은 도구 호출 단위가 아닌 **task-scoped execution boundary**를 제안한다. shadow state로 reversible mutation을 실행하고 effect outbox로 외부 effect를 staging한 뒤, 최종 commit 전에 의도·lineage·authority·audit를 검증한다. 기존 per-call guardrail을 넘어선 runtime containment boundary라는 표현이 핵심. [s1]
- TraceGrant (arXiv:2608.21126, 2026-08-21)는 "verified task completion against actual tool results"를 보안 프레임워크의 핵심 단계로 둔다. 사전에 사용자 신뢰 요청에서 task-effect boundary Contract를 도출하고, 실행 후에는 **LLM이 아니라 실제 도구 결과로 작업을 검증**한다. AgentDojo 949건·ASB 400건 공격에서 0건 성공. [s2]
- OpenHands Software Agent SDK (arXiv:2511.03690v2, MLSys 2026)는 Action–Execution–Observation 패턴과 SecurityAnalyzer + ConfirmationPolicy로 (a) Pydantic schema 검증, (b) type-safe ToolExecutor 실행, (c) LLM-readable Observation 캡처, (d) high-risk action 사용자 승인, (e) 모든 실행 event log 영구 보존 + replay/재검증을 표준화했다. [s3]
- OpenAI Cookbook의 Sandbox Manifest + outputs 검증 프로토콜은 Manifest가 fresh-session workspace contract로 외부 효과 범위를 선언하고 `outputs/`가 canonical 외부 산출물이며 `memories/`·`sessions/`가 분리된다. post-run `find`+`read`로 LLM final_output과 디스크 artifact를 교차 검증. [s4]
- SWE-bench (Jimenez et al., ICLR 2024) — 2,294개 실제 GitHub 이슈/PR 검증 기준이 실행 가능한 테스트 통과(FAIL_TO_PASS + PASS_TO_PASS)이며 사람/LLM 판단 없이 자동·결정적·재현 가능. 하네스 외부 효과 검증 = 실행 가능한 oracle의 대표 사례. [s5]
- PAE(Procedure-Aware Evaluation, arXiv:2603.03116, 2026-03)는 4축(Utility, Efficiency, Interaction Quality, Procedural Integrity)으로 절차를 평가하고 다차원 게이팅으로 corrupt success를 실격 처리한다. tau-bench에서 보고된 성공의 27~78%가 실제로는 절차/상호작용 무결성 위반. [s6]

### 연구 프로젝트 후보

**A1. Semantic Effect Oracle for Tool-Using Agents**
- 정의: Cordon의 shadow state + effect outbox를 표준 reference로 채택하고, **intent-aware verification oracle**(LLM이 "성공"이라 답한 것 vs 실제 외부 상태 차이가 있는 비율)을 정의해 LangGraph·OpenHands 두 하네스에서 동일 oracle로 검증하는 연구.
- RATIONALE: Cordon은 학위 논문 단계 프리프린트이며 reference 구현 공개 여부가 불확실하다. 검증 oracle은 OSS로 존재하지 않음.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — Cordon은 프리프린트, oracle은 OSS 없음. LangGraph·OpenAI Agents SDK는 검증 oracle을 제공하지 않음.
- SOURCE_LINKS: [s1] Cordon (arXiv:2606.17573) — https://arxiv.org/abs/2606.17573 ; [s5] SWE-bench — https://arxiv.org/abs/2310.06770

**A2. Cross-Harness Effect Replay Bench**
- 정의: 동일 시나리오에서 LangGraph·OpenHands·OpenAI Agents SDK의 "외부 효과 검증" 동작 차이를 측정하는 cross-harness benchmark. (a) 동일 의도인데 다른 외부 결과를 만든 비율, (b) false-success (보고는 성공이나 외부 상태는 미달), (c) false-failure (실제 성공이나 보고는 실패)를 분리 측정.
- RATIONALE: 현 OSS·상용 제품 모두 자체 검증 모델을 가질 뿐 비교 기준이 없음.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — 각 하네스별 검증은 존재하나 cross-harness 비교는 OSS/상용 모두 없음.
- SOURCE_LINKS: [s2] TraceGrant (arXiv:2608.21126) — https://arxiv.org/abs/2608.21126 ; [s3] OpenHands SDK — https://arxiv.org/html/2511.03690v2 ; [s6] PAE — https://arxiv.org/abs/2603.03116

---

## 11.02 취소·보상·반영 절차 (Cancellation, Compensation, Reflection)

### 2025-2026 트렌드
- LangGraph 1.2의 `error_handler` 파라미터는 retry policy가 소진된 후 `NodeError`(node + BaseException) 컨텍스트를 받아 `Command(update=..., goto=...)`로 **compensation branch로 라우팅**할 수 있다. handler 실패 provenance도 checkpointing되어 resume-safe. Saga 패턴을 노드 단위로 노출. [s7]
- LangGraph의 `RunControl` / `GraphDrained` / `request_drain()`은 superstep 경계에서 멈추고 resumable checkpoint를 남기는 **cooperative shutdown**으로 SIGTERM 같은 외부 신호를 처리. [s7]
- Cordon은 reversibility classification을 **irreversible step 직전에 모든 중요 검증을 통과한 후 배치**하도록 디자인하며 retry exhaustion + dead-letter queue + correlation ID 기반 structured telemetry로 외부 효과의 "성공"을 응답 코드가 아니라 보상 가능성·retry 누적·application-level 감사 로그로 판정한다. [s1]
- Microsoft Learn Compensating Transaction 패턴은 보상이 단순 rollback이 아닌 도메인 규칙에 따른 business-specific compensation임을 강조하고, compensable vs irreversible step을 구분한다. 보상 단계는 idempotent하게 설계하고 보상 자체 실패 시 dead-letter queue + alert로 격상. [s8]
- OpenHands SDK의 `OpenAIResponsesCompactionSession.run_compaction({"force": True})` 패턴은 작업 의미 경계(phase boundary)에서 compaction checkpoint를 강제하는 표준 절차를 제공. [s4]
- OpenHands event-sourced state는 base_state.json + Event 디렉터리 dual-path persistence로 **자동 resume**을 보장, 15일 운영 비교에서 V0 대비 system-attributable failure 61% 감소. [s3]

### 연구 프로젝트 후보

**B1. Semantic Compensation Library for Cross-Domain Effects**
- 정의: 파일·HTTP·shell·message·payment 같은 도메인별 외부 효과를 **공통 semantic compensation interface** 아래 표현하되, 각 도메인 의미(예: payment 환불·이메일 발송 취소 vs 회수)를 보존하는 라이브러리. Stripe 환불, Git revert, Slack message delete API를 같은 interface로 wrapping하고, **agent가 의도를 바꾸었을 때 어떤 compensation이 가능한지**를 정량 평가.
- RATIONALE: LangGraph의 error_handler는 graph-level compensation 패턴을 보여주지만 cross-domain semantic compensation library는 OSS로 존재하지 않음. Cordon은 이론.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — Restate·DBOS는 workflow-level 보상만, 도메인별 semantic comp.는 없음.
- SOURCE_LINKS: [s1] Cordon — https://arxiv.org/abs/2606.17573 ; [s7] LangGraph fault tolerance — https://docs.langchain.com/oss/python/langgraph/fault-tolerance ; [s8] Microsoft Compensating Transaction — https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction

**B2. LLM-Plan-Changed Compensation Audit**
- 정의: 에이전트가 작업 도중 계획을 바꿔 이전 예약 효과가 고아 상태가 되는 경우를 식별하는 audit log schema. (a) 의도와 효과의 binding을 보존, (b) plan change 이벤트를 별도로 기록, (c) 고아 효과를 자동 발견하고 사용자/감사자에게 제시.
- RATIONALE: 현재 OSS 하네스는 plan change 이벤트를 별도로 추적하지 않음. OpenHands event log는 모든 변경을 기록하지만 "의도→실제 효과 매칭" 메타데이터는 부족.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — OpenHands event log는 raw event만, 매칭 메타데이터는 없음.
- SOURCE_LINKS: [s3] OpenHands SDK — https://arxiv.org/html/2511.03690v2 ; [s1] Cordon — https://arxiv.org/abs/2606.17573

---

## 11.03 실패 후 외부 노출 제한 (Limiting External Exposure After Failure)

### 2025-2026 트렌드
- Cordon은 runtime containment boundary를 통해 **cross-step violations를 기존 per-call guardrail보다 먼저 발견**하고, irreversible-effect failures를 줄이되 benign completion은 유지한다 (modest approval + latency overhead). [s1]
- LangGraph 1.2의 `set_node_defaults(error_handler=...)` + per-node handler override + NodeTimeoutError는 **consecutive failures 후 자동 fallback**을 가능하게 한다. handler는 retry exhaustion 후에만 발화하며 handler 자체 실패는 bubble up. [s7]
- OpenHands SDK는 **stateless-by-default** + 단일 mutable ConversationState + append-only EventLog로 (a) crash recovery under 20ms, (b) sub-millisecond persist, (c) deterministic replay를 보장. V1에서 system-attributable failure 61% 감소. [s3]
- OpenAI Cookbook의 Sandbox Manifest는 fresh-session workspace contract로 외부 효과 범위를 강제하고 capability list가 효과를 한정한다. memory·sessions 분리. [s4]
- Claude Code의 permission system은 `default`/`plan`/`auto`/`bypassPermissions`/`dontAsk` 등 5단계 모드를 통해 failure 패턴에 따라 권한 표면을 좁힐 수 있다. [s9]
- Claude Code의 `permissions.disableBypassPermissionsMode`/`disableAutoMode`를 managed settings로 배포하면 **mode 자체를 비활성화**하여 정책 우회를 차단. [s9]

### 연구 프로젝트 후보

**C1. Blast-Radius Containment Pattern Library**
- 정의: 연속 실패·시간 초과·권한 침해 감지 시 외부 노출 표면을 점진적으로 축소하는 패턴 라이브러리. (a) failed-N-consecutive 자동 격리, (b) error budget exhaustion 시 자동 pause, (c) blast radius 시각화 UI. Cordon의 runtime containment 경계를 OSS reference로 구현.
- RATIONALE: Cordon은 프리프린트이며 reference 구현 미공개. LangGraph의 error_handler는 graph-level에서만 작동.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — pattern library는 OSS/상용 모두 부재.
- SOURCE_LINKS: [s1] Cordon — https://arxiv.org/abs/2606.17573 ; [s7] LangGraph fault tolerance — https://docs.langchain.com/oss/python/langgraph/fault-tolerance ; [s3] OpenHands SDK — https://arxiv.org/html/2511.03690v2

**C2. Auto-Pause and Recovery Boundary Recorder**
- 정의: 자동 pause가 발동한 시점의 (a) 실행 중인 tool call, (b) staged effect, (c) 보류 중인 sub-agent를 모두 boundary record로 직렬화. resume 시 boundary를 그대로 검증해서 동일 시점부터 안전하게 재개. event-sourced state 위에 얇은 계층.
- RATIONALE: LangGraph의 GraphDrained는 pause/resume의 API만 제공. OpenHands EventLog는 resume 자체는 하지만 "blast radius boundary" 메타데이터는 별도.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — 두 OSS 모두 boundary 메타데이터 표준 부재.
- SOURCE_LINKS: [s7] LangGraph fault tolerance — https://docs.langchain.com/oss/python/langgraph/fault-tolerance ; [s3] OpenHands SDK — https://arxiv.org/html/2511.03690v2

---

## 11.04 완료된 행동 일관성 보장 (Consistency of Completed Actions)

### 2025-2026 트렌드
- OpenHands SDK는 event-sourced state + base_state.json dual-path persistence로 (a) append-only EventLog, (b) ConversationState 단일 진실, (c) sub-millisecond persist, (d) 20ms crash recovery, (e) deterministic replay를 구현. **commit된 행동은 event log에서 절대 변하지 않는다**. [s3]
- OpenAI Cookbook의 `OpenAIResponsesCompactionSession.run_compaction({"force": True})`은 **phase boundary에서 compaction을 강제**하여 compaction 이전의 행동이 compaction 이후 모델에 변형되지 않도록 한다. underlying items before/after 측정으로 checkpoint 효과를 검증. [s4]
- LangGraph의 `Overwrite` type은 reducer를 우회하여 channel을 직접 set하지만 **병렬 실행 시 같은 state key에 대해 한 노드만 허용** (InvalidUpdateError). 이는 완료된 행동이 동시 overwrite로 깨지지 않게 막는 메커니즘. [s7]
- Trace Integrity (arXiv:2608.26036, 2026-08-26)는 trace가 (a) explicit, (b) executable, (c) schema-valid, (d) operator-faithful, (e) replayable, (f) answer-consistent, (g) auditable해야 한다는 7속성 기준이다. CAIT(Correct Answer / Invalid Trace) Rate로 BIRD Mini-Dev에서 45.8~59.1%의 silent failure 노출. [s10]
- AEI (Agent Epistemic Integrity, arXiv:2606.04017, 2026-06)는 **goal validity / action-archetype sequencing / tool-instance selection / invocation-level failure discrimination**의 4단계 계층으로 사용자 목표·약속을 일관되게 보존·추적하는 architectural contract를 정의. "Interface Volatility"라는 failure class를 도입. [s11]
- OpenAI Agents SDK의 Manifest + Capability 분리 + Memory/Outputs 단일 진실은 LLM이 같은 사실을 두 곳에 저장하거나 같은 외부 효과를 두 번 호출하는 일을 도구-제도 수준에서 차단. [s4]

### 연구 프로젝트 후보

**D1. Action-Commitment Idempotency Layer**
- 정의: 외부 효과 호출에 **stable intent/effect ID**를 부여하고 동일 intent ID는 idempotency 보장. (a) provider가 idempotency key를 지원하는 경우, (b) 지원하지 않는 경우 status API reconciliation, (c) 둘 다 안 되는 경우 unknown outcome으로 보존. LLM이 같은 의도를 두 번 표현해도 외부 효과는 한 번만 일어나도록 강제.
- RATIONALE: Stripe API는 idempotency key 표준을 가졌지만 LLM 에이전트 harness 레벨의 cross-tool idempotency layer는 OSS/상용 모두 부재.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — LangGraph retry policy는 동일 노드 중복은 막지만 cross-tool/cross-call 의미적 idempotency는 없음.
- SOURCE_LINKS: [s3] OpenHands SDK — https://arxiv.org/html/2511.03690v2 ; [s4] OpenAI Cookbook — https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction

**D2. Phase-Boundary Consistency Verifier**
- 정의: compaction checkpoint와 phase boundary가 **도구 결과까지 일관**되게 유지되는지 검증하는 reference oracle. (a) boundary 이전 행동은 boundary 이후 모델 컨텍스트에 변형 없이 등장, (b) boundary 시점에 external state의 snapshot이 일관되게 매핑되는지 측정. SWE-bench 스타일 결정적 검증 도입.
- RATIONALE: OpenAI Cookbook는 절차만 설명. 결정적 검증 oracle은 OSS 없음.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — 절차 문서와 best practice만 존재, 검증 oracle 없음.
- SOURCE_LINKS: [s4] OpenAI Cookbook — https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction ; [s10] Trace Integrity — https://arxiv.org/abs/2608.26036

---

## 11.05 자동 행동 차단·고지 (Automatic Action Blocking and Notification)

### 2025-2026 트렌드
- Claude Code permission system (2026 문서)은 tiered 구조로 (a) read-only는 무승인, (b) bash는 명령별 allow/ask/deny 규칙, (c) `Bash(rm *)` 같은 위험 명령은 bare-name deny로 모델 컨텍스트에서 완전 제거, (d) `permissions.disableBypassPermissionsMode` managed setting으로 mode 자체 차단. **permission rules는 모델이 아니라 harness가 enforce**. [s9]
- Claude Code는 Ctrl+E로 low/med/high risk 설명을 LLM에게 생성 요청해 사용자가 결정하도록 돕는다. "Yes, and don't ask again"은 `.claude/settings.local.json`에 영구 저장되며 bash command는 per repo/command, file modification은 session-end 까지. [s9]
- OpenHands SDK의 SecurityAnalyzer + ConfirmationPolicy는 high-risk 동작에 사용자 승인을 강제하고 UserRejectObservation을 별도 event로 기록. [s3]
- TraceGrant은 Contract-governed framework로 (a) trusted user request에서 task-effect boundary 도출, (b) 실행 중 Contract가 설정한 권한만 evidence가 인Instance스화, (c) **작업 완료를 실제 도구 결과로 검증**. 949 AgentDojo + 400 ASB 공격에서 0건 성공. [s2]
- Cordon은 delegated authority를 effect metadata에 묶어 **authority violation을 외부 effect commit 직전에 차단**한다. cross-step violations를 기존 per-call guardrail보다 먼저 발견. [s1]
- ASPI (arXiv:2605.17324, 2026-05)는 o3는 1.8%→34.0%, Gemini-3-Flash는 2.2%→35.7%로 명료화 인터페이스가 prompt injection 표면을 키운다는 사실을 보인다 — confirmation UI 자체가 공격 표면이 됨. [s12]

### 연구 프로젝트 후보

**E1. Confirmation Channel Security Analyzer**
- 정의: confirmation UI(OOB 알림 채널)이 prompt injection 표면이 된다는 ASPI 결과를 토대로, confirmation payload를 (a) 사용자 의도와 분리된 채널, (b) 도구 결과와 분리된 채널로 보내고, LLM의 자연어 해석을 거치지 않는 직렬화된 confirmation protocol을 설계.
- RATIONALE: ASPI 결과는 명료화 채널의 보안 위험을 실증했으나 mitigation은 OSS로 없음.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — Claude Code permission prompt는 plain text 기반, 직렬화·채널 분리 없음.
- SOURCE_LINKS: [s12] ASPI — https://arxiv.org/abs/2605.17324 ; [s9] Claude Code permissions — https://docs.claude.com/en/docs/claude-code/permissions

**E2. Authority-Bound Notification Routing**
- 정의: 외부 효과 발생 시 notification을 (a) 누가 통보받아야 하는지(authority metadata), (b) 어떤 채널로(Slack/email/SMS/PagerDuty), (c) 어느 시점에(commit 전 dry-run preview vs commit 후 audit)를 결정하는 routing 표준. TraceGrant의 delegated authority 메타데이터를 notification 레이어까지 확장.
- RATIONALE: OpenHands ConfirmationPolicy는 approve/reject만 다룸. Cordon은 authority를 effect에 묶지만 notification routing은 미정.
- OSS_EXISTS / COMMERCIAL_ONLY: COMMERCIAL_ONLY — 두 OSS 모두 notification routing 표준 부재.
- SOURCE_LINKS: [s2] TraceGrant — https://arxiv.org/abs/2608.21126 ; [s1] Cordon — https://arxiv.org/abs/2606.17573 ; [s3] OpenHands SDK — https://arxiv.org/html/2511.03690v2

---

## 카테고리 전체 출처 인덱스

- [s1] Chen et al., 2026. **Cordon: Semantic Transactions for Tool-Using LLM Agents**. arXiv:2606.17573. — https://arxiv.org/abs/2606.17573
- [s2] Liao et al., 2026. **TraceGrant: A Contract-Governed Security Framework for the Task-Effect Lifecycle of Networked LLM Agents**. arXiv:2608.21126. — https://arxiv.org/abs/2608.21126
- [s3] Wang et al., 2026. **The OpenHands Software Agent SDK: A Composable and Extensible Foundation for Production Agents** (MLSys 2026). arXiv:2511.03690v2. — https://arxiv.org/html/2511.03690v2
- [s4] OpenAI Cookbook, 2026. **Building Reliable Agents with Memory and Compaction**. — https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction
- [s5] Jimenez et al., 2024. **SWE-bench: Can Language Models Resolve Real-World GitHub Issues?** (ICLR 2024). arXiv:2310.06770. — https://arxiv.org/abs/2310.06770
- [s6] Cao, Driouich, Thomas, 2026. **Beyond Task Completion: Revealing Corrupt Success in LLM Agents through Procedure-Aware Evaluation**. arXiv:2603.03116. — https://arxiv.org/abs/2603.03116
- [s7] LangChain, 2026. **LangGraph Fault tolerance — Retries, timeouts, error handlers, graceful shutdown**. — https://docs.langchain.com/oss/python/langgraph/fault-tolerance
- [s8] Microsoft Azure Architecture Center, 2026. **Compensating Transaction Pattern**. — https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction
- [s9] Anthropic, 2026. **Claude Code — Configure permissions**. — https://docs.claude.com/en/docs/claude-code/permissions
- [s10] Dutta & Moharir, 2026. **Trace Integrity for LLM Data Agents: A Vision for Auditable Structured Reasoning in Real-World Systems**. arXiv:2608.26036. — https://arxiv.org/abs/2608.26036
- [s11] Shen, 2026. **Neither Layer Alone: Epistemic Integrity Requires Hierarchical Joint Design for Long-Running AI Agents**. arXiv:2606.04017. — https://arxiv.org/abs/2606.04017
- [s12] Sehwag et al., 2026. **ASPI: Seeking Ambiguity Clarification Amplifies Prompt Injection Vulnerability in LLM Agents**. arXiv:2605.17324. — https://arxiv.org/abs/2605.17324

## 보충 참조 (OSS 검증)
- OpenHands/OpenHands GitHub repository (85.8k★) — https://github.com/OpenHands/OpenHands
- LangGraph Use graph API (Send, Overwrite) — https://docs.langchain.com/oss/python/langgraph/use-graph-api
- LangGraph Subgraphs (per-invocation/per-thread persistence) — https://docs.langchain.com/oss/python/langgraph/use-subgraphs

---

## 요약 표 — 10개 후보 비교

| ID | 2차 주제 | 후보명 | OSS_EXISTS / COMMERCIAL_ONLY | 핵심 차별성 |
|---|---|---|---|---|
| A1 | 외부 효과 검증 | Semantic Effect Oracle for Tool-Using Agents | COMMERCIAL_ONLY | cross-harness intent-aware oracle |
| A2 | 외부 효과 검증 | Cross-Harness Effect Replay Bench | COMMERCIAL_ONLY | false-success/false-failure 분리 측정 |
| B1 | 취소·보상·반영 | Semantic Compensation Library for Cross-Domain Effects | COMMERCIAL_ONLY | cross-domain 의미 보존 보상 |
| B2 | 취소·보상·반영 | LLM-Plan-Changed Compensation Audit | COMMERCIAL_ONLY | plan change 시 고아 효과 식별 |
| C1 | 실패 후 노출 제한 | Blast-Radius Containment Pattern Library | COMMERCIAL_ONLY | 연속 실패 시 노출 표면 점진 축소 |
| C2 | 실패 후 노출 제한 | Auto-Pause and Recovery Boundary Recorder | COMMERCIAL_ONLY | blast radius boundary 직렬화 |
| D1 | 완료 행동 일관성 | Action-Commitment Idempotency Layer | COMMERCIAL_ONLY | cross-tool 의미적 idempotency |
| D2 | 완료 행동 일관성 | Phase-Boundary Consistency Verifier | COMMERCIAL_ONLY | 결정적 phase boundary oracle |
| E1 | 자동 차단·고지 | Confirmation Channel Security Analyzer | COMMERCIAL_ONLY | confirmation UI injection mitigation |
| E2 | 자동 차단·고지 | Authority-Bound Notification Routing | COMMERCIAL_ONLY | delegated authority → notification routing |

> 모든 10개 후보는 OSS로 완전 구현되지 않았거나 상용 제품에만 부분적으로 존재한다. 4-12개월 내 연구로 investigable한 범위이며, harness-core-research의 "공통 운영 계층" 범위와 일치한다 (특정 vertical SaaS 또는 고객 UI는 제외).