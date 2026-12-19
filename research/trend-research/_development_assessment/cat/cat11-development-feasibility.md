# Category 11 — 효과/Effect

총 8개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 0개
- B. harness-development-feasible: 1개
- C. both: 6개
- D. neither: 1개

카테고리 archetype: LLM이 발행한 외부 효과의 의도·영향·복구·승인을 4축으로 측정·포함·격리·재개하는 외부 무결성 계층. Shadow state + effect outbox, plan-change orphan detection, blast-radius shrinking, phase-boundary consistency 등이 핵심 패턴. artifact_type 분포: skill 6 / standard 1.

## A. skill-development-feasible

(없음)

## B. harness-development-feasible

### 11-1-2: Semantic Compensation Library for Cross-Domain Effects
- artifact_type: skill
- tier: B
- portability: 3
- depends_on: [11-2-3] (의존성 역참조 — manifest 상 11-2-3도 11-1-2에 depends_on, 순환)
- 분류 사유: Stripe/GitHub/Slack/Email provider SDK 직접 호출이라는 본질적 network side effect가 있고, `pause_for_human`은 tool-call 차단 hook을 요구하며, 도메인 정책 drift로 per-provider adapter가 강제되어 표준 skill I/O만으로 표현 불가 → B.5/B.1 충족.
- 선행 의존성: 11-2-3(Plan-Changed Audit)이 컴패니언 executor로 동반 필요. cat02 contract primitive의 의미 보존 메타가 보상 action 정의에 차용됨.
- 구현 참고: `CompensationRequest{compensable, irreversible, semantically_equivalent, idempotent}` 인터페이스로 provider wrapper를 묶고, 보상 후보 + semantic_preserved_flag를 출력. Stripe refund≠역이체, recall≠삭제 메타 보존이 novel contribution.

## C. both (skill + harness)

### 11-1-0: Semantic Effect Oracle for Tool-Using Agents
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: [] (의존성 없음, 카테고리 11의 foundation reference)
- 분류 사유: divergence_rate / shadow_state_diff / outbox_verdict 산출 함수는 skill로 wrap 가능하지만, 실제 shadow simulator는 tool-call 직전 intercept가 필요하고 effect outbox는 commit-stage harness hook을 요구 → C.1/C.2 충족.
- 선행 의존성: 없음 (다른 11.x 프로젝트의 reference oracle).
- 구현 참고: Cordon-style shadow state + effect outbox 패턴 표준 reference. 도메인별 divergence threshold가 calibration 입력. 11-1-1(Replay Bench), 11-3-7(Phase-Boundary), cat09-NearMiss-Audit가 이 oracle을 consumption.

### 11-2-3: LLM-Plan-Changed Compensation Audit
- artifact_type: skill
- tier: A
- portability: 4
- depends_on: [11-1-2] (manifest 상 순환 — 11-1-2도 11-2-3에 depends_on)
- 분류 사유: IntentEffectEnvelope v1 스키마 검증과 orphan_effect_set 산출은 portable skill이지만, log ingest는 OpenHands SDK event log / LangGraph checkpoint / raw JSON 등 harness-specific adapter를 요구하고 silent re-plan의 LLM semantic probe는 harness hook 단계에 개입 → C.1/C.2 충족.
- 선행 의존성: 11-1-2(Compensation Library)가 executor로 동반되어야 orphan effect 자동 보상 가능. cat07-task-provenance와 이중 audit chain 형성.
- 구현 참고: `re_plan_detection: 'surface+semantic'`, `reconciliation_oracle: required`로 surface·semantic 두 축 re-plan 탐지. cat14-postmortem 입력으로 직접 연결.

### 11-2-4: Blast-Radius Containment Pattern Library
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: [11-2-3, 11-3-6] (둘 다 cat11 내부 의존)
- 분류 사유: consecutive-failure counter / error budget / isolation gate 패턴 primitive는 skill로 wrap 가능하지만, runtime containment는 LangGraph TimeoutPolicy / OpenHands SDK sandbox / Claude Code permission mode 등 harness retry/timeout 표면에 hook 필요. visualization은 OTel metric pipeline을 요구 → C.1/C.2/B.5 충족.
- 선행 의존성: 11-2-3(Plan-Changed Audit)의 orphan 빈도로 threshold 보정, 11-3-6(Idempotency Layer)이 paused call의 dedup safety net.
- 구현 참고: `thresholds:{consecutive_failures:N, error_budget:X, time_window:T}`, Cordon-style runtime containment boundary, error_budget exhaustion 시 cat15-safety-conditional-coverage 자동 trigger.

### 11-3-6: Action-Commitment Idempotency Layer
- artifact_type: skill
- tier: B
- portability: 3
- depends_on: [11-1-0]
- 분류 사유: 3-tier dedup 로직(provider_key / status_reconciliation / unknown_outcome)은 portable skill이지만, `unknown_outcome_policy: pause_or_escalate`는 pre-tool-call harness hook이 필수이고 provider-key tier는 Stripe Idempotency-Key / GitHub dedupe / Slack 등 per-provider adapter 강제 → C.1/C.2/B.1 충족.
- 선행 의존성: 11-1-0(Effect Oracle)의 shadow/outbox 패턴 차용. Blast-Radius pause의 dedup safety net, Plan-Changed Audit의 orphan surface 역할.
- 구현 참고: `intent_id_format: 'stable_hash'`로 intent/effect ID 안정화, 3단 fallback으로 unknown outcome 보존, 11-2-4(Blast-Radius)와 쌍을 이루어 paused effect의 중복 차단.

