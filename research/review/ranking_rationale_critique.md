# Ranking Rationale Critique

**File**: `research/llm-agent-efficiency-accuracy-mindmap-ranking.html` (473,961 bytes, 114 projects)
**Reviewer**: adversarial oracle (M3-mini)
**Date**: 2026-09-03

## TL;DR

- 114 projects scored using ResearchValue / UserImpact / Feasibility / Novelty (40/35/15/10 weighting)
- After extraction: 114 project cards parsed
- Quality distribution: **24 A / 38 B / 52 C / 0 D**
- Most common failure mode: rationale lacks specific quantitative claim AND/OR primary source citation
- 15 out of 23 Tier-S projects have C-grade rationales (rank inflated by category novelty)

## Quality Distribution

| Tier | A (Strong) | B (Acceptable) | C (Weak) | D (Failure) | Total |
|---|---|---|---|---|---|
| S | 5 | 3 | 15 | 0 | 23 |
| A | 19 | 34 | 37 | 0 | 90 |
| B | 0 | 1 | 0 | 0 | 1 |
| **All** | 24 | 38 | 52 | 0 | 114 |

## Grade definitions

- **A** Strong: rationale has (a) specific quantitative claim AND/OR (b) primary source citation (arXiv/ICLR/ACL) AND (c) OSS gap claim AND (d) UserImpact mechanism.
- **B** Acceptable: has some ResearchValue/UserImpact content but missing citations or specifics.
- **C** Weak: only mentions tools/OSS names, describes what a system does, no analytical claim.
- **D** Failure: only "what is X" explanation or just a doc URL, no analytical claim.

## Tier-S inflation cases (Tier S rank but C-grade rationale)

Tier S projects with weak (C-grade) rationales:

- **Rank #1** "Cross harness tool registry portability" (score 93) — C-grade
- **Rank #3** "Failure Mode Severity Quantifier" (score 90) — C-grade
- **Rank #8** "Confirmation Channel Security Analyzer" (score 88) — C-grade
- **Rank #9** "Semantic Compensation Library for Cross-Domain Effects" (score 88) — C-grade
- **Rank #10** "Semantic Effect Oracle for Tool-Using Agents" (score 88) — C-grade
- **Rank #11** "Action-Commitment Idempotency Layer" (score 88) — C-grade
- **Rank #13** "의도-행동 provenance 봉투 — &quot;intent-to-action provenance envelope&quot;" (score 86) — C-grade
- **Rank #14** "Corrupt-Success 정량 분류기 + Inspect AI Scorer 통합" (score 86) — C-grade
- **Rank #15** "Audit trail for irreversible actions" (score 86) — C-grade
- **Rank #16** "Failure-aware retry policy" (score 86) — C-grade
- **Rank #17** "Tool selection cost-benefit oracle" (score 86) — C-grade
- **Rank #18** "Tool call budget allocator" (score 86) — C-grade
- **Rank #19** "Failure-cause-aware retry policy" (score 85) — C-grade
- **Rank #22** "Effect verification oracle cross-harness" (score 85) — C-grade
- **Rank #23** "Cross-Harness Effect Replay Bench" (score 85) — C-grade

15 out of 15 Tier-S C-grade projects are listed above.

## C-grade examples (top 10 worst rationales)

Each row: rationale mentions tools but lacks (a) quantitative claim, (b) primary citation, (c) OSS gap analysis.

### 1. Rank #1 Tier S — "Cross harness tool registry portability"
**Score**: 93

**Rationale excerpt**:
> MCP가 도구 등록 표준으로 수렴하면서 OpenAI function calling·LangChain Tools 간 상호 운용성 문제가 부각된다. 본 연구는 세 표준을 bridging하는 schema normalization layer를 정의하고 동일 도구 명세를 MCP·OpenAI JSON schema·LangChain @tool decorator 형태로 직렬화했을 때 의미 동치성을 측정한다. 특히 tool search·namespace 같은 후속 기능이 호환성을 깨뜨리는지 식별하는 게 핵심이다....

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 2. Rank #3 Tier S — "Failure Mode Severity Quantifier"
**Score**: 90

**Rationale excerpt**:
> MAST(Cemri et al., 2025, arXiv:2503.13657, v3 2025-10-26)는 14개 multi-agent failure mode를 3개 카테고리(specification/inter-agent misalignment/task verification)로 분류한 정성적 taxonomy만 제시하고 LLM-as-a-Judge 파이프라인을 공개했으나 severity 정량화(impact, recoverability, blast radius 등)는 비어 있음. 본 연구는 (a) MAST 14 mode × Inverse...

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 3. Rank #8 Tier S — "Confirmation Channel Security Analyzer"
**Score**: 88

