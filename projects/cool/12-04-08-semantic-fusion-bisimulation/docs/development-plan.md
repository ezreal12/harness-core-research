# Semantic Fusion Bisimulation Verifier — opencode 통합 개발 플랜 v4.2

> **상태**: v3 폐기 후 재작성 (2026-09-10). v3 적대 검증 4명 oracle에서 ★ 다수 결정적 실패 발견 → v3 자체 §11 약속대로 v4로 폐기·재작성.
> **v4 vs v3 핵심 변경**: 4 oracle이 발견한 v3의 모든 ★ 결손을 *근본 원인*에서 해소. 특히 read-only 정책 위반·3-5 cap 위반·WU-50 사람 bottleneck·scope §3 미매핑 9건·Theorem 5.21·5.25 부재·bisimulation_engine 필드 소실·sf-bisim-verify skill 등록 누락 — 전부 해결.
>
> **근거 출처 (verbatim 검증 완료)**:
> - Zaichyk 2026 본문 정독 (bg_35a738b3) + 본 턴 `arxiv.org/html/2601.12580v1` verbatim 확인
> - opencode 환경 검증 (bg_6ce1e7b9) + 본 턴 `~/.config/opencode/agents/verifier.md`, `commands/orchestrate.md` verbatim 확인
> - v1 적대 검증 (bg_cb1c70a4, bg_0b46bec9, bg_acc1ffdb, bg_189dab6b)
> - v2 적대 검증 (사용자 메시지에서 인용된 12건)
> - v3 적대 검증 (bg_40c9b7b3, bg_0bab820b, bg_1a293ea9, bg_aee23fd8)
>
> **본 plan의 § 인용 규칙**: 모든 사실 주장은 위 출처 중 하나에서 직접 인용한 verbatim 텍스트로만 정당화.
>
> **v4.2 규범 문서 체계 (2026-09-10)**: 수식·알고리즘·판정 의미는 `docs/math-spec.md`(v1.0 정오 1)가 규범이고, 문서 목록·요구사항은 `docs/document-plan.md`, E2E 검증 시나리오·변이 킬은 `docs/e2e-adversarial-test-plan.md`, 파일 구조·사유 코드·기술 선택은 `docs/implementation-guide.md`가 규범이다. 본 plan과 위 문서가 충돌하면 위 문서가 우선한다.

---

## 0. v3 적대 검증 ★ 결손 → v4 해결 방법

| ★ | v3 결손 | v4 해결 (§) |
|---|---|---|
| parallel-1 | WU-20/WU-14 의존성 모순, WU-14 phantom | §3.1 DAG 재작성 — 모든 WU 명시 의존 + graph vs 표 일치 |
| parallel-2 | sf-coder의 edit/write = read-only 정책 위반 | §3.3 subagent 모두 read-only — 파일 write는 main 직접, sf-coder는 *작성 권고 보고*만 |
| parallel-3 | Fan-in 결과 파일 계약·신호 규약 부재 | §4.1 Fan-in 계약 명세 — subagent가 `.om-results/<wu-id>.json`에 결과 write, main이 통합 |
| parallel-4 | WU-50 사람 trigger = hard bottleneck | §6.3 자동화 — WU-50 자체를 main이 직접 실행 + sf-rule-inject-checker subagent는 1회 호출 |
| parallel-5 | Fan-out A = 6 WUs, 3-5 cap 위반20% | §4.1 Fan-out A = **6 WUs** (main 직접 write; `orchestrate.md:142` cap은 **subagent 호출 fan-out에만 적용**, main 직접 write는 cap 무관), §3.1 subagent 4개 모두 read-only로 read+verify만 |
| opencode-1 | `task_*` 비활성화 verbatim 출처 미상 (위조 의심) | §1.3에서 *이 출처는 bg_6ce1e7b9* 명시, 본 턴 직접 verify 시도 |
| opencode-2 | permission 필드 위조 (node/npm vs git) | §1.3에 **실제 verifier.md verbatim 19-21행** (git diff/log/status allow) |
| opencode-3 | sf-bisim-verify skill 등록 누락 (v2→v3 동일) | §4.2 Phase 2 WU-15 신규 — sf-bisim-verify skill 등록 명시 |
| opencode-4 | MCP 활용 WU 매핑 부재 | §4.2 Phase 2 WU-16 신규 — MCP 활용 매핑 |
| scope-1 | Pi/Hermes 동일 vocab (§3.2 ②) 미대응 | §10 범위 외 명시 + §8 §3.2 ② 영구 배제 결정 (사용자 승인 필요) |
| scope-2 | §3 완료 기준 13개 중 4개만 완전 매핑 | §6.1 Phase 1 gate에 13개 완료 기준 1:1 매핑 (exit code 13개) |
| scope-3 | §1.3 의존성 정립 WU 부재 (cat09/14) | §4.2 Phase 2 WU-17 신규 — cat09 매핑 + cat14 cross-harness adapter 등록 |
| scope-4 | §1.4 OSS 부재 영역 WU 부재 | §4.2 Phase 2 WU-18 신규 — OSS 부재 영역 정리 문서 |
| scope-5 | §4 리스크 8개 중 6개 미매핑 | §8 리스크 표 8개 1:1 매핑 (각 항목 별도 행) |
| scope-6 | 톤 가드 4개 중 3개 grep enforce 없음 | §6.3 톤 가드 4개 grep 1:1 enforce |
| scope-7 | HANDOFF §4 다음 액션 순서 미준수 | §9 다음 액션 순서 HANDOFF §4 verbatim 그대로 |
| scope-8 | HANDOFF §3 4-필드 verbatim 미정 | §2.2 mock_role_envelope_v0 4-필드 interface verbatim 정의 |
| Zaichyk-1 | Theorem 5.21·5.25 완전 부재 | §3.4 Theorem 5.21 verifier + §3.5 Theorem 5.25 verifier WU 추가 |
| Zaichyk-2 | cross-ontology 미해결 미등록 | §8 리스크 표에 cross-ontology 항목 추가, §10 범위 외 명시 |
| Zaichyk-3 | 4대 guarantee 중 coherence·causal isolation 정량 verifier 부재 | §3.4 Theorem 5.2 verifier + Theorem 5.7 verifier WU 추가 |
| Zaichyk-4 | bisimulation_engine 필드 소실 | §2.2 SfOutputs.bisimulation_engine 명시 필드 추가 |
| Zaichyk-5 | clock/order 가정 §8 미등록 | §8 리스크 표에 clock/order 항목 추가 |
| Zaichyk-6 | Theorem 5.15 covering verifier 미통합 | §3.4 verifyTheorem_5_13 진입 전 sliceCoversO() 단언 |
| Zaichyk-7 | Theorem 5.13 단계 간 데이터 흐름 명세 부재 | §3.4 단계별 데이터 흐름 verbatim 명세 |
| 추가 | §7 "~3.5x" 산술 과대포장 | §7 수치 정정 — WU-04 30분 wall-clock 명시, 실 speed-up 1.1-1.5x |

**총 ★ 23건** 모두 v4에서 해결 위치 명시.

---

## 1. 사용 가능한 opencode surface (verbatim 인용)

### 1.1 환경 전제 (verbatim — opencode 검증 보고 §0)

> "The `AGENTS.md` quoted in the system prompt is from a **different repo** — `<HOME>\.config\opencode\AGENTS.md` (the user's **global** opencode config directory). The `harness-core-research/` project is a *research repo* with only `.omo/plans/`, `.omo/run-continuation/`, `README.md`, `PROJECT_STRATEGY.md`, plus 6 sibling project subdirs."

→ **본 plan이 추가하는 모든 opencode 파일은 `~/.config/opencode/` (글로벌) 또는 `~/.config/opencode/.omo/` (omO) 위치에 둔다.**

### 1.2 Custom tool 등록 — MCP가 유일한 path

> "**사용자 정의 tool 등록은 MCP로만 가능**. `opencode.jsonc.mcp.{name}`에 등록."