### 11-3-7: Phase-Boundary Consistency Verifier
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: [11-1-0]
- 분류 사유: SWE-bench-deterministic verifier 자체는 portable (pre/post boundary checkpoint + context 비교)지만, boundary trigger 위치가 OpenAI CompactionSession / LangGraph superstep / DBOS Postgres-checkpoint 등 harness-specific하여 adapter 필요. silent-fail detector는 매 boundary마다 호출되어야 하므로 harness context-assembly 단계에 개입 → C.1/C.2 충족.
- 선행 의존성: 11-1-0(Effect Oracle)의 shadow/outbox 패턴이 snapshot 생성에 차용. 11-3-6(Idempotency Layer)이 경계 후 중복 차단.
- 구현 참고: `verifier_style: 'SWE-bench-deterministic'`, `snapshot_layer: ['internal-context','external-state']` 2축. Trace Integrity CAIT framing으로 silent_fail_detection.

### 11-4-8: Confirmation Channel Security Analyzer
- artifact_type: skill
- tier: A
- portability: 5
- depends_on: [cat02-out-of-band-approval] (cat02-out-of-band-approval은 manifest에 존재하지 않음 — 의존성 미구현 플래그)
- 분류 사유: 728-scenario ASPI 시뮬레이션과 channel-attestation을 출력하는 analyzer는 portable skill이지만, 직렬화 프로토콜 실제 배포는 harness permission/approval UI 표면(Claude Code plain-text vs LangGraph interrupt typed Command)에 hook 필요. oob_definition이 미정의 시 reference eval만 가능 → C.1/C.2 + D.6 부분 충족.
- 선행 의존성: **cat02-out-of-band-approval이 manifest에 미존재**. analyzer skill 자체는 독립 구현 가능하나, 직렬화 OOB 채널의 reference definition이 없어 eval_scenarios 728의 ground truth가 부분 미정의. cat02가 구현되어야 완전 동작.
- 구현 참고: `separation:['intent-channel','result-channel']`, `protocol: 'serialized-json|signature'`로 채널 분리. 11-1-1(Replay Bench)의 scenario-equivalence layer를 attack surface 측정에 차용.

## D. neither

### 11-1-1: Cross-Harness Effect Replay Bench
- artifact_type: standard
- tier: A
- portability: 4
- depends_on: [11-1-0]
- 분류 사유: 본질이 cross-harness benchmark protocol — scenario set + diff matrix가 산출 artifact. cross-harness scenario equivalence layer 자체가 load-bearing 미해결 연구 문제이고, external-state oracle가 per-harness trusted sink reconciliation 필요 → D.3(벤치마크 데이터셋/평가 환경) + D.5(reference impl 없음, 연구 문제 잔존) 충족.
- 선행 의존성: 11-1-0(Effect Oracle)이 divergence metric의 채점 심판. 11-2-3(Plan-Changed Audit)의 audit log schema가 replay 입력으로 차용.
- 구현 참고: `harnesses:['LangGraph','OpenHands','OpenAI_Agents_SDK']`, `scenario_equivalence_layer: required`, `external_state_oracle: required`. 동일 시나리오를 3개 harness에 흘려 false_success_rate / false_failure_rate / replay_diff 산출.

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 11-1-0 | Semantic Effect Oracle for Tool-Using Agents | B | skill | C | divergence 산출 함수는 skill, shadow sim + effect outbox는 harness tool-call hook 필수 |
| 11-1-1 | Cross-Harness Effect Replay Bench | A | standard | D | 본질이 cross-harness benchmark protocol이며 scenario equivalence가 미해결 연구 문제 |
| 11-1-2 | Semantic Compensation Library for Cross-Domain Effects | B | skill | B | Stripe/GitHub/Slack/Email provider SDK 직접 호출이라는 network side effect + pause_for_human hook 강제 |
| 11-2-3 | LLM-Plan-Changed Compensation Audit | A | skill | C | IntentEffectEnvelope 스키마는 portable, log ingest + silent re-plan probe는 harness hook 필요 |
| 11-2-4 | Blast-Radius Containment Pattern Library | B | skill | C | pattern primitive는 skill, runtime containment는 harness retry/timeout 표면 hook 필요 |
| 11-3-6 | Action-Commitment Idempotency Layer | B | skill | C | 3-tier dedup 로직은 portable, unknown_outcome pause/escalate는 pre-tool-call harness hook 필수 |
| 11-3-7 | Phase-Boundary Consistency Verifier | B | skill | C | SWE-bench-style verifier는 portable, boundary trigger는 harness context-assembly hook 필요 |
| 11-4-8 | Confirmation Channel Security Analyzer | A | skill | C | ASPI analyzer는 portable skill이나 직렬화 OOB 프로토콜 배포는 harness UI hook 필요; depends_on cat02 OOB가 manifest에 미존재 |
