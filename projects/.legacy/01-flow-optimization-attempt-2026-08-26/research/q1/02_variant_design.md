# Q1 — Variant Design (counterfactual replay 가능성 입증)

> 4개 컨텍스트 합성 variant를 동일 task 위에서 측정 가능하도록 정의한다.
> 기준 문서: `OPEN_RESEARCH_OPTIONS.md §1 Q1`, `LANDSCAPE_AND_SOURCES.md`,
> 축 01 / 04 / 06 / 11 노트.
> 모든 variant 명세는 primary source의 인용 가능한 행동에 anchor 된다.

---

## 1. Variant Diff Matrix

축 01 / 04 / 06 / 11 노트에서 도출한 "variant 간 실제로 달라지는 차원" 7개를 행으로, 4개 variant를 열로 배치.

| 차원 (axis) | (a) `context_full` | (b) `compaction_on` | (c) `no_compression` | (d) `tool_result_truncated` |
|---|---|---|---|---|
| **system prompt content** | always full 6-layer (CLAUDE.md + tools + skills L1 + subagent list + hooks) | always full 6-layer (unchanged) | always full 6-layer (unchanged) | always full 6-layer (unchanged) |
| **compaction behavior** | off — `compact_threshold` 비활성, `/compact` 거부 | on — `compact_threshold=50% of window`, Anthropic-style whole-conversation summary via auxiliary model | off — 압축 호출 자체를 harness가 intercept하여 무시; 모든 메시지 원본 유지 | off (or token-budget only) — manual `/compact` 만 허용, 자동 트리거 없음 |
| **tool result handling** | verbatim, full content, no edit | verbatim until compaction; compaction 시점에 가장 오래된 tool_result부터 `[cleared:N tokens]` marker로 치환 | verbatim, full content, no edit, never cleared | truncated at insertion: head 500자 + tail 500자 + `(… N tokens truncated …)` 마커; 호출 시점에 즉시 적용 |
| **tool spec volatility** | fixed — logit mask 로만 활성 tool set 제어 (Manus principle 2) | fixed — 동일 | fixed — 동일 | fixed — 동일 |
| **message mutation allowed?** | never — strict append-only (Aider invariant) | yes — compaction 이벤트 시 요약 메시지로 replace, 원본은 lineage log에만 잔존 | never — strict append-only, 어떤 이벤트도 메시지 변경 불가 | yes — 각 tool_result 가 original → truncated 로 mutate (origin hash는 lineage에 보존) |
| **sub-agent invocation?** | allowed; result = 1k–2k token condensed summary (Anthropic multi-agent) | allowed; 동일 | allowed; 동일 | allowed; sub-agent 결과도 동일 규칙으로 truncate |
| **memory read events?** | none fired by harness | none fired; 단, compaction 후 메인 컨텍스트가 줄어들면 캐시 재구축 | none fired | none fired |

**Invariant across all 4 variants** (counterfactual replay가 의미를 가지려면 동일해야 하는 부분):
- model id + provider
- tool spec set (변경 없음 — cache breakpoint가 안정됨)
- task prompt + 초기 system prompt prefix
- message ordering at insertion time
- observability schema (OpenTelemetry `gen_ai.*` + OpenInference attribute)

**Mutation policy가 핵심 분리축이다**: (a)/(c)는 immutable, (b)/(d)는 mutating.
(b)는 **compaction 시점에만** mutate, (d)는 **모든 tool call 시점에** mutate — 시간적 표본이 다르다.

---

## 2. Concrete Behavioral Spec Per Variant

각 variant는 동일 메시지 흐름을 4가지 다른 lifecycle으로 처리한다.
`M[i]` = i번째 메시지 (user / assistant / tool_result), `S` = system prompt (frozen at start).

### (a) `context_full` — baseline "정직한 누적"
- Present at every turn: `S` (6-layer prefix hash `H_S`) + `M[0..i]` verbatim
- Mutations: **none**. `len(M[i])`는 절대 축소되지 않는다
- Events fired: only `message.add`, `tool.call`, `tool.result`, `cache.lookup`. **no compaction event**
- Measured: input tokens (full), output tokens, cache hit on `H_S..H_M[i-1]`, latency (TTFT / total)
- Source: Aider cacheable region 명시 (system + read-only + repo map + editable) — `https://aider.chat/docs/usage/caching.html`; Manus append-only + KV-cache as #1 metric — `https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus`