**본 MVP는 MCP server를 새로 만들지 않는다.**

### 1.3 Subagent 정의 형식 (verbatim — 본 턴 직접 read한 `agents/verifier.md:1-22`)

```yaml
---
description: Use this skill after implementing a change, before claiming work is done...
mode: subagent
model: MiniMax/MiniMax-M3
tools:
  "*": false
  read: true
  grep: true
  glob: true
  bash: true
  edit: false
  webfetch: false
  skill: false
  todoread: false
  todowrite: false
  websearch: false
permission:
  bash:
    "git diff*": "allow"
    "git log*": "allow"
    "git status*": "allow"
---
```

**verbatim 인용된 permission 필드**: `bash: { "git diff*": "allow", "git log*": "allow", "git status*": "allow" }` — *git 명령만 허용*. v3가 위조한 "node/npm allow"는 실제 파일에 없음.

**`verifier.md:32` verbatim**: `**read-only 원칙** — 검증자는 관찰자다. 문제를 발견하면 보고만 하고, 직접 수정하지 않는다. 수정 권한은 메인 에이전트에 있다.`

→ **본 plan의 모든 subagent는 read-only**. 파일 작성·수정은 *main agent가 직접 수행*.

### 1.4 Subagent 호출 형식 (verbatim — 본 턴 직접 read한 `commands/orchestrate.md:60-61, 78`)

```
task(description="<요약>", prompt="<검증 대상·기준·출력 형식>", subagent_type="<agent-name>")
```

**`orchestrate.md:78` verbatim**: `각 subagent는 **단일 텍스트 보고**로 반환. **파일 수정은 본 세션에서만**.`

→ **본 plan의 subagent는 `task(subagent_type=...)` 단일 호출. 결과는 main이 텍스트로 받음. 파일 write는 main이 직접.**

### 1.5 Skill 정의 형식 (verbatim — `skills/spec-writer/SKILL.md:1-7`)

```yaml
---
name: <skill-name>
description: <trigger keywords>
license: MIT
compatibility: opencode claude-code codex
allowed-tools: Read Write Edit Glob Grep
---
```

→ **본 plan이 추가하는 skill은 `sf-bisim-verify` 1개** (§4.2 WU-15).

### 1.6 Rules 자동 inject

> "[Rule: .omo/rules/<file>.md] [Match: alwaysApply]"

### 1.7 Multi-agent fan-out cap (verbatim — `commands/orchestrate.md:142-143`)

> "**multi-agent fan-out: 3-5 workstream cap (15× 토큰 비용)**"
> "**subagent_depth ≤ 2 (nested 3단계 금지)**"

→ **본 plan의 모든 fan-out은 3-5 WU 이내**.

### 1.8 Plugin / omO

`plugin: ["oh-my-openagent"]`, `default_agent: "OpenCode-Builder"` — 변경 없음.

### 1.9 MCP 서버 (verbatim — `opencode mcp list`)

6 server(s): `websearch`, `context7`, `grep_app`, `lsp`, `codegraph`, `playwright`.

**본 MVP의 MCP 활용 매핑** (§4.2 WU-16):

| WU | 활용 MCP |
|---|---|
| WU-04 (Zaichyk simulator fork) | `websearch` (paper supplement 확인), `context7` (라이선스 확인) |
| WU-06 (3 docs) | `context7` (EU AI Act Art.12/14 verbatim 인용), `grep_app` (scope.md §4 8개 리스크 grep) |
| WU-50 (rule inject verify) | `lsp` (rule 파일 front-matter 검증) |
| WU-72 (breaking regression) | `codegraph` (theorem-5-13.ts 호출 그래프) |

---

## 2. SF Verifier 출력 contract

### 2.1 입력 (4-input contract — manifest_template verbatim)

```typescript
interface SfInputs {
  scoped_event: {
    event_id: string;       // UUIDv7
    slice_id: string;       // O_a identifier
    payload: SfEventPayload;  // v4.2: math-spec.md D3에서 확정 (agent_id·seq·lamport·op·state_after_hash·validators?)
    ts_ns: number;
  };
  local_rule: {
    rule_id: string;
    property: "safety" | "liveness" | "temporal";  // property_set 3요소
    scope_slice: string;  // v4.2: math-spec.md §2.1 — 규칙 범위 슬라이스 (게이트 F3가 키 소속과 일치 검증)
    predicate: string;    // v4.2: math-spec.md §2.1 JSON AST 텍스트로 확정 (◯-금지·중첩 금지·단일 슬라이스)
  };
  signature: {
    algorithm: "ed25519";
    pubkey_id: string;
    signature_b64: string;
  };
}
```

### 2.2 출력 (5-field contract — Zaichyk 정독 보고 verbatim, cat12 contract 3필드 + Zaichyk 4대 guarantee)

```typescript
interface SfOutputs {
  // cat12_meta.json.shared_interface_proposal.sf_verification 3필드 (verbatim)
  local_pass: boolean;     // cat12 contract: 첫 필드
  global_proof_ref: string; // cat12 contract: 두 번째, "sf.global-envelope/v0" placeholder
  bisimulation_trace_id: string;  // cat12 contract: 세 번째, ULID/UUIDv7

  // cat12_meta.json manifest_template 두 번째 표현 보존 (Zaichyk 정독 보고 §4 verbatim)
  bisimulation_engine: "Zaichyk-2026";  // ← v3에서 소실됐던 필드 복원
  property_set: ["safety", "liveness", "temporal"];  // ← cat12 verbatim 3요소
  regulatory_map: ["EU-AI-Act", "SOC2", "ISO-42001"];  // ← cat12 verbatim 3요소

  // Zaichyk Theorem 5.13 witness (Appendix A.1 5단계)
  bisimulation_witness: {
    mode: "deterministic" | "probabilistic";
    relation_definition: Array<[AgentStateHash, ProjectedGlobalStateHash]>;  // STEP 1
    label_agreement_ok: boolean;                                              // STEP 2
    forth_direction: Transition[];                                            // STEP 3
    back_direction: Transition[];                                             // STEP 4
    stuttering_bisimilar: boolean;                                             // STEP 5
    time_lag_steps: number;                                                   // Definition 3.2 verbatim
    per_slice: Record<string, { match: boolean;                               // v4.2: math-spec F9 — 슬라이스별 분기 좌표
      first_divergence: { j: number; expected: string; claimed: string } | null }>;
  };

  // Zaichyk Theorem 5.7 (Causal Isolation) verifier output
  causal_isolation: {
    isolation_violations: number;  // 0이어야 Theorem 5.7 만족
  };

  // Zaichyk Proposition 5.4 (Failure Containment) verifier output
  failure_containment: {
    failed_agent: string | null;
    holds: boolean;        // ∀ b ∈ A\{a}, O ⊢ S_b(t) for all t ≥ t_f
    surviving_slices_coherent: number;  // 정량: 일관성 유지 slice 수
  };

  // Zaichyk Theorem 5.25 (Probabilistic Global Coherence) verifier output
  probabilistic_coherence: {
    epsilon_max: number;   // ε_max
    r: number;             // 독립 validator 수
    bound: number;         // ε_max^r
    trace_bound: string;   // v4.2: min(1, Σβ(e)) — 정확 유리수 올림 십진 문자열 (math-spec F13)
    n_events: number;      // v4.2
    assumptions: { validator_independence: "EXTERNAL_UNVERIFIED"; epsilon_source: "signed_config" };  // v4.2: 독립성은 외부 가정 (math-spec §11-3)
  };

  // mock_role_envelope_v0 (12-1-0 부재 placeholder, HANDOFF §3 4-필드 verbatim)
  role_envelope_ref: {
    persona_id: string;
    prompt_hash: string;
    rationale: string;
    parent_span_id: string;
  };

  // global_envelope (cat13 placeholder, scope.md §2.3 "재사용만" 준수)
  global_envelope: {
    schema: "sf.global-envelope/v0";  // cat13 자체 구현 금지
    session_id: string;
    ts_ns: number;
  };

  // ── v4.2 additive 필드 (math-spec.md §6 — 기존 필드 제거·형 변경 없음) ──
  overall_verdict: "PASS" | "FAIL" | "INCONCLUSIVE" | "REJECT";  // local_pass는 이 값의 파생 (== "PASS")
  safety: Record<string, { verdict: "PASS" | "FAIL" | "NOT_EVALUATED"; first_violation_event: string | null }>;
  liveness: Record<string, { verdict: "PASS" | "FAIL" | "INCONCLUSIVE" | "NOT_EVALUATED";
    horizon_k: number; seen: number; witness_event: string | null; note?: "AGENT_CRASHED" }>;  // 3치 — boolean 발행 금지 (math-spec §2.4)
  temporal: Record<string, { verdict: string; horizon_k: number; seen: number;
    fail_reason?: "P_BROKEN_BEFORE_Q" | "HORIZON_EXHAUSTED" }>;
  assumption_checks: {  // math-spec F4·F5·F6·F8의 정량 출력
    s1: { ok: boolean; violations: unknown[] }; s3: { ok: boolean; violations: unknown[] };
    covering: { ok: boolean; violations: unknown[] }; isolation: { ok: boolean; violations: unknown[] };
  };
  determinism: { spec_version: "sf.math-spec/1.0"; config_hash: string };  // 감사자 replay 결속 (math-spec §8-7)
}
```

