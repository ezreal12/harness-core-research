# 10 오류 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 10 오류(Error handling)의 2차 주제 4개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 10.01 실패 유형 우선 순위화 (Failure Type Prioritization)

### 2025-2026 트렌드
- MAST-Data(Cemri et al., arXiv:2503.13657, 2025): 14 multi-agent failure mode를 3개 카테고리 (system design / inter-agent misalignment / task verification)로 분류. 1,600+ trace, 7개 멀티에이전트 프레임워크. [s1]
- When KV Cache Reuse Fails(Liang et al., arXiv:2601.08343, 2026): judge 단계 KV cache 재사용이 Judge Consistency Rate(JCR)을 떨어뜨림. cross-candidate interaction이 dense-prefill 결정 보장에 결정적. [s2]
- Gema et al. (TMLR 12/2025, arXiv:2507.14417): Inverse Scaling 5가지 failure mode (distraction / framing overfit / spurious correlation / focus loss / self-preservation). [s3]
- Halton Failure Mode Classification(2024): 자연어 task의 실패를 8개 모드로 분류. [s4]
- Bursted tool calls(Liu et al., 2024): tool call burst가 failure mode의 indicator. [s5]

### 연구 프로젝트 후보
- **A1. Failure Mode Severity Quantifier**: 14 MAST failure mode + 5 inverse scaling failure mode를 통합한 severity scorer. 4-6개월. RATIONALE: MAST 분류 체계는 정성적, severity 정량화 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. Cross-harness failure classifier consistency oracle**: LangGraph·OpenAI·DSPy의 같은 trajectory에 대한 failure classification 일치율 측정. 4-6개월. RATIONALE: harness 간 failure 분류 일관성 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Cemri et al., 2025. MAST-Data. — https://arxiv.org/abs/2503.13657
- [s2] Liang et al., 2026. KV Cache Reuse Fails. — https://arxiv.org/abs/2601.08343
- [s3] Gema et al., 2025. Inverse Scaling in TTC (TMLR 2025). — https://arxiv.org/abs/2507.14417
- [s4] Halton Failure Mode. — https://arxiv.org/abs/2405.18402
- [s5] Liu et al., 2024. Bursted tool calls. — https://arxiv.org/abs/2406.19327

---

## 10.02 실패 원인별 재시도 (Retry by Failure Cause)

### 2025-2026 트렌드
- LangGraph 1.2 error_handler(2026): retry exhaustion 후 `NodeError` 컨텍스트를 받아 `Command(update=..., goto=...)`로 compensation branch 라우팅. handler 실패 provenance도 resume-safe. [s6]
- LangGraph NodeTimeoutError + consecutive failures 자동 fallback: handler는 retry exhaustion 후에만 발화. [s6]
- Reflexion retry(Shinn et al., 2023, arXiv:2303.11366): 실패 후 reflection으로 action 재시도. [s7]
- Corrective RAG(Yan et al., 2024, arXiv:2401.15884): retrieval 결과 평가 + 재시도. [s8]
- Agent Contracts(arXiv:2601.08815 v3, 2026): input/output·자원 제약·시간 경계·성공 기준을 단일 contract로 묶음. 보존 법칙. [s9]
- Cordon(arXiv:2606.17573, 2026): reversibility classification + retry exhaustion + dead-letter queue + correlation ID 기반 structured telemetry. [s10]

### 연구 프로젝트 후보
- **B1. Failure-cause-aware retry policy**: 실패 모드별 최적 retry 전략을 자동 선택하는 정책. 4-6개월. RATIONALE: MAST 14 failure mode와 retry 전략 매핑 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Compensation library**: 도메인별 외부 효과의 의미 보존 compensation library (파일·HTTP·shell·message·payment). 6-10개월. RATIONALE: cross-domain semantic compensation library 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s6] LangGraph fault tolerance. — https://docs.langchain.com/oss/python/langgraph/fault-tolerance
- [s7] Shinn et al., 2023. Reflexion. — https://arxiv.org/abs/2303.11366
- [s8] Yan et al., 2024. Corrective RAG. — https://arxiv.org/abs/2401.15884
- [s9] Ye & Tan, 2026. Agent Contracts. — https://arxiv.org/abs/2601.08815
- [s10] Chen et al., 2026. Cordon. — https://arxiv.org/abs/2606.17573

---

## 10.03 비복구·복구 불가 처리 (Irrecoverable Failure Handling)