### (b) `compaction_on` — Anthropic/OpenAI 압축 활성
- Present at every turn: `S` (same) + `M[0..c]` original + `M[c+1..i]` post-compaction (compaction event 이후 메시지) + 1 synthetic `M_summary` inserted at compaction turn, marked `[compacted at turn k]`
- Mutations: at `Σ len(M[0..i]) ≥ 0.5 × window`, the harness calls `compact(messages)` — auxiliary model summarises preserving architectural decisions / unresolved bugs / 5 most recent files verbatim; older tool_result blocks replaced with `[cleared:N]` markers (Anthropic "tool result clearing"). Original `M[0..c]`은 lineage store에만 잔존
- Events fired: + `compaction.start`, `compaction.token_savings`, `compaction.affected_range`, `cache.invalidate_at_summary`
- Measured: input tokens (pre/post compaction), cumulative token savings, **cache miss at first post-compaction turn then re-warm**, latency of compaction call, time-to-first-token recovery
- Source: Anthropic "Effective context engineering" — `https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents`; OpenAI compaction `compact_threshold` — `https://platform.openai.com/docs/guides/compaction`; Anthropic context management — `https://claude.com/blog/context-management`

### (c) `no_compression` — 압축 없는 비용 곡선
- Present at every turn: `S` + `M[0..i]` verbatim, **no exceptions**
- Mutations: **none**. 압축 호출이 발생해도 harness가 reject하여 원본 유지. 단, `cache_control` breakpoint와 Aider-style keepalive ping은 그대로 작동 (cache warm 유지)
- Events fired: only standard flow. 만약 variant (b)에서 발생할 compaction event 가 여기서는 `compaction.skipped_by_harness`로 기록
- Measured: **input token 누적 곡선**, total cost vs (a) 동일한지 (a와 동일할 것 — 단, 압축 off 가 cache 정책에 미치는 부수 효과 검증용), "fabrication threshold" 도달 시점 (Manus Wide Research — `https://manus.im/blog/manus-wide-research-solve-context-problem`)
- Source: Wikipedia "압축 대신 길게" Gemini 1.5 Pro 1M design point — `https://en.wikipedia.org/wiki/Gemini_(chatbot)`; counterfactual anchor for (b)

### (d) `tool_result_truncated` — lightest-touch compaction
- Present at every turn: `S` + `M[0..i]` where each `tool_result` block is replaced **at insertion** by `head(500chars) + "… (N tokens truncated) …" + tail(500chars)`; 원본은 lineage store에 보존
- Mutations: at every tool call completion, the inserted block is mutated from `full` to `truncated`. 단, `tool_use` block (assistant 측)은 변경하지 않음
- Events fired: + `tool_result.truncated` per call with `original_tokens`, `kept_tokens` attributes
- Measured: tool_result 토큰 누적 절감, **answer quality degradation on questions requiring tool output details** (lost-in-the-middle 표면), cache hit rate (전체 prefix 가 짧아짐 → stable region 길어짐 가능)
- Source: Anthropic "Tool result clearing is the safest lightest-touch form of compaction" — `https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents`; Anthropic Contextual Retrieval 의 chunk-level 압축 패턴 — `https://www.anthropic.com/news/contextual-retrieval`

---

## 3. Control Variant (baseline)

**`context_full` (a)** 가 control / reference 이다. 이유:

1. **가장 단순한 invariant를 만족** — append-only, mutation 없음, 모든 variant의 분기점 (mutate 안 함) 이 baseline 동작과 일치
2. **다른 모든 variant가 (a)에서 출발** — (b)는 (a)에서 compaction 추가, (c)는 (a)에서 keepalive + cache 유지, (d)는 (a)에서 tool_result mutation 추가 — 차이를 "추가/제거"로 표현 가능
3. **Aider가 명시적으로 cacheable region을 정의한 harness** — 축 01의 6-layer 모델 + cache boundary 가 가장 깨끗하게 매핑됨 (`https://aider.chat/docs/usage/caching.html`)
4. **Counterfactual replay 의 reference frame** — `diff(trace_b, trace_a)`, `diff(trace_c, trace_a)`, `diff(trace_d, trace_a)` 의 형태로 모든 비교가 (a)를 0-point 로 잡음
5. **실측된 cost / quality 곡선의 upper bound** — (c) (d) 의 절감 폭, (b) 의 trade-off 가 모두 "압축 없을 때" 대비 상대값으로 해석됨