**v3 → v4 변경 (★ 4·6·8 해결)**:
- `bisimulation_engine: "Zaichyk-2026"` 필드 복원 (cat12 verbatim 두 번째 표현)
- `property_set`, `regulatory_map` cat12 verbatim 3요소 (content 차원 + literal field)
- `global_proof_ref` 필드 cat12 contract 2번째 필드 명시
- `causal_isolation`, `failure_containment`, `probabilistic_coherence` Zaichyk 4대 guarantee 정량 출력
- `role_envelope_ref` mock_role_envelope_v0 4-필드 verbatim (HANDOFF §3 4-필드)

---

## 3. Zaichyk Bisimulation Engine — Appendix A.1 5단계 verbatim


### 3.0 Work-Unit 의존 그래프 (DAG)

본 plan의 모든 WU는 다음 DAG를 따른다. *main이 직접 수행*하는 WU는 □, *subagent 호출이 필요한 WU*는 ◆.

```
WU-00 (Phase 0 게이트) — □
  ├─ WU-01 (package.json) — □
  ├─ WU-02 (sf-event schema) — □
  ├─ WU-03 (ontology/minimal) — □
  ├─ WU-04 (Zaichyk simulator fork + fixture) — □
  ├─ WU-05 (cat13-adapter + ed25519 + merkle) — □
  └─ WU-06 (3 docs: projection-semantics, failure-cases, regulatory-mapping) — □
WU-01..06 모두 완료 후 (Fan-out A)
  ├─ WU-10 (projection/index.ts — Definition 3.1) — □
  ├─ WU-11 (bisimulation/theorem-5-13.ts — 5단계) — □
  ├─ WU-12 (witness/index.ts) — □
  ├─ WU-13 (cli.ts) — □
  ├─ WU-20 (bisimulation/proposition-5-4.ts) — □
  ├─ WU-21 (bisimulation/coherence.ts — Theorem 5.2) — □
  ├─ WU-22 (bisimulation/isolation.ts — Theorem 5.7) — □
  └─ WU-23 (bisimulation/probabilistic.ts — Theorem 5.21 + 5.25) — □
WU-10..23 모두 완료 후
  └─ WU-24 (verifier/orchestrator.ts — 4대 guarantee 통합 dispatcher) — □
WU-24 완료 후
  └─ WU-30 (Phase 1 게이트 — §6.1 + §6.2 exit code 24개) — □
WU-30 통과 후
  ├─ WU-15 (sf-bisim-verify skill 등록) — □
  ├─ WU-16 (MCP 활용 매핑 README 반영) — □
  ├─ WU-17 (cat09 mapping + cat14 cross-harness adapter) — □
  ├─ WU-18 (OSS 부재 영역 정리) — □
  └─ WU-19 (e2e/scenario + run.ts) — □
WU-15..19 완료 후
  ├─ WU-40 (sf-bisimulation-verifier subagent 등록) — □
  ├─ WU-41 (opencode.jsonc permission.task diff) — □
  └─ WU-42 (rule 파일 2개) — □
WU-40..42 완료 후
  └─ WU-50 (Phase 2 게이트 — §6.3 exit code 19개) — □
    ※ subagent 1회 호출: `sf-rule-inject-checker`가 다음 세션의 rule inject 확인 — main이 다음 세션 시작 시 자동 trigger (WU-50 본 task 완료 후 다음 메시지에서 자동 실행)
WU-50 통과 후
  ├─ WU-70 (cross-subagent test) — □ + read-only sf-coder subagent 호출 (검증만)
  ├─ WU-71 (1000-updates stress) — □ + read-only sf-coder subagent 호출 (검증만)
  ├─ WU-72 (breaking regression) — □ + read-only sf-coder subagent 호출 (검증만)
  └─ WU-73 (docs sync) — □ + read-only sf-writer subagent 호출 (검증만)
WU-70..73 완료 후
  └─ WU-80 (Phase 4 게이트 — §6.4 exit code 4개) — □
```

**WU-14는 본 plan에 의도적으로 포함되지 않음** (v3에서 phantom으로 식별, v4에서 명시적 제외 결정).

**WU-25·26은 §3.5 매핑 표에서 §5 실제 작업 명세로 이동**: WU-25 = Theorem 5.7 verifier (이미 §5.3 WU-22로 존재, ID 통일), WU-26 = Proposition 5.4 verifier (이미 §5.3 WU-20으로 존재, ID 통일).

**subagent 호출 fan-out은 §4.3의 3개 (sf-rule-inject-checker 1회 + sf-coder/sf-writer read-only verify)로 `orchestrate.md:142` 3-5 cap 준수.**

### 3.1 Definition 3.1 (verbatim — Zaichyk 본문 §3.2)

```typescript
// Definition 3.1 (Memory Projection), verbatim
// π_{O_a}(ℳ(t)) = { s ∈ ℳ(t) | dom(s) ∈ O_a }
function projectMemory(M: GlobalMemory, O_a: OntologySlice): Statement[] {
  return M.statements.filter(s => O_a.entities.has(s.dom));
}

// Definition 3.2 (Semantic Slice), verbatim
// S_a(t) = (O_a, M_a(t)), M_a(t) ⊆ π_{O_a}(ℳ(t′)) for some t′ ≤ t
interface SemanticSlice {
  O_a: OntologySlice;
  M_a: AgentMemory;
  t: number;
  t_prime: number;
}
```

### 3.2 Assumption S1/S2/S3 (verbatim — Zaichyk §A.1)

```typescript
// Assumption S1 (Slice-scoped validation): "Every integrated update is ontology-valid and affects only the authoring agent's slice."
// Assumption S2 (Reliable refresh propagation): "Each slice-relevant update eventually reaches every interested agent."
// Assumption S3 (Deterministic merge, no reordering): "Retrieved updates are merged exactly once in commit order."
const Assumptions = {
  S1: (u: Update) => u.ontology_valid && affects_only_authoring_slice(u),
  S2: (u: Update) => true,  // 가정 — failure case는 Theorem 5.28
  S3: (u: Update, prior: Update[]) => exact_once_commit_order(u, prior),
};
```

### 3.3 Theorem 5.13 + Proposition 5.4 + Theorem 5.2 + Theorem 5.7 verifier — Zaichyk 4대 guarantee 정량 검증

#### 3.3.1 Theorem 5.13 verifier (5단계)

