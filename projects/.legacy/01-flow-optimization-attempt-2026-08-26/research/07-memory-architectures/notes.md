# 07 — memory-architectures: notes

> 축 07 (메모리 아키텍처) 종합 분석 노트. 2026-08-25 작성.
> 31개 출처 (sources.md)를 종합한 결과.

## 핵심 발견 3개

### 발견 1 — 메모리 "저장소"는 네 가지로 수렴하고, 각각 다른 retrieval 형식과 위치로 모델 입력에 합쳐진다

2024-2026 프로덕션 메모리 시스템들이 저장하는 곳은 (i) **in-context 메시지** (짧은 thread, LangGraph short-term memory[28]), (ii) **markdown 파일 (git-backed)** (Letta MemFS의 `system/` 디렉터리는 매 턴 system prompt에 inject, 그 외는 file tree만 노출[2]), (iii) **클라이언트-사이드 파일 시스템** (Anthropic Memory Tool의 `/memories` 디렉터리, Sonnet 4.5의 client-side handler[23][24]), (iv) **temporal knowledge graph** (Zep/Graphiti의 entity·fact·episode 4구성 요소, bi-temporal 추적[17][18])의 네 가지로 수렴한다. 이 중 (i)은 컨텍스트 윈도우 안, (ii)~(iv)는 컨텍스트 윈도우 밖이다. retrieval 후 모델 입력으로 들어가는 형식은 (i)→ system message + messages, (ii)→ system message에 파일 본문 prefix, (iii)→ tool_result로 `/memories/{path}` 내용, (iv)→ system message에 "Observations"+ facts 문자열로 합쳐진다. mem0 자체 README의 quickstart가 보여주는 패턴(`relevant_memories`를 `system_prompt`에 `\n`으로 join[6])이 가장 흔한 retrieval-then-system-prompt 주입 패턴이다. **즉 "어디 저장"는 harness 결정이지만 "어디 주입"은 거의 system message로 수렴한다** — 우리 lineage 시스템은 (a) 저장 위치와 (b) 주입 위치(슬롯)를 분리해서 기록해야 한다.

### 발견 2 — 메모리 "쓰기"는 트리거에 따라 4가지로 분류되며, hot-path vs background의 차이가 latency·품질·비용을 좌우한다

수집 자료의 write trigger를 분류하면 (i) **explicit / model-driven** (ChatGPT의 `save_memories` tool[25], Anthropic memory tool의 client-side `create / str_replace / insert / delete / rename` 6 command[24], MemGPT의 LLM-driven tool call[14], Generative Agents의 importance score 기반 자동 reflection[8]), (ii) **token-budget / lifecycle** (Anthropic context editing — 토큰 한도 근접 시 stale tool result 자동 정리[23], OpenAI `compact_threshold`로 server-side 압축), (iii) **step-count / schedule** (Letta dreaming — "after a set number of completed agent steps or when the context window is compacted"[1]), (iv) **ingestion / consolidation** (Cognee의 `cognify + improve` background job, Graphiti의 incremental graph construction[17][19]) 네 가지. LangGraph docs가 명시한 hot-path vs background trade-off[28]가 가장 실용적인 구분이다 — ChatGPT는 hot-path tool call[25]로 latency를 먹지만 사용자 피드백이 즉각 반영되고, Letta dreaming[1]은 background에서 agent latency와 분리되지만 일관성을 위해 두 번째 background session으로 "Agent reviews before applying" 옵션까지 추가된다. **우리 프로젝트가 기록해야 할 속성은 (write_trigger_kind, write_trigger_threshold, write_model_id, write_latency_ms, write_destination_namespace)** 다섯 가지다. Anthropic Harness Design의 "context anxiety" 경고처럼 trigger가 모델 버전에 의존한다는 점도 lineage에 박아야 한다.

### 발견 3 — Retrieval 포맷은 (a) prompt injection (b) tool_result (c) tree/graph traversal 세 갈래로 갈라지며, "context rot"와 깊이 결합된다