> **Subtlety**: (c) `no_compression` 도 (a)와 trace가 동일해질 수 있다 (둘 다 mutation 없음). 하지만 (c)는 "압축이 *발생했어야* 했는데 skipped" 이벤트를 lineage에 남기므로, 압축 call이 일어날 수 있는 task에서는 분기. 단, 압축 임계에 도달하지 않는 짧은 task에서는 (a) ≡ (c) 가 정확 — §6 edge case 참조.

---

## 4. Real-Harness Anchoring

각 variant를 1-2개 실제 harness의 documented behavior 에 anchor.

### (a) `context_full` ↔ Claude Code (default, 압축 off 상태)
- Claude Code 의 6-layer context composition (CLAUDE.md + Skills L1 + subagents + hooks + MCP tools) 가 그대로 system prompt에 적재 — `https://code.claude.com/docs/en/best-practices`
- Aider 의 cacheable region 명시 (system / `--read` / repo map / editable) — `https://aider.chat/docs/usage/caching.html`
- Manus 의 append-only + KV-cache as #1 metric — `https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus`

### (b) `compaction_on` ↔ Claude Code `/compact` + OpenAI `compact_threshold`
- Anthropic "Effective context engineering" — whole-conversation summarization, model summarises, keeps architectural decisions / unresolved bugs / 5 recent files — `https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents`
- OpenAI compaction 가이드 — server-side `context_management=[{type:"compaction", compact_threshold:N}]`, 결과는 encrypted opaque item — `https://platform.openai.com/docs/guides/compaction`
- Anthropic "Managing context" — context editing + memory tool, 100-turn 웹서치 84% 토큰 절감 — `https://claude.com/blog/context-management`

### (c) `no_compression` ↔ Gemini 1.5 Pro "long context, no compaction" design point + Cognition "single-threaded linear agent"
- Wikipedia Gemini 1.5 Pro 1M 토큰 — "압축 없이 모델 능력에 의존" — `https://en.wikipedia.org/wiki/Gemini_(chatbot)`
- Cognition "Don't Build Multi-Agents" — single-threaded + compression model 대신 압축을 압축 트레이드오프 — `https://cognition.ai/blog/dont-build-multi-agents`
- (first-party Google caching docs 미수집, axis 04 unverified 항목)

### (d) `tool_result_truncated` ↔ Anthropic "tool result clearing" + Contextual Retrieval chunk 압축
- Anthropic "One of the safest lightest touch forms of compaction is tool result clearing" — `https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents`
- Anthropic Contextual Retrieval — 50–100 토큰 chunk context prepend, retrieval failure 49%↓ — `https://www.anthropic.com/news/contextual-retrieval`
- variant (d)의 head+tail truncation은 (b) 의 tool result clearing 의 per-call 버전

> Note: Cognition 의 compression sub-agent 와 Anthropic Managed Agents `getEvents()` (`https://www.anthropic.com/engineering/managed-agents`) 는 lineage에서 비가역 압축을 *가역 조회*로 푸는 패턴 — variant (b)의 가역성 옵션으로 활용 가능 (post-Q1 확장).

---

## 5. Expected Measurable Differences

**A priori hypothesis** — 4개 metric × 4개 variant. 부호는 baseline (a) 대비 상대값.