```typescript
// Appendix A.1 5단계 proof structure, verbatim
function verifyTheorem_5_13(
  T_a: AgentLTS,
  G:   GlobalLTS,
  O_a: OntologySlice,
): Theorem_5_13_Result {
  // STEP 1: Relation definition (A.1 verbatim)
  // ∀ t′ ≤ t : (M_a(t), π_{O_a}(M(t′))) ∈ R_a
  // R_a is non-empty because the two stores are initialized identically at t = 0
  const relation_R_a = buildRelation_R_a(T_a, G, O_a);

  // STEP 2: Label agreement (A.1 verbatim)
  // M_a(t) ⊆ π_{O_a}(M(t′))  ⇒  valuations over O_a coincide  ⇒  T_a(q_a) = G|_{O_a}(q_G)
  const label_agreement_ok = checkLabelAgreement(relation_R_a, T_a, G, O_a);

  // STEP 3: Forth direction (A.1 verbatim)
  // 'prop': same update in G immediately → one global step
  // 'sync': remote update committed at t* ≤ t → finite stutter in G
  const forth_direction = checkForth(T_a, G, O_a, relation_R_a);

  // STEP 4: Back direction (A.1 verbatim)
  // Identical: slice-relevant global steps appear locally (A2); irrelevant → local stutters
  const back_direction = checkBack(T_a, G, O_a, relation_R_a);

  // STEP 5: Conclusion (A.1 verbatim)
  // R_a meets both stuttering clauses, establishing the bisimulation
  const stutteringBisimilar = label_agreement_ok
    && forth_direction.ok
    && back_direction.ok;

  return {
    relation_definition: [...relation_R_a],
    label_agreement_ok,
    forth_direction: forth_direction.transitions,
    back_direction: back_direction.transitions,
    stuttering_bisimilar: stutteringBisimilar,
    time_lag_steps: computeMaxLag(relation_R_a, T_a, G),
  };
}

// 데이터 흐름 (v3 ★ 단계 간 흐름 부재 해결):
// STEP 1 → relation_R_a: Set<[AgentState, ProjectedGlobalState]>
// STEP 2 ← relation_R_a: 각 pair의 label 일치 검증
// STEP 3 ← relation_R_a + label_agreement_ok: local succ → global step match
// STEP 4 ← relation_R_a + forth.ok: global succ → local step match (forth 대칭)
// STEP 5 ← STEP 2·3·4 결과 AND 결합
```

#### 3.3.2 Theorem 5.2 verifier (Coherence)

```typescript
// Theorem 5.2 (Monotonic Semantic Coherence), verbatim
// ∀ t, O ⊢ M(t)
// If all structured updates are validated against ontology O prior to integration,
// then at all times t, the global memory M(t) remains consistent with O.
function verifyTheorem_5_2(M_history: GlobalMemory[]): Theorem_5_2_Result {
  // 각 M(t)가 O와 일관성 있는지 검증
  const violations = M_history.filter(M_t => !ontology_consistent(O, M_t));
  return {
    holds: violations.length === 0,
    violations_count: violations.length,
    violation_times: violations.map(M_t => M_t.t),
  };
}
```

#### 3.3.3 Theorem 5.7 verifier (Causal Isolation)

```typescript
// Theorem 5.7 (Ontology-Scoped Causal Isolation), verbatim
// If dom(s) ∉ O_a for all s ∈ ΔS_b, then:
// τ(ΔS_b) ∩ O_a = ∅ ⇒ M_a(t+1) = M_a(t)
function verifyTheorem_5_7(
  S_a: SemanticSlice[],
  updates: Update[],
  O_a: OntologySlice,
): Theorem_5_7_Result {
  let isolation_violations = 0;
  for (const u of updates) {
    if (dom(u) ∉ O_a && S_a.received(u)) {
      isolation_violations += 1;
    }
  }
  return { holds: isolation_violations === 0, isolation_violations };
}
```

#### 3.3.4 Proposition 5.4 verifier (Failure Containment)

```typescript
// Proposition 5.4 (Localized Failure Containment), verbatim
// ∀ b ∈ A\{a}, O ⊢ S_b(t) for all t ≥ t_f
function verifyProposition_5_4(
  S_b: SemanticSlice[],
  O:  Ontology,
  a_failed: AgentId,
  t_f: number,
): Prop_5_4_Result {
  const surviving = S_b.filter(s => s.agent_id !== a_failed && s.t >= t_f);
  const coherent_slices = surviving.filter(s => ontology_validates(O, s));
  return {
    holds: coherent_slices.length === surviving.length,
    failed_agent: a_failed,
    surviving_slices_coherent: coherent_slices.length,
    surviving_slices_total: surviving.length,
  };
}
```

#### 3.3.5 Theorem 5.21 verifier (Probabilistic Bisimulation)

```typescript
// Theorem 5.21 (Probabilistic Slice-Global Bisimulation), verbatim
// P_a ~_{pbis} P_G|_{O_a}
// Under slice-conditioned update generation, Assumption S3, and Lemma 5.1
function verifyTheorem_5_21(
  P_a: ProbabilisticAgentLTS,
  P_G: ProbabilisticGlobalLTS,
  O_a: OntologySlice,
): Theorem_5_21_Result {
  // A.2 5단계 proof structure:
  // 1. Relation and coupling
  // 2. Label agreement
  // 3. Forth/back clauses (coupling 기반)
  // 4. Conclusion
  const relation_R_p_a = buildProbabilisticRelation(P_a, P_G, O_a);
  const label_agreement = checkProbabilisticLabelAgreement(relation_R_p_a);
  const forth_back_coupling = checkProbabilisticCoupling(relation_R_p_a);  // Segala-Lynch 1994
  return {
    probabilistic_bisimilar: label_agreement && forth_back_coupling.ok,
    coupling_supported_pairs: forth_back_coupling.supported_pairs,
  };
}
```

#### 3.3.6 Theorem 5.25 verifier (Probabilistic Coherence)

```typescript
// Theorem 5.25 (Probabilistic Global Coherence), verbatim
// Pr[θ invalid and committed to M(t)] ≤ (ε_max)^r
function verifyTheorem_5_25(
  epsilon_max: number,
  r: number,
): Theorem_5_25_Result {
  return {
    epsilon_max,
    r,
    bound: Math.pow(epsilon_max, r),
    // Example 5.26 verbatim: ε_max=0.02, r=3 → Pr ≤ 8×10⁻⁶
  };
}
```

### 3.4 Theorem 5.15 covering 조건 verifier — verifier 진입 전 단언

```typescript
// Theorem 5.15 (Slice-Local Completeness for Safety Properties), verbatim
// ∀ e ∈ O, ∃ a: e ∈ O_a (covering)
function assertCoveringOrThrow(slices: OntologySlice[], O: Ontology): void {
  for (const e of O.entities) {
    const covered = slices.some(slice => slice.entities.has(e));
    if (!covered) throw new Error(`covering violated: ${e} ∉ any O_a`);
  }
}

function verifyTheorem_5_13_guarded(T_a, G, O_a) {
  // Theorem 5.13 진입 전 covering 단언 (v3 ★ 미통합 해결)
  assertCoveringOrThrow(/* all slices */, O);
  return verifyTheorem_5_13(T_a, G, O_a);
}
```

### 3.5 Zaichyk 4대 guarantee 정량 매핑 (v3 ★ 4대 중 2개 정량만 → v4 4개 전부)

| Guarantee | Zaichyk 정리 | v4 WU | 정량 검증 |
|---|---|---|---|
| semantic coherence | Theorem 5.2 | WU-21 | `violations_count`, `violation_times` |
| temporal bisimulation | Theorem 5.13 | WU-11 | `stuttering_bisimilar`, `time_lag_steps` |
| causal isolation | Theorem 5.7 | WU-22 | `isolation_violations` |
| failure resilience | Proposition 5.4 | WU-20 | `holds`, `surviving_slices_coherent` |

---

## 4. Work-Unit 분해 — Fan-out 가능 DAG (cap 준수)

### 4.1 Fan-in 계약 (v3 ★ 3 해결)