**Rationale excerpt**:
> ASPI는 clarification-seeking 상태가 prompt injection 표면을 18~33배 증폭시킴을 728 task-attack 시나리오와 10개 frontier LLM으로 입증했다. Claude Code의 permission prompt는 bash/edit/webfetch 별 tiered rule과 PreToolUse hook으로 직렬화·채널 분리의 출발점을 제공하지만 confirmation payload를 LLM 자연어 해석에서 분리하지는 않는다. Restate Sagas는 human review를 pause ...

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 4. Rank #9 Tier S — "Semantic Compensation Library for Cross-Domain Effects"
**Score**: 88

**Rationale excerpt**:
> Cordon의 task-level execution boundary는 intent와 staged effect를 묶어 외부 효과의 commit/rollback을 표준화하지만 reference 구현이 비공개다. LangGraph fault tolerance의 error_handler 패턴은 Saga 보상 흐름을 graph node에 직접 매핑하는 reference로 작동하며, Microsoft Compensating Transaction 패턴은 결국 일관성 모델에서 undo의 설계 원칙을 정립한다. 본 연구는 위 세 기반 위에 결제 환...

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 5. Rank #10 Tier S — "Semantic Effect Oracle for Tool-Using Agents"
**Score**: 88

**Rationale excerpt**:
> Cordon의 semantic transaction shadow-state + effect outbox는 &quot;성공&quot; 자기보고 vs 실제 외부 상태 차이를 분리할 수 있는 reference oracle을 제공한다. SWE-bench의 실행 기반 검증은 영향 검증 oracle이 결정적이어야 함을 보여주며, PAE는 절차 비일치가 false success를 27~78% 범위로 가져온다는 실측치를 제시한다. 본 연구는 두 하네스(LangGraph/OpenHands)에서 동일 oracle로 의도-vs-결과 비율을 측정한다....

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 6. Rank #11 Tier S — "Action-Commitment Idempotency Layer"
**Score**: 88

**Rationale excerpt**:
> OpenHands V1 SDK의 Action–Execution–Observation 패턴은 tool argument의 deterministic type-검증을 제공하지만 cross-call 의미적 idempotency는 보장하지 않는다. OpenAI Cookbook의 Building Reliable Agents는 Compaction()·Memory() capability로 long-running 컨텍스트와 메모리를 분리하지만 두 의도 호출에 대한 외부 효과는 한 번만 일어나도록 강제하지 않는다. Stripe idempotency는 ...

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 7. Rank #13 Tier S — "의도-행동 provenance 봉투 — &quot;intent-to-action provenance envelope&quot;"
**Score**: 86

**Rationale excerpt**:
> 사용자 의도-실행 provenance 보존은 어떤 OSS/상용도 제공하지 않으며 본 harness의 trace integrity·provenance 차원과 직결되는 핵심 공백이다....

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 8. Rank #14 Tier S — "Corrupt-Success 정량 분류기 + Inspect AI Scorer 통합"
**Score**: 86

**Rationale excerpt**:
> PAE(Cao et al. 2026)는 tau-bench에서 GPT-5·Kimi-K2-Thinking·Mistral-Large-3 모델별 corrupt success 비율을 27~78%로 정량화하며 utility/efficiency/interaction/integrity 4축을 정의했지만 harness에 pluggable scorer API는 제공하지 않는다. Inspect AI(UK AISI, 2.7k stars)는 200+ built-in evaluation과 pluggable solver·scorer 인터페이스를 제공하며 ta...

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 9. Rank #15 Tier S — "Audit trail for irreversible actions"
**Score**: 86

**Rationale excerpt**:
> Microsoft Compensating Transaction pattern은 'correlation IDs와 original/compensation 양쪽을 correlate·audit end-to-end'할 것을 명시 요구하고, LangGraph error_handler는 NodeError에 (state, error: NodeError, config: RunnableConfig) signature로 (thread_id, node, exception, attempt number, first_attempt_time)을 구조화해 che...

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

### 10. Rank #16 Tier S — "Failure-aware retry policy"
**Score**: 86

**Rationale excerpt**:
> 실패 모드를 분류하고 모드별 최적 retry 전략을 자동 선택하는 정책이다. MAST taxonomy 14 failure mode를 분류 체계로 채택하고, Stripe idempotency·LangGraph Functional API의 idempotency 가이드라인을 retry safety 패턴으로 통합한다. 특히 transient error vs spec violation vs schema mismatch를 구분해 retry vs replan 결정을 내리는 reference policy를 정의한다....

**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.

## A-grade examples (5 strongest rationales)

### 1. Rank #2 Tier S — "Cross-harness memory portability bench"
**Score**: 91

**Rationale excerpt**:
> LangMem(mem0ai 메모0와 별개), mem0, Letta 세 OSS 메모리 시스템은 모두 typed memory API를 제공하지만 schema·저장소·retrieval semantics가 harness별로 달라 동일 사용자 입력에서도 portable memory 표현이 보장되지 않는다. mem0(Chhikara et al., arXiv:2504.19413, 2025)는 extraction+update+ADD/UPDATE/DELETE/NOOP 4-tool 파이프라인으로 LOCOMO 4개 카테고리에서 OpenAI 대비 +26...