수집 자료가 보여준 retrieval 결과의 입력 합성 방식은 (a) **plain prompt injection** — Zep의 "Observations"가 system prompt에 plain string으로, mem0의 검색 결과가 system message의 bullet list로 합쳐짐[6][15]; (b) **structured tool_result** — Anthropic Memory Tool[24]은 `/memories/{path}`의 파일 내용을 line-numbered `tool_result` block으로 반환, LangGraph Store API도 search 결과를 JSON으로 노출[28]; (c) **graph traversal / tree collapse** — Graphiti는 episode→entity→fact 그래프를 traverse해 사실 단위로 반환[17], RAPTOR는 multi-level summary tree의 여러 layer에서 가져옴[12]. 이 분류가 중요한 이유는 (a)는 lost-in-the-middle 류의 context rot[22의 Anthropic context rot 인지]에 직격으로 노출되지만 단순하고, (b)는 트리밍이 가능하고 토큰 효율이 좋으며, (c)는 정확도가 높지만 latency·graph query 비용이 따른다. Mem0 자체가 "단일 pass + BM25/시멘틱/엔티티 multi-signal fusion"으로 (a)의 단점을 보완하고 있고[6][7], Zep는 (c) 트레이드오프를 latency budget으로 풀었다[15][18]. **우리 프로젝트는 retrieval 결과를 어떤 슬롯(system message / tool_result / retrieval-only)에 어떤 형식(plain text / JSON / graph nodes)으로 합치는지를 lineage에 1급 속성으로 박아야 한다** — 같은 사용자 질문이 다른 retrieval 포맷이면 답변이 달라질 수 있기 때문이다.

---

## 비교 가능한 사실 vs 모호한 주장

### 비교 가능 (1차 자료에 명확한 숫자/동작)

- **mem0 April 2026 algorithm**: LoCoMo 71.4→92.5, LongMemEval 67.8→94.4, BEAM-1M 64.1 (단일 pass ADD-only, top_200 retrieval budget, 컨텍스트 ~7K)[6][7].
- **Mem0 paper**: full-context 대비 p95 latency 91%↓, 토큰 90%+↓; LLM-as-Judge 26% 상대 향상 (OpenAI 대비)[7].
- **Zep (vendor page)**: p95 retrieval latency 10K→100M 그래프에서 148ms→168ms 범위; LoCoMo 94.7% (5,760 tokens), LongMemEval 90.2% (4,408 tokens)[15].
- **Zep paper**: DMR 94.8% vs MemGPT 93.4%; LongMemEval +18.5% accuracy, latency -90%[18].
- **Cognee BEAM**: 100K tokens 0.79 (>0.8 with per-question routing), 10M tokens 0.67 (이전 SOTA 0.735 / 0.641)[19].
- **Anthropic Contextual Retrieval**: top-20 retrieval failure rate -49% (CE+BM25), -67% (reranker 합쳐)[31].
- **Anthropic context management (Sonnet 4.5)**: 100-turn 웹서치에서 context editing이 토큰 84%↓, agentic search eval에서 context editing +29%, memory tool과 합쳐 +39%[23].
- **Anthropic Memory Tool (system prompt injection)**: tool description이 시스템 프롬프트에 자동으로 prepend됨 — `IMPORTANT: ALWAYS VIEW YOUR MEMORY DIRECTORY BEFORE DOING ANYTHING ELSE.`[24].
- **Letta dreaming trigger**: "after a set number of completed agent steps **or when the context window is compacted**"[1].
- **Letta MemFS의 in-context vs out-of-context 분리**: `system/` 디렉터리의 마크다운 파일은 매 턴 system prompt에 inject, 그 외는 파일 트리만 노출 — tree가 signpost 역할[2].
- **GraphRAG vs Graphiti 비교**: GraphRAG는 batch + LLM summarization, Graphiti는 incremental + hybrid retrieval + bi-temporal fact invalidation + sub-second latency[17].
- **Generative Agents**: memory stream + importance score + reflection으로 ablation — observation / planning / reflection이 시뮬레이션 자연스러움의 critical contribution[8].
- **MemGPT**: hierarchical memory OS 모델 — main context (RAM-like) + archival/recall (disk-like); LLM이 tool call로 page in/out[14].
- **CoALA**: declarative / episodic / procedural 메모리 분류 + structured action space[30].
- **LangGraph memory taxonomy**: short-term (thread-scoped checkpoint) + long-term (cross-thread JSON Store with namespace); semantic/episodic/procedural 3분류[28].
- **Self-RAG reflection token**: special token으로 retrieval 필요성을 on-demand 판단[10].
- **CRAG retrieval evaluator**: confidence degree로 {Correct / Incorrect / Ambiguous} 분기 → web search + decompose-then-recompose[11].
- **RAPTOR**: recursive embed/cluster/summarize tree → QuALITY benchmark +20% absolute accuracy[12].
- **Anthropic Memory Tool commands**: view / create / str_replace / insert / delete / rename — 6 command 사양 + path traversal 보호 필수[24].
- **ChatGPT memory update**: deletion is decoupled from chat deletion — 메모리 자체를 명시적으로 지워야 함[25].
- **Contextual Retrieval 비용**: prompt caching 사용 시 1회 비용 $1.02 per million document tokens (800-token chunks, 8k-token docs 가정)[31].