| metric | (a) context_full | (b) compaction_on | (c) no_compression | (d) tool_result_truncated |
|---|---|---|---|---|
| **input tokens / turn** | baseline (참조점) | ~ (평균 비슷, 단 압축 직후 ↓, 압축 임계 직전 ↑) | ~ baseline (차이 없음) | ↓ (tool_result 가 ~10–30% 차지 시 10–30% 절감) |
| **output tokens / turn** | baseline | ~ baseline (답변 동일 기대) | ~ baseline | ~ baseline or ↓ (잘린 tool output 참조 시 추측성 답변 줄어듦) |
| **answer quality (정확도)** | baseline | ~ (Anthropic 84% 토큰 절감하면서 +39% 성능 보고 — `https://claude.com/blog/context-management`; 작업 의존) | ~ for short task, ↓ for long task (fabrication threshold) | ↓ for tasks needing tool detail, ~ for navigation-only tasks |
| **KV-cache hit rate (per turn)** | ↑↑ (안정 prefix 가장 김) | ↓ (compaction event 마다 cache invalidate; 재-warm 비용) | ↑↑ (a와 동일) | ↑ (tool_result 가 짧아져 stable region 길어짐) |
| **latency (TTFT)** | baseline | ↓ per-token (압축 후 input 짧음), ↑ during compaction call | ↑ (긴 input → longer prefilling) | ↓ per-turn (input 짧음) |
| **latency (total session)** | baseline | ↓ (Anthropic 보고 — 토큰 84%↓이면 누적 latency도 ↓) | ↑↑ (long session 에서 누적) | ↓ (tool_result 누적 절감) |

**Key predicted patterns**:
- (a) vs (c): short task 에선 동등, long task 에선 (c)가 단조 증가 → (c)는 압축의 "필요성"을 입증하는 counterfactual
- (b) vs (a): 압축 event 직후 1 turn cache miss + 추가 compaction call latency → spike. 이후 cache re-warm → (a)와 동등 또는 우위
- (d) vs (b): 둘 다 mutation 이지만 (b)는 sparse/event-driven, (d)는 per-tool-call → (d)의 cache hit rate 가 더 안정적이지만 answer quality 손실 가능성 더 큼
- (d) vs (a): (d)가 cache hit 측면에서 (a) 를 능가할 수 있음 — `tool_result` 가 cache boundary 뒤쪽에 있어 짧아질수록 stable region 비중 ↑

---

## 6. Edge Cases & Risks

### 6.1 Variants collapse 위험 (2 variant → 1)

| 위험 | 발생 조건 | mitigation |
|---|---|---|
| (a) ≡ (c) | 압축 임계(50%) 에 도달하지 않는 짧은 task — `compaction_on` 가 compaction 발화 안 함 → (a)와 trace 동등 | task 최소 길이를 30 turn 이상 또는 누적 input ≥ 50K 토큰 으로 강제 |
| (b) ≡ (d) | task 가 tool_result 거의 안 씀 (예: 순수 Q&A) — truncation 도 compaction 도 trigger 안 됨 | task 선정 시 ≥ 10개 tool call 강제 |
| (a) ≡ (c) ≡ (d) | task 가 system prompt 만으로 답 가능 (tool call 도 multi-turn 도 없음) | 가장 작은 viable task 라도 ≥ 5 turn + ≥ 3 tool result 강제 |
| 압축 모델 동일성 가정 | (b)의 auxiliary summarizer 가 main model 과 같으면 "compaction effect" 와 "context rot effect" 가 분리 불가 | 별도 cheaper model (예: Haiku) 을 compression model 로 사용 — Anthropic Contextual Retrieval 의 Haiku 컨텍스트처화 패턴 차용 (`https://www.anthropic.com/news/contextual-retrieval`) |

### 6.2 Measurement noise 위험

- **Cache warm-up vs cold**: 첫 turn vs 10번째 turn 의 cache hit rate 가 본질적으로 다름 → per-turn 측정 + 세션 평균 둘 다 기록
- **Temperature / non-determinism**: 동일 variant 동일 task 의 정답이 stochastic → N≥5 trials, mean ± std 기록. judge 모델 사용 시 judge 도 stochastic → 동일 judge seed 또는 2-judge ensemble
- **Tool execution latency 가 latency metric 에 섞임**: variant (d)는 tool 자체는 안 자르지만 결과 mutation 시간이 추가 → variant latency 비교 시 `tool.exec_time` 분리
- **Provider A/B 차이**: Anthropic vs OpenAI 의 cache semantics 가 다름 (5m TTL vs 30m TTL, 1.25× write vs 1.25× write) → 동일 provider 에서만 cross-variant 비교, cross-provider 는 Q2 에서