### 2025-2026 트렌드
- Cordon(arXiv:2606.17573, 2026): irreversibility classification으로 irreversible step 직전에 모든 중요 검증 통과 후 배치. retry exhaustion + dead-letter queue + application-level audit log. [s10]
- Microsoft Compensating Transaction 패턴: 보상이 단순 rollback이 아닌 business-specific compensation. compensable vs irreversible step 구분. 보상 실패 시 dead-letter queue + alert 격상. [s11]
- Agent Contracts 보존 법칙(arXiv:2601.08815): delegated budget이 parent constraint를 존중, multi-agent 위임 0 violations. [s9]
- OpenHands event-sourced state: base_state.json + Event 디렉터리 dual-path persistence로 자동 resume. 15일 운영 비교에서 system-attributable failure 61% 감소. [s12]
- LangGraph cooperative shutdown: `RunControl` / `GraphDrained` / `request_drain()`으로 superstep 경계에서 멈추고 resumable checkpoint. SIGTERM 같은 외부 신호 처리. [s6]

### 연구 프로젝트 후보
- **C1. Dead-letter queue with retry envelope**: 모든 비복구·이벤트가 DLQ에 기록되며 retry 결정 envelope 보존. 4-6개월. RATIONALE: DLQ + retry envelope 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Audit trail for irreversible actions**: 모든 비복구·작업이 audit trail에 signed로 기록. 4-8개월. RATIONALE: audit trail 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s11] Microsoft Compensating Transaction. — https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction
- [s12] Wang et al., 2026. OpenHands SDK (MLSys 2026). — https://arxiv.org/html/2511.03690v2

---

## 10.04 외부 효과에 따른 동작 검증 (Behavior Verification by External Effects)

### 2025-2026 트렌드
- Cordon semantic transactions(2026): runtime containment boundary + cross-step violation detection. [s10]
- TraceGrant(arXiv:2608.21126, 2026): verified task completion against actual tool results. AgentDojo 949건·ASB 400건 공격에서 0건 성공. [s13]
- OpenHands SDK SecurityAnalyzer + ConfirmationPolicy: high-risk 동작에 사용자 승인 강제, UserRejectObservation 별도 event 기록. [s12]
- OpenAI Cookbook Sandbox Manifest: fresh-session workspace contract로 외부 효과 범위 강제, capability list가 효과를 한정. post-run `find`+`read`로 LLM final_output과 디스크 artifact 교차 검증. [s14]
- SWE-bench Verified(Jimenez et al., ICLR 2024): FAIL_TO_PASS/PASS_TO_PASS 이중 테스트 기준. [s15]
- PAE(arXiv:2603.03116, 2026): 4축 평가 (Utility, Efficiency, Interaction Quality, Procedural Integrity) + multi-dimension gating으로 corrupt success 실격. tau-bench에서 보고된 성공의 27-78%가 절차/상호작용 무결성 위반. [s16]

### 연구 프로젝트 후보
- **D1. Effect verification oracle cross-harness**: LangGraph·OpenHands·OpenAI Agents SDK의 외부 효과 검증 oracle 비교. 4-8개월. RATIONALE: cross-harness 외부 효과 검증 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Cross-harness effect replay bench**: 동일 시나리오에서 LangGraph·OpenHands·OpenAI Agents SDK의 "외부 효과 검증" 동작 차이 측정. 4-8개월. RATIONALE: cross-harness 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s13] Liao et al., 2026. TraceGrant. — https://arxiv.org/abs/2608.21126
- [s14] OpenAI Cookbook. — https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction
- [s15] Jimenez et al., 2024. SWE-bench. — https://arxiv.org/abs/2310.06770
- [s16] Cao et al., 2026. PAE. — https://arxiv.org/abs/2603.03116

---

## 카테고리 전체 출처 인덱스
- [s1] Cemri et al., 2025. MAST-Data. — https://arxiv.org/abs/2503.13657
- [s2] Liang et al., 2026. KV Cache Reuse Fails. — https://arxiv.org/abs/2601.08343
- [s3] Gema et al., 2025. Inverse Scaling in TTC. — https://arxiv.org/abs/2507.14417
- [s4] Halton Failure Mode. — https://arxiv.org/abs/2405.18402
- [s5] Liu et al., 2024. Bursted tool calls. — https://arxiv.org/abs/2406.19327
- [s6] LangGraph fault tolerance. — https://docs.langchain.com/oss/python/langgraph/fault-tolerance
- [s7] Shinn et al., 2023. Reflexion. — https://arxiv.org/abs/2303.11366
- [s8] Yan et al., 2024. Corrective RAG. — https://arxiv.org/abs/2401.15884
- [s9] Ye & Tan, 2026. Agent Contracts. — https://arxiv.org/abs/2601.08815
- [s10] Chen et al., 2026. Cordon. — https://arxiv.org/abs/2606.17573
- [s11] Microsoft Compensating Transaction. — https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction
- [s12] Wang et al., 2026. OpenHands SDK. — https://arxiv.org/html/2511.03690v2
- [s13] Liao et al., 2026. TraceGrant. — https://arxiv.org/abs/2608.21126
- [s14] OpenAI Cookbook. — https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction
- [s15] Jimenez et al., 2024. SWE-bench. — https://arxiv.org/abs/2310.06770
- [s16] Cao et al., 2026. PAE. — https://arxiv.org/abs/2603.03116