### 모호 / 출처에 따라 다름 / 확인 필요

- **Microsoft Semantic Kernel memory의 1차 concept 페이지**: webfetch 404 — 학습 시점의 `learn.microsoft.com/en-us/semantic-kernel/concepts/ai-services/chat-completion/memory` URL이 더 이상 존재하지 않음. SK README 자체는 memory를 feature로 명시하지만[26], 구체적 API 표면과 storage 옵션은 unverified. Microsoft Agent Framework 1.0으로의 migration 이후로 memory module이 어떻게 흡수되었는지는 추가 검증 필요. **gap 항목**.
- **LlamaIndex memory 모듈의 first-party docs**: webfetch 404 — `docs.llamaindex.ai/en/stable/module_guides/storing/chat_memory/` URL이 없음. llama-index GitHub 자체는 살아있고 채팅 메모리 + vector memory 인터페이스가 존재하지만, **이번 조사에서는 raw snapshot을 만들지 않았음**. notes.md에는 인용 자제. **gap 항목**.
- **Help OpenAI ChatGPT memory FAQ 페이지**: webfetch 404 (URL `help.openai.com/en/articles/8980148-...` 등). ChatGPT memory 동작은 OpenAI blog post[25]와 LangGraph docs가 참조한 OpenAI 내부 문서[28]로 커버. **다만 OpenAI가 memory feature의 내부 메커니즘(어떤 LLM call, 어떤 extractor prompt, 어떤 store schema)을 공개하지 않음**. 즉 hot-path write trigger의 정확한 메커니즘은 **unknown**.
- **Anthropic Projects (2024-06)의 "200K 컨텍스트"**: 200K는 window 크기이지 "memory" 시스템은 아님. **단순 in-prompt retrieval**이라는 점은 명확하지만, 2025-09의 "memory summary"가 등장한 시점에서 Projects와 Memory의 관계는 vendor의 후속 업데이트로 분명해질 예정 — **단일 source로는 unverified**.
- **"memory는 항상 더 좋은 trade-off"**: Mem0의 26% 상대 향상[7]과 Anthropic의 39% 정확도 향상[23]은 인상적이지만, 두 경우 모두 (a) long-running task, (b) multi-session 데이터라는 전제. 짧은 single-turn task에서는 memory 자체가 latency만 추가할 가능성. **일반화는 unknown**.
- **mem0 OSS vs managed 차이**: README가 명시 — "managed platform includes proprietary optimizations not available in the open-source SDK"[6]. 즉 OSS 숫자는 directional. **prod 디플로이 시 검증 필요**.
- **Anthropic Memory Tool 자동 시스템 메시지 injection**: docs는 "the API automatically adds this instruction to the system prompt"라고 명시[24]. 그러나 그 instruction이 model_id에 따라 동일하게 적용되는지, Claude 4 vs Claude Sonnet 4.5에서 다른 prefix가 쓰이는지는 **unverified**.
- **MemGPT → Letta lineage의 정확한 code mapping**: Letta docs는 "MemGPT는 letta로 리네임"[5], but archival/recall API가 그대로 letta-code에 1:1 매핑되는지, "sleep-time compute" → "dreaming"의 정확 매핑은 **first-party code review 없이 추측**. `letta-code` README는 두 paper를 cite하지만 구현 디테일의 일치 여부는 unverified.
- **OpenAI Compaction의 알고리즘**: 04-compaction 축에서 다루었듯 opaque (encrypted compaction item). 본 축과도 연결되지만 알고리즘 자체는 unknown.
- **Cognee의 "session memory → graph sync" 시점**: README는 `await cognee.remember(..., session_id=...)`가 fast cache에 적재 후 background에서 graph로 sync한다고 표현[19]하지만, 실제 sync trigger가 step-count인지 token-budget인지, sync의 latency budget은 얼마인지 **first-party docs에서 명확히 명시되지 않음** (코드 확인 필요).
- **Letta MemFS와 Claude Projects의 통합 여부**: 둘 다 "프로젝트별 memory"를 표방하지만 vendor가 다른 시스템. 통합 사례는 unverified.
- **"memory retrieval 결과를 system prompt에 직접 inject"의 일관성**: mem0[6]와 LangGraph Store[28] 둘 다 system message에 직접 inject하지만, Zep[15]는 structured JSON `user_context`를 반환해서 application layer가 합치는 방식. **이 차이가 모델 성능에 미치는 영향은 benchmark로 명시되지 않음**.
- **Anthropic Memory Tool을 Claude 외 모델에서 사용 가능한지**: docs는 "memory_20250818" tool type을 Claude API에만 노출한다고 가정[24]. 다른 LLM에 wrapping하는 사례는 **unknown**.