### 6.3 구현 난이도 (가장 어려운 것부터)

1. **`compaction_on` (b) 의 lineage-reversible 압축** — 원본 메시지를 lineage log에 보존하면서 compaction call 의 opaque output 과 양방향 매핑하는 schema 설계가 필요. Anthropic Managed Agents `getEvents()` (`https://www.anthropic.com/engineering/managed-agents`) 와 Letta MemFS (`https://docs.letta.com/concepts/memfs`) 가 reference architecture. **단순 in-memory list 로 시작해도 counterfactual replay 가 가능**하지만, 비가역성 보장이 약해짐 — 첫 사이클에서는 lineage store + compaction event marker 로 시작.
2. **`no_compression` (c) 의 인터셉터** — 압축이 일어나는 모든 path 를 harness 가 intercept. sub-agent 의 internal compaction 도 막아야 함 → 가장 invasive 한 variant. **첫 task 가 짧으면 (c) ≡ (a)** 이므로 후순위로 미뤄도 무방.
3. **`tool_result_truncated` (d) 의 truncation 정책** — head/tail vs middle, fixed-char vs fixed-token, 이미지/pdf tool result 처리 등. 결정 1개당 측정 가능한 sub-variant 가 추가됨 → 첫 사이클은 `head 500 + tail 500` 고정.
4. **`context_full` (a) 의 baseline 작성** — 가장 단순해 보이지만, append-only invariant 를 강제하는 hook / gate 구현이 (예: Aider 의 keepalive ping) 시스템 전체에 깔려야 함.

### 6.4 Counterfactual replay 의 "동일성" 정의

counterfactual 이 의미를 가지려면 task input + system prompt + tool spec + (모델 id, temperature) 가 정확히 같아야 한다. 4개 variant 모두 위 4개를 동일하게 고정하고, **메시지 lifecycle 만 다르게** 한다. 변동 가능 부분: cache state (session 시작 시 cold), sub-agent internal state (불가시), network latency (recorded but not controlled).

---

## 부록 — 한 줄 요약

> **Q1 = "동일 task, 4가지 메시지 lifecycle, 4가지 측정이 가능한가"**.
> (a) append-only / (b) sparse compaction / (c) never-compress / (d) per-tool truncation.
> 모든 variant가 (a)를 baseline 으로 diff 가능하도록 design. cache hit, answer quality, latency, token 의 4차원에서 비교.
> 가장 작은 viable task = ≥30 turn, ≥10 tool result, ≥50K 누적 input token — 그래야 4개 variant가 collapse 하지 않음.

---

## References (URLs cited above)

- Claude Code best practices — `https://code.claude.com/docs/en/best-practices`
- Aider caching — `https://aider.chat/docs/usage/caching.html`
- Manus context engineering — `https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus`
- Manus Wide Research — `https://manus.im/blog/manus-wide-research-solve-context-problem`
- Anthropic Effective Context Engineering — `https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents`
- Anthropic Managing context — `https://claude.com/blog/context-management`
- Anthropic Contextual Retrieval — `https://www.anthropic.com/news/contextual-retrieval`
- Anthropic Multi-Agent Research — `https://www.anthropic.com/engineering/multi-agent-research-system`
- Anthropic Managed Agents — `https://www.anthropic.com/engineering/managed-agents`
- Anthropic Tool Use docs — `https://docs.anthropic.com/en/docs/tool-use`
- OpenAI Compaction guide — `https://platform.openai.com/docs/guides/compaction`
- OpenAI Skills guide — `https://developers.openai.com/api/docs/guides/tools-skills`
- Cognition Don't Build Multi-Agents — `https://cognition.ai/blog/dont-build-multi-agents`
- Letta memory & dreaming — `https://docs.letta.com/configuration/memory`
- Letta MemFS — `https://docs.letta.com/concepts/memfs`
- MCP architecture — `https://modelcontextprotocol.io/docs/learn/architecture`
- Gemini (Wikipedia, first-party docs 미수집) — `https://en.wikipedia.org/wiki/Gemini_(chatbot)`