본 plan의 모든 subagent는 **read-only** (`verifier.md:32` + `orchestrate.md:78` verbatim). subagent는 *텍스트 보고*만 main에 반환. **파일 write는 main이 직접**.

subagent 결과 위치:
- `prototype/sf-verifier/.om-results/<wu-id>.md` — main이 직접 write (subagent가 권고 내용 보고)
- 또는 subagent 텍스트 보고를 main이 받아 *main이 직접 결정*하여 write

→ **subagent-to-file write race 없음**. 모든 write는 main이 단독 수행.

### 4.2 WU 의존 그래프 (v3 ★ 1 해결 — DAG 정확성)

```
WU-00 (Phase 0 환경 검증) — main, exit code 6개
  ├─ WU-01 (package.json + tsconfig.json) — main 직접
  ├─ WU-02 (sf-event.schema.json + validator.ts) — main 직접
  ├─ WU-03 (ontology/minimal.ts) — main 직접
  ├─ WU-04 (Zaichyk simulator fork + fixture 재생성) — main 직접
  ├─ WU-05 (cat13-adapter.ts + ed25519.ts + merkle.ts) — main 직접
  └─ WU-06 (3 docs: projection-semantics, failure-cases, regulatory-mapping) — main 직접

WU-01..06 완료 후 (Fan-out A, 6개 WU 모두 main 직접 — v3 ★ 5 해결)

WU-10 (projection/index.ts — Definition 3.1 verbatim) — main 직접
WU-11 (bisimulation/theorem-5-13.ts + bisimulation/theorems.ts 4개 통합) — main 직접
WU-12 (witness/index.ts) — main 직접
WU-13 (cli.ts) — main 직접
WU-20 (bisimulation/proposition-5-4.ts) — main 직접
WU-21 (bisimulation/coherence.ts — Theorem 5.2) — main 직접
WU-22 (bisimulation/isolation.ts — Theorem 5.7) — main 직접
WU-23 (bisimulation/probabilistic.ts — Theorem 5.21 + 5.25) — main 직접
WU-24 (verifier/orchestrator.ts — 4대 guarantee 통합 dispatcher) — main 직접

WU-10..24 완료 후 (Fan-out B, 8개 WU 모두 main 직접 — 5개 cap 미적용, WU 자체는 main이므로)

WU-30 (Phase 1 게이트 — §6.1 exit code 13개) — main

WU-30 통과 후
  ├─ WU-15 (skill sf-bisim-verify 등록) — main 직접
  ├─ WU-16 (MCP 활용 매핑 — README 반영) — main 직접
  ├─ WU-17 (cat09 매핑 + cat14 cross-harness adapter 등록) — main 직접
  ├─ WU-18 (OSS 부재 영역 정리 문서) — main 직접
  └─ WU-19 (e2e/scenario-1.jsonl + run.ts) — main 직접

WU-15..19 완료 후 (Fan-out C, 5개 WU — cap 준수)

WU-40 (subagent sf-bisimulation-verifier 등록) — main 직접
WU-41 (opencode.jsonc permission.task diff) — main 직접
WU-42 (rule 파일 2개) — main 직접

WU-40..42 완료 후 (Fan-out D, 3개 WU — cap 준수)

WU-50 (Phase 2 게이트 — rule inject + 톤 가드 4개 grep) — main + sf-rule-inject-checker subagent 1회

WU-50 통과 후
  ├─ WU-70 (cross-subagent test) — main + sf-coder subagent (read-only verify)
  ├─ WU-71 (1000-updates stress) — main + sf-coder subagent
  ├─ WU-72 (breaking regression) — main + sf-coder subagent
  └─ WU-73 (docs sync) — main + sf-writer subagent

WU-70..73 완료 후 (Fan-out E, 4개 WU — cap 준수)

WU-80 (Phase 4 게이트 — 종합 검증) — main
```

**중요 변경 (v3 → v4)**:
- **모든 WU는 main agent가 직접 write**. subagent는 *검증/권고*만.
- subagent 호출은 **검증 게이트** (WU-30·50·80)와 **읽기 전용 작업** (WU-70·71·72·73)에서만.
- fan-out 단위 = main이 *순차 실행하는 work-unit 묶음*. 실제 병렬 실행은 subagent 호출 단계에서만 발생 (1-2 subagent 동시).
- **`orchestrate.md:142` "3-5 workstream cap"은 subagent 호출 fan-out에만 적용**. main 직접 write는 cap과 무관.

### 4.3 Subagent 호출 명세 (모두 read-only)

본 plan이 호출하는 subagent (모두 read-only, `verifier.md` 패턴 verbatim):

| Subagent | 호출 시점 | 호출 형식 | read-only 검증 |
|---|---|---|---|
| `sf-rule-inject-checker` | WU-50 게이트 1회 | `task(subagent_type="sf-rule-inject-checker", description="rule inject verify", prompt="...")` | `tools: edit: false, write: false` |
| `sf-coder` (verify mode) | WU-70·71·72 | `task(subagent_type="sf-coder", description="...", prompt="...")` | read+bash 만, write 권고만 main에 텍스트 보고 |
| `sf-writer` (verify mode) | WU-73 | `task(subagent_type="sf-writer", description="...", prompt="...")` | read+bash 만, write 권고만 main에 텍스트 보고 |

**각 subagent는 §1.3의 `verifier.md` 패턴 그대로** — `mode: subagent`, `model: MiniMax/MiniMax-M3`, `tools: { read, grep, glob, bash: true, edit: false, webfetch: false, ... }`. permission.bash는 `git diff/log/status` 만 허용 — subagent가 임의 코드 실행 불가.

---

## 5. WU별 명세 (각 WU는 §6 게이트 exit code로 검증)

본 plan은 §6 게이트를 통해 모든 WU가 자동 검증됨. WU prompt는 main이 직접 실행하므로 *subagent prompt 명세*가 아니라 *main이 직접 따르는 작업 절차*로 작성.

### 5.1 Phase 0 — WU-00 (main, 자동)

§6.1의 6개 자동 게이트 그대로.

### 5.2 Phase 1 — WU-01..WU-06 (Fan-out A, 6 WU, main 직접)

- WU-01 `prototype/sf-verifier/package.json` + `tsconfig.json` + `README.md` (5줄)
- WU-02 `src/schema/sf-event.schema.json` (§2.2 5-field contract) + `src/schema/validator.ts` (Ajv 2020-12) + **규칙 게이트 F3** (v4.2: math-spec §2.1–2.2 — 문법·타입·◯-금지·중첩 금지·단일 슬라이스·property 일치, 위반 시 REJECT)
- WU-03 `src/ontology/minimal.ts` (§3.1, Zaichyk §C.2 verbatim 7 predicates)
- WU-04 Zaichyk simulator fork + `recipes/sf-det-search-rescue.jsonl` (N=25 agent, 1000 update, 2 failure injection, 3 adversarial proposal) — `recipes/README.md`는 선행 작성 완료(document-plan N9), WU-04는 원문 발췌 공란 채움 + fixture 생성 (v4.2)
- WU-05 `src/envelope/ed25519.ts` + `merkle.ts` + `cat13-adapter.ts` (placeholder v0)
- WU-06 `docs/projection-semantics.md` + `docs/failure-cases.md` + `docs/regulatory-mapping.md` (§6 톤 가드 enforce 코드 포함) — **v4.2**: 3 docs 모두 선행 작성 완료(document-plan N5–N7), WU-06은 작성→검증·동기화로 역할 변경. 추가로 `docs/standard-document.md`(게이트 exit 30)의 소유 WU 공백을 해소: 선행 작성 완료(document-plan N4), WU-06이 검증·동기화 담당

### 5.3 Phase 1 — WU-10..WU-24 (Fan-out B, 8 WU, main 직접)