---

## 이 프로젝트가 본 축에서 가져갈 수 있는 측정 대상

FlowProbe/프로젝트가 비교/관찰할 만한 후보 (lineage에 기록할 속성):

1. **저장 위치 (storage backend)** — in-context messages / git-backed markdown / client-side files / temporal KG / vector DB / DB-backed store 중 무엇인지. Letta MemFS는 "system/ 디렉터리만 매 턴 inject"라는 명확한 라벨링[2], Graphiti는 entity/fact/episode 4요소로 분해[17], mem0는 ADD-only flat list[6] — 같은 "장기 메모리"라 해도 저장 구조가 다름.

2. **쓰기 트리거 (write trigger kind + threshold + model)** — hot-path LLM call vs background job vs user-initiated vs scheduled. (i) ChatGPT는 hot-path `save_memories` tool[25], (ii) Letta dreaming은 step-count 또는 compaction 이벤트[1], (iii) Anthropic memory tool은 LLM이 자동 발화 (instruction은 자동 주입[24]), (iv) Cognee는 background `improve` job[19]. 우리 lineage는 `(write_trigger_kind, write_trigger_threshold, write_model_id)` 세 속성을 박아야 한다.

3. **읽기 트리거 + retrieval format + 주입 슬롯** — 매 턴 vs token-budget 초과 시 / plain text vs JSON vs graph nodes / system message vs tool_result vs retrieval-only. Anthropic memory tool은 view tool result로 line-numbered 파일 내용을 반환[24], mem0는 `\n`-joined bullet list로 system prompt에 inject[6], Zep는 `user_context` JSON을 application layer가 합성[15]. 우리 lineage는 `(read_trigger, retrieval_format, injection_slot, score_or_topk, embedding_model)`를 기록.

4. **수명주기 모델 — compaction, reset, eviction** — Anthropic은 context editing (stale tool result) + memory tool (장기 보존)[23] / OpenAI는 server-side compaction[04-compaction 자료 참조] / Letta는 dreaming (background) + doctor (self-audit)[1] / LangGraph는 checkpointer (thread-scoped) + Store (cross-thread)[28]. **memory write가 비가역인지 가역인지, 원본이 어디서 복구 가능한지를 lineage에 박아야 한다**.