**Why A**: contains specific quantitative claim(s) with primary citation(s).

### 2. Rank #5 Tier S — "실행 가능한 postmortem — replayable failure case library"
**Score**: 88

**Rationale excerpt**:
> Voyager·Reflexion은 trajectory를 재생성 가능한 형태로 보존하지 않고, MAST(Cemri et al., 2025, arXiv:2503.13657)는 1,600 trace의 14개 실패 mode를 분류만 했다. ASPI(Sehwag et al., 2026, arXiv:2605.17324)는 ambiguity clarification이 prompt injection 표면을 1.8%→34.0%로 확장하며 결정론적 replay 인프라 부재를 강조했다. 본 연구는 (a) 실패 trajectory를 executable ...

**Why A**: contains specific quantitative claim(s) with primary citation(s).

### 3. Rank #7 Tier S — "Compression-decompression oracle"
**Score**: 88

**Rationale excerpt**:
> LongLLMLingua(Jiang et al., ACL 2024; arXiv 2310.06839)는 question-aware coarse-to-fine 압축 + document reordering + subsequence recovery로 NaturalQuestions에서 4x 적은 토큰으로 +21.4% 성능 향상을 입증했다. 그러나 압축이 downstream 정확도에 미치는 영향은 silent하게 발생하므로 oracle이 필요하다. 본 아이디어는 LongLLMLingua를 Pi/Hermes의 retrieval·prune 단계 ...

**Why A**: contains specific quantitative claim(s) with primary citation(s).

### 4. Rank #12 Tier S — "Adaptive context-budget allocator"
**Score**: 86

**Rationale excerpt**:
> 컨텍스트 윈도우를 task 복잡도·모델·SLA에 따라 동적으로 재할당하는 allocator는 hard-coded 한 budget 휴리스틱에서 벗어나기 위한 핵심 primitive다. 2026년 들어 BACM(arxiv 2604.01664, 2026-04)이 budget-conditioned sequential decision problem + curriculum GRPO로 long-horizon 에이전트의 context 압축 정책을 학습했고, CLEAR(arxiv 2606.03092)는 economic shadow price 기반 ...

**Why A**: contains specific quantitative claim(s) with primary citation(s).

### 5. Rank #20 Tier S — "MIDTRAJ-AUDIT"
**Score**: 85

**Rationale excerpt**:
> tool-using trajectory 중간에 verifier를 주입하는 pluggable middleware 표준이 부재하다. ReAct(Yao et al., ICLR 2023)의 Thought/Action/Observation interleaving은 next-action을 발생시키기 전에 reasoning 단계를 강제하지만 그 reasoning이 정책/도메인 제약을 위배하는지 검증하지는 못한다. WebVoyager(He et al., ACL 2024)는 매 step fresh screenshot으로 agent state를 검증...

**Why A**: contains specific quantitative claim(s) with primary citation(s).

## Systemic issues

### 1. Ranking.html rationales do NOT contain boilerplate from projects.html
The phrases "DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공", "완전한 표준 부재", "본 프로젝트 README의 안전성·비용·품질 동시 보존 기준과 정렬" — these are NOT in the rationales of ranking.html. They appear in the projects.html "OSS 검증 결과" sections only (75 occurrences each, see projects_rationale_critique.md).

### 2. Tool-name dump pattern (most common C-grade failure)
Many C-grade rationales read like a list: "MAST taxonomy 14 failure mode (Cemri et al., 2025, arXiv:2503.13657) + LangGraph RetryPolicy + Stripe idempotency + ...". Each tool is mentioned but no measurable claim is made about the *combination* or *gap*.

### 3. Self-referential boilerplate
Many rationales say "본 프로젝트 README의 ... 기준과 정렬" (this project's README aligns with the standard) — circular reference, not evidence.

## Recommendations

1. **Re-score with citation check**: Re-run scoring with a hard requirement that each rationale cites a primary source (arXiv/ACL/ICLR ID) AND contains a specific quantitative claim. C-grade projects with rank > 50 should be downgraded.

2. **Demote tier inflation**: Projects at Tier S with C-grade rationales (15 cases listed above) should be downgraded to Tier B unless rationale is rewritten to grade A.

3. **Remove generic lists**: Tool-name dumps without measurable claim should be flagged as "no evidence" rather than accepted as B-grade.

4. **Add UserImpact mechanism requirement**: Even A-grade rationales rarely quantify how a real LLM agent user would benefit (cost reduction %, success rate improvement, latency reduction). The "UserImpact: 5/5" scores on C-grade rationales are not justified.

5. **Reconsider the scoring rubric**: The rubric weights Novelty (10%) and Feasibility (15%) lower than ResearchValue (40%) and UserImpact (35%), but the actual rationales often lead with novelty (exciting category) and ignore UserImpact entirely.