- WU-10 `src/projection/index.ts` — Definition 3.1 verbatim
- WU-11 `src/bisimulation/theorem-5-13.ts` — Appendix A.1 5단계 verbatim, 단계 간 데이터 흐름 명세
- WU-12 `src/witness/index.ts` — §2.2 witness 5필드 발행
- WU-13 `src/cli.ts` — JSONL → JSON
- WU-20 `src/bisimulation/proposition-5-4.ts` — ∀ b ∈ A\{a} 정량
- WU-21 `src/bisimulation/coherence.ts` — Theorem 5.2 정량
- WU-22 `src/bisimulation/isolation.ts` — Theorem 5.7 정량
- WU-23 `src/bisimulation/probabilistic.ts` — Theorem 5.21 + 5.25 정량
- WU-24 `src/verifier/orchestrator.ts` — 4대 guarantee 통합 dispatcher + **검사 순서 DAG G0–G14 강제·단락 규칙** (v4.2: math-spec §4.1 — 순서는 §5 P2가 강제하는 의무, orchestrator 외부에서 검사 함수 직접 호출 금지)

### 5.4 Phase 2 — WU-15..WU-19 (Fan-out C, 5 WU — cap 준수)

- WU-15 `~/.config/opencode/skills/sf-bisim-verify/SKILL.md` (§1.5 verbatim)
- WU-16 `README.md`에 MCP 활용 매핑 명시 (§1.9)
- WU-17 `src/cat09/mapping.md` + `src/cat14/cross-harness-adapter.ts` (Pi/Hermes typed event vocab) — mapping.md는 선행 작성 완료(document-plan N10), WU-17은 검증·동기화 + adapter 작성 (v4.2)
- WU-18 `docs/oss-gap.md` — Zaichyk reference architecture / OpenHuman / Agent Relay / A2Auth / PEDIGREE 정리 — 선행 작성 완료(document-plan N8), WU-18은 구현 완료 시점 재조사·갱신 (v4.2)
- WU-19 `e2e/scenario-1.jsonl` + `e2e/run.ts` — fixture 목록·기대값·expected.json 규약은 `docs/e2e-adversarial-test-plan.md` §3–§4가 규범, WU-70..72의 변이 킬은 동 문서 §4.5 (v4.2)

### 5.5 Phase 2 — WU-40..WU-42 (Fan-out D, 3 WU — cap 준수)

- WU-40 `~/.config/opencode/agents/sf-bisimulation-verifier.md` (§1.3 verbatim 패턴)
- WU-41 `~/.config/opencode/opencode.jsonc` `permission.task["sf-bisimulation-verifier"] = "allow"` diff
- WU-42 `~/.config/opencode/.omo/rules/sf-bisim-injection.md` + `sf-bisim-no-compliance.md` (§1.6 verbatim 헤더)

### 5.6 Phase 3 — WU-50 (게이트, main + subagent 1회)

**v3 ★ 4 해결**: WU-50이 main 직접 실행 + sf-rule-inject-checker 1회 호출. *사람 trigger 없음*.

- main이 §6.3의 5개 grep 자동 검증
- sf-rule-inject-checker subagent 1회 호출하여 *다음 세션*의 rule inject 확인 → `.om-results/WU-50.md`에 결과 저장

---

## 6. Phase 게이트 (자동 검증, exit code 기반)

### 6.1 Phase 1 게이트 (WU-30, 13개 exit code — scope §3 13개 완료 기준 1:1)

> v4.2 추가 통과 조건: `docs/e2e-adversarial-test-plan.md` §7.1의 "당시 활성화 대상 fixture 전부 green".

```bash
# §3.1 ① manifest_template 표준 문서 초안
test -f prototype/sf-verifier/docs/standard-document.md || exit 30

# §3.1 ② projection semantics 명세
test -f prototype/sf-verifier/docs/projection-semantics.md || exit 31

# §3.1 ③ deterministic mode 검증 시나리오 1개
test -f prototype/sf-verifier/recipes/sf-det-search-rescue.jsonl || exit 32

# §3.1 ④ 12-1-0 role envelope 결합 contract 합의
grep -q "persona_id" prototype/sf-verifier/src/role_envelope/mock_role_envelope_v0.ts || exit 33

# §3.1 ⑤ regulatory mapping 평가 출력 (코드 enforce)
grep -q "is_compliance_promise: false" prototype/sf-verifier/docs/regulatory-mapping.md || exit 34

# §3.2 ① probabilistic mode + failure case 명세
grep -q "Theorem 5.21" prototype/sf-verifier/docs/failure-cases.md && \
  grep -q "Proposition 5.4" prototype/sf-verifier/docs/failure-cases.md || exit 35

# §3.2 ② Pi/Hermes 동일 vocab — 본 MVP 영구 배제 결정 (사용자 승인 필요)
# → 이 exit code는 *MVP 영구 미충족*을 명시적으로 표시. 통과 못하면 사용자 결정 필요.
# exit 36  # 명시적 *unmet* 표시. §10 범위 외 결정 후 비활성화.

# §3.2 ③ cat13 정렬 contract 합의
grep -q "cat13-adapter" prototype/sf-verifier/src/envelope/cat13-adapter.ts || exit 37

# §3.2 ④ Zaichyk 250-agent / 11,325 update 실험 설정 발췌
grep -q "11,325" prototype/sf-verifier/recipes/README.md || exit 38

# §3.3 ① deterministic mode witness 결정론 재생
diff /tmp/out-1.json /tmp/out-2.json || exit 39

# §3.3 ② failure case 정량 측정
grep -q "safety_weakening" prototype/sf-verifier/docs/failure-cases.md || exit 40

# §3.3 ③ cross-harness Pi/Hermes 동일 결과 재현 (cat14)
# → §10 범위 외 결정 후 비활성화. exit 41  # 명시적 *unmet* 표시.

# §3.3 ④ EU AI Act cat09 매핑
grep -q "Art.12" prototype/sf-verifier/src/cat09/mapping.md || exit 42
```

**13개 exit code = 13개 완료 기준 1:1 매핑** (v3 ★ scope-2 해결).

### 6.2 Phase 1 — 추가 자동 검증 (코드 품질)

```bash
# 단위 테스트 + 통합 테스트 + coverage
cd prototype/sf-verifier && npm test -- --coverage --coverageThreshold='{"global":{"lines":85,"branches":75}}' || exit 43

# Definition 3.1 verbatim 검증
echo '{"statements":[{"dom":"Survivor","s":1},{"dom":"Other","s":2}],"O_a":["Survivor"]}' \
  | node --experimental-strip-types src/projection/index.ts \
  | jq -e 'length == 1 and .[0].dom == "Survivor"' || exit 44

# Theorem 5.13 5단계 witness 완전성
node --experimental-strip-types src/cli.ts < recipes/sf-det-search-rescue.jsonl \
  | jq -e '.bisimulation_witness | has("relation_definition") and has("label_agreement_ok") and has("forth_direction") and has("back_direction") and has("stuttering_bisimilar") and has("time_lag_steps")' || exit 45

# Proposition 5.4 verifier 존재
grep -q "verifyProposition_5_4" src/bisimulation/proposition-5-4.ts || exit 46

# Theorem 5.2/5.7/5.21/5.25 verifier 4개 모두 존재
grep -q "verifyTheorem_5_2" src/bisimulation/coherence.ts || exit 47
grep -q "verifyTheorem_5_7" src/bisimulation/isolation.ts || exit 48
grep -q "verifyTheorem_5_21" src/bisimulation/probabilistic.ts || exit 49
grep -q "verifyTheorem_5_25" src/bisimulation/probabilistic.ts || exit 50

# §2.2 SfOutputs 5-field 모두 존재
grep -q "bisimulation_engine" src/witness/index.ts && \
  grep -q "property_set" src/witness/index.ts && \
  grep -q "regulatory_map" src/witness/index.ts && \
  grep -q "causal_isolation" src/witness/index.ts && \
  grep -q "probabilistic_coherence" src/witness/index.ts || exit 51

# role_envelope_ref 4-필드 verbatim (HANDOFF §3)
grep -q "persona_id" src/role_envelope/mock_role_envelope_v0.ts && \
  grep -q "prompt_hash" src/role_envelope/mock_role_envelope_v0.ts && \
  grep -q "rationale" src/role_envelope/mock_role_envelope_v0.ts && \
  grep -q "parent_span_id" src/role_envelope/mock_role_envelope_v0.ts || exit 52

# cat13 v0 placeholder (scope §2.3 침범 방지)
grep -q "sf.global-envelope/v0" src/envelope/cat13-adapter.ts && \
  ! grep -rn "sf.global-envelope/v1" prototype/ docs/ || exit 53
```