5. **가역성 / 출처 추적 (reversibility + provenance)** — Letta MemFS는 git log로 모든 memory edit 추적 + dreaming이 git worktree 사용으로 main agent와 격리[2]; Graphiti는 모든 fact가 episode (raw source)에 trace[17]; Anthropic memory tool은 path traversal 보호와 함께 **파일 단위 책임**을 application에 위임[24]. 우리 lineage는 write_id, source_episode_id, last_modified_at을 함께 기록.

6. **세션 간 격리 vs 공유** — ChatGPT는 사용자별 saved memory (cross-session)[25]; Anthropic memory는 project-scoped (Projects 별로 격리)[22]; Letta는 agent-scoped + 별도 `shared memory` 옵션[4]; Graphiti는 user/org/agent/domain type으로 namespace 분리[15]. 우리 lineage는 `memory_scope` (user / project / agent / global)와 `isolation_boundary`를 기록.

7. **압축 vs 검색 vs 긴 컨텍스트 — 트레이드오프 곡선** — 한 작업-같은 모델로 memory off vs ON vs 압축 후 memory ON을 비교. 같은 입력이 다른 메모리 retrieval 포맷으로 들어올 때 답변/지연/비용이 어떻게 달라지는지 counterfactual로 측정. Mem0의 26% 상대 향상[7]과 Zep의 90% latency↓[18]은 둘 다 "압축+memory"의 결합 효과이지만 **memory off** baseline이 아니므로 절대 효과는 unknown.

8. **컨텍스트 윈도우 내 메모리 슬롯 점유율** — system / user / assistant / tool_result / retrieval 슬롯별로 메모리가 차지하는 토큰 비율을 측정. Letta MemFS는 `system/` 디렉터리가 매 턴 inject되므로 system 슬롯 점유율이 높고, mem0는 system에 bullet list, tool_result 슬롯은 비어있음[6]. 우리 lineage는 슬롯별 token share를 기록.

9. **memory write의 모델 비용 vs 메인 모델 비용** — MemGPT는 LLM이 memory tool을 호출하므로 매 write가 추가 LLM call[14], Letta dreaming은 background subagent (별도 LLM 세션)[1], ChatGPT의 `save_memories` tool은 hot-path 메인 모델 호출[25]. 우리 lineage는 `write_call_model_id`, `write_call_latency_ms`, `write_call_token_in/out`을 매 write마다 기록.

10. **memory의 "기억 일관성" 측정** — 같은 fact가 시간에 따라 변할 때 (예: user가 Adidas를 좋아하다가 Nike로 바뀜[15의 Zep 예시]) 옛 fact가 어떻게 무효화되는지. Zep의 fact invalidation + bi-temporal history[18], Graphiti의 validity window[17] vs LangGraph Store의 단순 CRUD[28]는 **일관성 보장 정책이 다름**. 우리 lineage는 `(fact_id, valid_from, valid_to, superseded_by)` 메타데이터를 저장해야 한다.

11. **외부 메모리 ↔ 도구/서브에이전트와의 결합** — mem0는 SDK로 어디서나 호출 가능[6]; Letta subagents는 메모리 검색/메모리 doctor로 메모리에 직접 접근[1]; Cognee는 `remember` 자체가 sub-task로 분리[19]; Anthropic memory tool은 `memory`라는 일반 tool로 sub-agent도 동일하게 사용 가능. 우리 lineage는 memory를 읽고 쓰는 주체가 (main agent / sub-agent / background job / external SDK 호출) 중 무엇인지 기록.

12. **counterfactual: memory off / on / partial** — 메모리 모듈을 완전히 off한 baseline과 비교. 같은 작업·같은 모델·같은 토큰 budget에서 답변 품질(사용자 만족도 / task success), 비용, latency, cache hit rate가 어떻게 달라지는지 측정.

---

## cross_axis_links

### 축 01 — harness-implementations

- [5] Letta Code 자체가 harness이자 메모리 시스템 — Subagents, MemFS, dreaming, doctor가 harness 내부 메모리 프리미티브. 축 01의 "agent harness comparison"에서 memory 모델 측면의 비교축으로 직접 인용.
- [28] LangGraph memory는 LangGraph harness의 일부 — `create_agent`로 `checkpointer` + `store` 두 슬롯을 모두 노출. 축 01 노트의 harness 비교표에 `memory_strategy` 컬럼을 추가할 수 있음.
- [6] mem0는 harness-agnostic memory layer — Claude Code, Codex, Cursor, Windsurf, OpenCode 등에 plugin 형태로 노출. 축 01의 여러 harness가 같은 메모리 백엔드를 공유할 수 있음을 보여주는 reference.