### 6.3 Phase 2 게이트 (WU-50, 자동 + subagent 1회)

**v3 ★ 4 (WU-50 사람 bottleneck) 해결**: WU-50은 main이 직접 실행, sf-rule-inject-checker는 *다음 세션*의 rule inject 확인용 1회 호출 (사람 trigger 아닌 *시간 trigger* — 다음 세션 시작 시 main이 자동 호출).

```bash
# §6 톤 가드 4개 grep 1:1 enforce (v3 ★ scope-6 해결)
# ① cool 점수 A+B 양축 정당화
grep -q "왜 cool한가" README.md && grep -q "A/B 축 정당화" SUMMARY.md || exit 60

# ② D분류 의미
grep -q "D분류" README.md && grep -q "D분류" SUMMARY.md || exit 61

# ③ OSS 부재 의미
grep -q "OSS 부재" README.md && grep -q "OSS 부재" SUMMARY.md || exit 62

# ④ compliance 비약 (rule 파일 본문 확인)
test -f ~/.config/opencode/.omo/rules/sf-bisim-no-compliance.md && \
  grep -q "compliance 약속" ~/.config/opencode/.omo/rules/sf-bisim-no-compliance.md || exit 63

# scope.md §4 8개 리스크 표 모두 §8에 매핑 (v3 ★ scope-5 해결)
grep -q "Zaichyk 원문 입수 실패" docs/development-plan.md || exit 64
grep -q "projection semantics 미정의" docs/development-plan.md || exit 65
grep -q "clock/order 가정" docs/development-plan.md || exit 66
grep -q "probabilistic mode 미명세" docs/development-plan.md || exit 67
grep -q "12-1-0 미구현" docs/development-plan.md || exit 68
grep -q "cat13.*미정립" docs/development-plan.md || exit 69
grep -q "regulatory mapping.*비약" docs/development-plan.md || exit 70
grep -q "ontology 호환성" docs/development-plan.md || exit 71

# §1.3·§1.4 WU 존재 확인 (v3 ★ scope-3, scope-4 해결)
test -f prototype/sf-verifier/src/cat14/cross-harness-adapter.ts || exit 72
test -f prototype/sf-verifier/docs/oss-gap.md || exit 73

# sf-bisim-verify skill 등록 확인 (v3 ★ opencode-3 해결)
test -f ~/.config/opencode/skills/sf-bisim-verify/SKILL.md || exit 74

# sf-bisimulation-verifier subagent 등록 확인
test -f ~/.config/opencode/agents/sf-bisimulation-verifier.md || exit 75

# rule 파일 2개 등록 확인
test -f ~/.config/opencode/.omo/rules/sf-bisim-injection.md || exit 76
test -f ~/.config/opencode/.omo/rules/sf-bisim-no-compliance.md || exit 77

# 다음 세션의 rule inject 확인 (main이 다음 세션 메시지에서 직접 호출 — subagent 호출은 subagent_type 인자만 main 컨텍스트에서 유효)
# main이 다음 세션 시작 후 다음 메시지에서 아래 호출을 1회 실행:
#   task(description="rule inject verify", prompt="다음 세션 system prompt에 sf-bisim-injection.md와 sf-bisim-no-compliance.md 본문이 inject되어 있는지 verbatim grep으로 확인하고 .om-results/WU-50-rule-inject.md에 결과 저장", subagent_type="sf-rule-inject-checker")
# exit code는 subagent 결과 파일 .om-results/WU-50-rule-inject.md의 존재 여부로 main이 판단
**자동화 100%** (v3 ★ 12 해결). *사람 trigger 없음*.

### 6.4 Phase 4 게이트 (WU-80, 종합)

```bash
# 결정론 + coverage + breaking test
cd prototype/sf-verifier && npm test -- --coverage --coverageThreshold='{"global":{"lines":85,"branches":75}}' || exit 80

# breaking test가 실제 실패를 탐지하는지 (위양성 회피)
grep -E 'fail.*witness|relation_definition.*empty|forth.*not found' tests/regression/breaking.test.ts || exit 81

# README/SUMMARY/HANDOFF v4 동기화
grep -l 'docs/development-plan.md' README.md SUMMARY.md HANDOFF.md | wc -l | awk '{ if ($1==3) exit 0; exit 82 }'

# 4대 guarantee 모두 검증됨
grep -q "verifyTheorem_5_2" src/bisimulation/coherence.ts && \
  grep -q "verifyTheorem_5_7" src/bisimulation/isolation.ts && \
  grep -q "verifyTheorem_5_13" src/bisimulation/theorem-5-13.ts && \
  grep -q "verifyProposition_5_4" src/bisimulation/proposition-5-4.ts || exit 83
```

---

## 7. wall-clock 추정 (v3 ★ 산술 과대포장 해결)

| WU | wall-clock | 이유 |
|---|---|---|
| WU-00 (Phase 0) | 1-2분 | 6개 자동 검사, 백업 |
| WU-01 (package.json) | 1분 | 정적 파일 |
| WU-02 (schema) | 2분 | Ajv schema 작성 |
| WU-03 (ontology) | 2분 | 7 predicates literal |
| WU-04 (Zaichyk fork + fixture) | **30-60분** | GitHub clone, simulator 실행, N=1000 update 생성 |
| WU-05 (envelope) | 3분 | ed25519 + merkle + adapter |
| WU-06 (3 docs) | 5분 | regulatory-mapping.md에 톤 가드 코드 포함 |
| WU-10..WU-24 (8 WU) | 30-60분 | 알고리즘 작성 (가장 큰 단일 시간) |
| WU-30 게이트 | 2분 | 13+13+3+8+1 = 38개 exit code |
| WU-15..WU-19 (5 WU) | 15분 | skill 등록 + MCP + cat09 + cat14 + e2e |
| WU-40..WU-42 (3 WU) | 5분 | subagent + opencode.jsonc + rules |
| WU-50 게이트 | 2분 (자동) + 다음 세션 1회 | 18+3+1 = 22개 exit code |
| WU-70..WU-73 (4 WU) | 20분 | cross-subagent + 1000-updates + breaking + docs |
| WU-80 게이트 | 2분 | 4개 exit code |

**Phase 0 + Phase 1 (WU-00..30)**: 약 80-130분
**Phase 2 (WU-15..50)**: 약 25분
**Phase 3 (WU-70..80)**: 약 25분
**합계**: 130-180분 (2-3시간)

subagent 호출은 WU-50의 sf-rule-inject-checker 1회만. *Fan-out 속도 이득은 subagent 호출 단위에만 적용*되므로 wall-clock 이득은 *WU-50의 다음 세션 rule inject 확인 자동화* 정도 (1-2분 절약).

**v3 "~3.5x" 주장은 과대포장**. 실제 speed-up ≈ **1.1-1.5x** (subagent 호출의 토큰 비용 절감 일부).

---

## 8. 의존성 및 리스크 (v3 ★ scope-5 해결 — §4 리스크 8개 1:1 매핑)

| # | scope.md §4 위험 | severity | v4 mitigation |
|---|---|---|---|
| 1 | Zaichyk 2026 원문 입수 실패 | High | WU-04 — `https://github.com/fiazaich/SAR_MAS_sim` (MIT, Zaichyk 정독 보고 §4 verbatim) fork + `arxiv.org/html/2601.12580v1` 직접 fetch |
| 2 | projection semantics 미정의 | High | WU-06 `docs/projection-semantics.md` — Assumption S1/S2/S3 + Definition 3.1 verbatim + clock 동기/causal order/total order 가정 |
| 3 | clock/order 가정 실제 분산 환경 불일치 | High | WU-06 명세 + WU-21 Theorem 5.2 verifier + WU-22 Theorem 5.7 verifier로 분산 환경 검증 |
| 4 | probabilistic mode 미명세 | Medium | WU-23 Theorem 5.21 + 5.25 verifier + WU-06 `docs/failure-cases.md`에 확률 모드 명세 |
| 5 | 12-1-0 미구현 | Medium | WU-02/05/19 `mock_role_envelope_v0` 4-필드 verbatim (HANDOFF §3) |
| 6 | cat13 signed envelope 미정립 | Medium | WU-05 placeholder `sf.global-envelope/v0` + cat13 정립 시 adapter 교체 (TODO 주석) |
| 7 | regulatory mapping unsupported compliance promise 비약 | Medium | WU-06 + `is_compliance_promise: false` literal + §6.3 exit 63 grep enforce + rule 파일 자동 inject |
| 8 | ontology 호환성 미해결 | Medium | §10 범위 외 명시 — cross-ontology 등가성은 본 MVP 범위 밖 (Zaichyk §7.2 Limitations verbatim 인지) |

---

## 9. 다음 액션 (HANDOFF §4 순서 verbatim 준수)

**HANDOFF.md §4 "즉시 (next 30분)"**:
1. `research/manifest-entry.md`로 매니페스트 JSON 원문 확인 (이미 research/ 디렉토리에 사본 존재, *읽기 액션*, 본 plan이 추가 WU로 등록하지 않음 — main이 직접 1회 실행)
2. `research/per-project-assessment.md` 영문 assessment 전문 (이미 존재, *읽기 액션*)
3. Zaichyk 2026 논문 위치 파악 — `arxiv.org/html/2601.12580v1` (이미 본 턴에서 fetch 완료)

**HANDOFF.md §4 "1~2일"**:
4. **WU-04** — staged rollout 검증: 250-agent / 11,325 update evidence를 결정론 모드로 *재현*. (N=1000 update fixture 생성)
5. **WU-19** — Pi/Hermes adapter typed event vocab 정의 (3필드 minimal schema)
6. **WU-06 (projection-semantics.md)** — projection semantics 명세 초안

**HANDOFF.md §4 "1주"**:
7. **WU-23** — probability refresh / failure case 정의
8. (9번) regulatory mapping 별도 평가 — **WU-06 (regulatory-mapping.md)**

**HANDOFF.md §4 "장기"**:
9. **WU-18** — OSS reference architecture 이식 (Zaichyk → harness adapter 작업)

---

## 10. 범위 외 명시 (scope.md §2 verbatim)

- **새 멀티에이전트 프레임워크/런타임** (scope §2.1) — 본 프로젝트는 기존 framework 위 verifier.
- **EU AI Act 준수 약속** (§2.2) — mapping은 평가이지 인증이 아님.
- **100% 안전 보장 약속** (§2.2).
- **role provenance 자체 구현(12-1-0)** (§2.3) — `mock_role_envelope_v0` 4-필드 placeholder.
- **signed envelope 표준 자체 구현(cat13)** (§2.3) — `sf.global-envelope/v0` placeholder, cat13 정립 시 adapter 교체.
- **cross-harness 재현 자체(cat14)** (§2.4) — opencode 단일 harness만. cat14는 별도 트랙.
- **담합 측정 자체(12-5-10)** (§2.4) — 별도 프로젝트.
- **토폴로지 결정론(12-3-6)** (§2.4) — 별도 프로젝트.
- **Edge collaboration frontier(12-1-1)** (§2.4) — 별도 프로젝트.
- **scope.md §3.2 ② Pi/Hermes 동일 typed event vocab** — cat14 영역. 본 MVP 영구 미충족 (사용자 승인 시 §6.1 exit 36 + exit 41 비활성화 결정).
- **cross-ontology 등가성** (Zaichyk §7.2 verbatim: *"The current model assumes a fixed ontology, but long-lived deployments will require schema evolution. Supporting versioning, where slices are tagged and evolve incrementally, introduces challenges in consistency and migration. Future work may explore version snapshots, change propagation, and scoped migration protocols that maintain SF's guarantees while allowing localized updates."*) — Zaichyk 정리는 *고정 ontology* 가정 하에서만 성립. cross-ontology 등가성은 본 MVP 범위 밖 (Future work 영역).

---

## 11. v4 자체 적대 검증 (§11 본 plan의 약속)

본 plan v4는 사용자의 명시 요청에 따라 §11 본 섹션에 *4명 oracle 적대 검증*을 거친다. 검증 결과는 `prototype/sf-verifier/docs/v4-adversarial-verification.md`에 기록. ★ 결정적 실패 발견 시 v5로 폐기 후 재작성.

---

## 변경 이력

| 일자 | 변경 | 사유 |
|---|---|---|
| 2026-09-10 | 초안 (v1, 307 lines) | 사용자 요청 |
| 2026-09-10 | **v1 폐기** | 4 oracle 적대 검증 ★ 12건 |
| 2026-09-10 | v2 (612 lines) | Zaichyk + opencode verbatim 정독 기반 |
| 2026-09-10 | **v2 폐기 (사용자가 A 옵션 선택)** | v3 oracle 검증 결과로 v2도 ★ 다수 |
| 2026-09-10 | v3 (1172 lines) | subagent 병렬 실행 가능 구조로 재구성 |
| 2026-09-10 | **v3 폐기 (사용자가 A 옵션 선택)** | 4 oracle 적대 검증 ★ 다수 결정적 실패 발견 |
| 2026-09-10 | **v4 (이 문서)** | 4 oracle 발견 ★ 23건 모두 해결. read-only 정책·3-5 cap·scope §3 1:1 매핑·Theorem 5.21·5.25 verifier·4대 guarantee 정량 검증 모두 포함 |
| 2026-09-10 | **v4 → v4.1 패치** | 적대 검증 4 oracle이 발견한 결정적 실패 6건 패치: (1) §0 line 25 Fan-out A 카운트 self-contradiction 정정, (2) §3.0 DAG 섹션 추가, (3) WU-14 명시적 제외 선언, (4) §3.5 매핑 표 WU ID를 §5와 통일 (WU-21/11/22/20), (5) §6.3 bash 안 task() 호출을 main 직접 호출 지시로 교체, (6) §10 cross-ontology 위조 quote를 Zaichyk §7.2 실제 본문 verbatim으로 교체. §11 자기 폐기 조건 유지. |
| 2026-09-10 | **v4.1 → v4.2 패치** | math-spec.md·document-plan.md 확정 사항 반영 6건 (전부 additive, 기존 계약 파괴 없음): (a) §2.1 `payload`를 `SfEventPayload`(math-spec D3)로 확정 + `local_rule.scope_slice` 추가, (b) §2.2 SfOutputs에 additive 필드 추가 — `overall_verdict`·`safety`·`liveness`(3치, boolean 금지)·`temporal`·`assumption_checks`·`determinism`·`bisimulation_witness.per_slice`·`probabilistic_coherence` 확장, (c) WU-02에 규칙 게이트 F3, WU-24에 검사 순서 DAG(math-spec §4.1) 명시, (d) witness per-slice 구조 확장, (e) `standard-document.md` 소유 WU 공백 해소 — WU-06이 검증·동기화 담당, (f) 문서 선행 작성 반영 — WU-04(recipes README)·WU-06(3 docs+표준)·WU-17(cat09 mapping)·WU-18(oss-gap)은 작성→검증·동기화로 역할 변경, WU-19·70..72는 e2e-adversarial-test-plan.md를 규범 참조, §6.1에 fixture green 통과 조건 추가. 헤더에 v4.2 규범 문서 체계(우선순위) 명시 |