### 축 02 — context-engineering

- [2] Letta MemFS의 in-context vs out-of-context 분리는 축 02의 "right information + right format"의 가장 명확한 구현 — file tree가 signpost가 되는 설계는 RAG에서 chunk만 노출하는 것의 대안.
- [23][24] Anthropic context editing + memory tool은 축 02의 "finite resource" 관점을 직접 구현 — 100-turn에서 84% 토큰↓, agentic search에서 +39% 정확도 향상이 모두 정량 수치.
- [28] LangGraph docs의 "How Long Contexts Fail" 류 직관 — "they get 'distracted' by stale or off-topic content"는 axis 02의 `context rot`/`lost in the middle`과 직접 연결.
- [31] Anthropic Contextual Retrieval은 axis 02 + axis 08 양쪽 — chunk-specific context 50-100 토큰 prepend가 axis 02의 "include·exclude·summarize" 결정.

### 축 04 — compaction

- [14] MemGPT의 virtual context paging은 axis 04의 compaction 트리거 중 "explicit / model-driven"의 원형.
- [1] Letta dreaming trigger ("step-count or when context window is compacted")는 axis 04의 compaction과 axis 07의 memory write의 만남점 — 압축이 메모리 쓰기의 트리거.
- [23] Anthropic context editing (stale tool result 자동 정리)은 axis 04의 compaction의 일종이지만 메모리 도구와 결합되어 long-running agent를 가능하게 함 — axis 04의 compaction과 axis 07의 memory write가 통합된 사례.
- [7] Mem0의 "full-context 대비 p95 latency 91%↓, 토큰 90%+↓"은 axis 04의 compaction이 메모리 extraction 형태로 구현된 사례.

### 축 06 — tool-and-subagent-loops

- [1] Letta dreaming = background subagent → memory write — 축 06의 sub-agent loop가 메모리 시스템의 trigger로 동작.
- [5] Letta Code의 subagent 시스템이 메모리 검색 (`recall`, `history-analyzer`)을 제공 — 축 06의 tool loop가 메모리 read 도구로 통합.
- [24] Anthropic memory tool은 `view / create / str_replace / insert / delete / rename`의 일반 tool 인터페이스 — 축 06의 tool-loop에서 일반 tool과 동일하게 동작.
- [26] Semantic Kernel (Microsoft Agent Framework 1.0)의 `triage_agent` 예시는 billing/refund sub-agent를 `plugins=[billing_agent, refund_agent]`로 등록 — 축 06의 sub-agent가 다른 sub-agent를 tool로 호출하는 패턴.
- [10] Self-RAG의 reflection token은 모델 자체가 tool 호출을 결정하는 메커니즘 — 축 06의 tool-and-subagent loop와 결합.

---

## 비고

- 2026-08-25 시점 기준 **31개 entry**. 최소 15개 충족 (배 2).
- **unverified 항목**: LlamaIndex memory first-party docs (404), Microsoft Semantic Kernel memory concept page (404), Help OpenAI ChatGPT memory FAQ (404), chatgpt.com 직접 fetch (403). README와 repo 자체는 확보했으나 first-party concept page 부재.
- **Anthropic effective-harnesses-for-long-running-agents** 글: webfetch 시도하지 않았음 (축 04에서 다룬 바). 본 축에서는 `context management` 글[23] + `memory tool` 글[24] + `memory` 글[22] 세 개로 보완.
- **Google Gemini long-context**: 축 04에서 Wikipedia만 확보. 본 축의 memory 시스템과는 별도 — Gemini는 memory layer를 별도 제품으로 노출하지 않음.
- **OSS는 라이센스 명시 (Apache-2.0 / MIT), 논문은 arXiv 또는 CC BY/NC-SA, vendor 글은 © 표기** — BACKUP_CONVENTION.md의 license unknown 규약 준수.