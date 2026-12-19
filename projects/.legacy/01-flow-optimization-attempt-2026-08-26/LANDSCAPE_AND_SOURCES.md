# LANDSCAPE_FINDINGS — 데이터·프롬프트 흐름 최적화

> 12개 축 × 평균 ~23개 자료 = **총 275개 entry**의 1차 백업이 끝난 뒤의 통합 시야.
> 원문 URL과 raw 스냅샷은 각 축의 `sources.md` / `raw/`에. 이 문서는 그 위에 놓인 추상화.

---

## 0. Executive summary (한 단락)

2024~2026의 AI 하네스는 모두 **6개 레이어의 부분집합**으로 컨텍스트를 합성한다 — (1) 영속 시스템 프롬프트, (2) 요청 시 로드되는 컨텍스트, (3) 서브에이전트/격리 윈도우, (4) 도구 명세, (5) 결정적 후크/게이트, (6) 자동 압축. 이 6축은 본 프로젝트의 분석 언어로 고정된다. 통합 결과 가장 일관되게 강조된 **단일 최적화 표적**은 KV-cache 적중률이며 (Manus, Aider, Cursor, Anthropic이 모두 1순위로 지목), 두 번째로 **컨텍스트 품질 ≠ 답변 품질**이다 (Anthropic eval 가이드가 명시). 가장 표준화되지 않은 영역은 **counterfactual replay**와 **lineage**이며, 본 프로젝트의 차별화 지점이 여기 있다.

---

## 1. Cross-cutting themes (축을 가로지르는 패턴)

### 1.1 KV-cache hit rate is the #1 production metric (축 01, 05, 09, 11)
- Manus (축01 #28): "the KV-cache hit rate is the single most important metric for a production-stage AI agent" — input/output 토큰 비율 ~100:1, Sonnet에서 cache read $0.30 vs uncached $3/MTok → **10x 비용 격차**.
- Aider (축01 #10): cacheable 영역을 시스템 프롬프트 / `--read` 파일 / repo map / 편집 파일로 명시적으로 정의. `--cache-keepalive-pings`로 캐시 수명 연장.
- Anthropic (축05): 4개 cache breakpoint, 5m/1h TTL, `*_changed` cache-miss reason 4종 (autre findings: tools→system→messages 무효화 계층).
- vLLM (축05): `parent_hash + block_tokens + extras` 해시 함수 + `cache_salt`로 멀티테넌트 격리.
- MCP (축11): `ttlMs` / `cacheScope`로 도구 결과의 캐시 가능 범위를 선언.

→ 본 프로젝트의 cache hit rate 측정에는 stable prefix 길이, volatile suffix 길이, prefix hash 안정성, JSON 직렬화 결정성, cache breakpoint 위치가 모두 들어가야 한다.

### 1.2 Append-only invariant — 컨텍스트를 절대 수정/삭제하지 않는다 (축 01, 04, 12)
- Manus (축01 #28): "단 한 토큰의 차이도 캐시를 무효화" → timestamp, JSON key 순서, prefix 수정 모두 금지.
- Aider caching doc (축01 #10): append-only가 cacheable 영역 정의의 전제.
- Anthropic Effective context engineering (축02, 04): compaction을 "메모리 페이지 교체"의 비가역 변환으로 모델링 → 원본은 외부화.
- Anthropic Harness design for long-running apps (축12): 컴팩션 = "context anxiety"를 다루는 명시적 trigger.

→ 본 프로젝트는 "append-only 위반 횟수"와 "변환(요약/잘림/마스킹)의 가역성"을 모두 측정해야 한다.

### 1.3 Tool spec position = cache boundary (축 01, 06, 11)
- Manus (축01 #28): "도구 정의는 prefix 근처" — 동적 tool loading을 거부하고 logit masking 사용.
- Claude Tool Use docs (축06): 도구 사용 시 시스템 프롬프트에 264~804 토큰 자동 추가 → 도구 set 변동 = prefix 변동 = cache miss.
- MCP Architecture (축11): 도구 명세는 discovery → tool list → tool call → notification 흐름의 1단계로 캐시 가능 영역 선언.
- Claude Agent Skills API (축11): Skills 메타데이터가 **system prompt**에 injection됨 (Level 1 ~100/Skill, Level 2 <5k, Level 3 free until accessed).
- OpenAI MCP/Connectors guide (축11): 동일한 metadata가 **user prompt**에 injection됨 → **vendor 간 위치 차이가 cache stability에 직격**.

→ 본 프로젝트는 Skills/metadata가 system과 user 중 어디에 inject되는지 vendor별 매트릭스를 만들어야 한다.

### 1.4 Compaction is now first-party documented (축 02, 04, 12)
- Anthropic (축02, 04): Effective context engineering 시리즈 + Harness design + Scaling Managed Agents + Managed Agents 컴팩션. Sonnet 4.6 demo로 자동 정리/영속 데모.
- OpenAI (축04, 12): Compaction docs + Conversation state API + `compact_threshold` 트리거 + encrypted opaque compaction item + `previous_response_id` + WebSocket lane fork.
- Letta (축07): MemFS로 system/ 디렉터리 = in-context, 그 외 = out-of-context 분리.

→ 압축 트리거(token threshold / time / explicit), 단위(turn / window / token), 가역성(opaque vs 원본 외부화)을 vendor 매트릭스로 만들 가치.

### 1.5 Context quality ≠ answer quality (축 02, 10)
- Anthropic "Define success criteria" (축10 #19): 평가 카테고리를 Relevance/coherence와 **"Context utilization"**을 분리.
- NIAH v2 (축10 #4): byte-identical context reconstruction으로 lineage + counterfactual friendly.
- AlpacaEval 2.0 LC (축10 #9): judge bias를 7개 메트릭으로 공개 — 우리는 이 disclosure 템플릿을 차용해야.
- Chroma Context Rot (축02 #11): 18개 LLM 정량 실험 → 단순 작업에서도 컨텍스트 증가가 비균일 성능 저하.

→ 본 프로젝트는 "answer quality" 벤치마크(SWE-bench, MT-Bench)와 별개로 **context contribution 메트릭**을 자체 정의해야 한다.

### 1.6 Multi-agent debate = context composition debate (축 01, 06)
- Cursor Agent swarms (축01 #25): tree decomposition + fresh context per worker → 1/8 비용, 64,305 vs 9,908 LOC.
- Cognition "Don't Build Multi-Agents" (축01 #26, 축06): "Share full agent traces" + "Actions carry implicit decisions" → 다중 에이전트는 결정을 흩뜨린다. 대신 단일 스레드 + 전용 압축 모델.
- Claude Code 실제 선택 (축01): 병렬 서브에이전트 거부. 서브에이전트는 (a) 분리 컨텍스트 + (b) 조사만, 코드 작성 X.
- Hermes Agent (축01 #12): zero-context-cost turns via RPC — Python 스크립트로 다중 step을 컴파일하여 단일 tool result로 반환.
- Manus Wide Research (축01 #29): fresh context per sub-agent + sub-agent 간 통신 차단.

→ 본 프로젝트는 동일 task 위에서 4가지 위치(single-thread / tree-fresh / shared-trace / RPC-compiled)를 비교 가능하게 표현해야 한다.

### 1.7 Counterfactual replay is the missing primitive (축 03, 10, 12 — 가장 큰 공백)
- 축03: "Counterfactual replay를 1급 기능으로 노출하는 OSS는 발견되지 않음" — 본 프로젝트의 차별화 후보.
- 축10: NIAH v2가 가장 가까움 (byte-identical reconstruction) — 차용 가치.
- 축12: OpenAI Conversations API + `previous_response_id`가 가장 가깝지만 가역성 보장은 X.
- 축01: Open Interpreter가 10개 harness을 `/harness`로 에뮬레이트 → counterfactual harness 비교의 토대.

→ 본 프로젝트의 FlowProbe가 정확히 이 primitive를 제공하면 OSS/논문 모두에 빈 자리를 채운다.

---

## 2. Per-axis synthesis (한 단락씩)

### 02 — context-engineering (20 entries)
핵심: Drew Breunig의 4가지 실패 모드(POLE: Poisoning, Distraction, Confusion, Clashing) + Chroma의 "Context Rot" 정량 데이터 + Anthropic Effective context engineering. 표준화된 lineage/counterfactual 비교 부재가 본 프로젝트의 차별점.

### 03 — observability (23 entries)
핵심: OpenInference spec이 사실상 표준 (10 span kind + agent/graph.node + cache_read/write token lineage). LangSmith 4계층 데이터 모델(run/trace/thread/trajectory). OpenTelemetry GenAI semantic conventions가 2026 OTel 정식 표준으로 자리잡음. **counterfactual replay 미지원이 모든 OSS의 공통 약점**.

### 04 — compaction (23 entries)
핵심: MemGPT/Letta가 토대, LongLLMLingua가 수치 벤치마크, ADAS가 생성형 압축, Sleep-time Compute가 background 압축. **Anthropic과 OpenAI가 2025-2026에 모두 1차 컴팩션 API를 문서화**하면서 가장 큰 격차가 좁혀짐. OpenAI compaction item은 encrypted opaque → 외부 검증 불가.

### 05 — prompt-caching (17 entries)
핵심: Anthropic이 가장 완전한 1차 자료(4 breakpoints, 5m/1h TTL, `*_changed` 4종). vLLM이 hash 함수와 cache_salt 같은 low-level 메커니즘을 유일하게 노출. SGLang RadixAttention은 vLLM 0.2.5 기준 5x (현재는 stale). CacheBlend(arXiv 2405.16444)는 exact-prefix-match 가정을 깨는 유일한 시스템 — 후속 조사 가치. **Mistral cache surface가 가장 underdocumented**.

### 06 — tool-and-subagent-loops (23 entries)
핵심: Anthropic multi-agent research가 sub-agent 1k-2k 토큰 요약 정량. Claude Tool Use docs가 tool_result content block + tool_use_id 매칭, 264-804 토큰 자동 추가 등 vendor 공식 표면 노출. Cognition "Don't Build Multi-Agents"가 비판적 근거. **LangGraph subgraph reducer의 충돌 정책, CrewAI manager LLM 도구 합성, OpenAI Responses API tool_search 알고리즘은 모두 opaque**.

### 07 — memory-architectures (31 entries — 가장 풍성)
핵심: Letta MemFS가 `(storage_backend, injection_slot)` 분리 설계의 reference. Anthropic Memory Tool + Context Editing이 write trigger hot-path와 retrieval tool_result 형식 모두 1차 자료로 공개 (100-turn 84%↓, agentic search +39% 정량). Graphiti + Zep temporal KG가 bi-temporal fact invalidation으로 기억 일관성 측정 가능. **ChatGPT memory 내부 메커니즘(opaque), LlamaIndex memory docs(404), Semantic Kernel memory 1차 페이지 부재**가 주요 공백.

### 08 — retrieval-and-reranking (23 entries)
핵심: Anthropic Contextual Retrieval이 가장 깔끔한 단일 수치 레시피 (49% / 67% retrieval failure 감소, 20 chunks, 800-token, contextualized). **LangGraph Agentic RAG가 retrieval 결과를 `"\n\n".join(page_content)`로 직렬화하면서 id/score/metadata를 silently drop** — lineage의 결정적 함정. Qdrant "When Is a Reranker Worth It?"가 rerank 효과를 2/5 hold로 솔직하게 보고. Self-OSS reranker(RAGatouille, FlashRank, bge-reranker)는 후속 조사 가치.

### 09 — cost-latency-optimization (21 entries)
핵심: Anthropic Batch Processing이 cache + batch stacking의 30-98% hit rate 범위를 유일하게 명시. SGLang Speculative Decoding이 MT-bench 158→244→373 tok/s (Llama-3.1-8B / 1×H100) — 가장 깔끔한 lossless-latency 벤치마크. OpenAI Pricing의 5 tier × 3 cache line items가 cost attribution의 reference. **실제 하네스의 prefix stability는 공개 벤치마크 부재** — 본 프로젝트의 empirical opportunity.

### 10 — evaluation-benchmarks (19 entries)
핵심: NIAH v2가 lineage + counterfactual-friendly JSONL + `niah reconstruct`로 본 프로젝트와 가장 직접 정렬. AlpacaEval 2.0 LC가 7-metric judge disclosure 템플릿의 표준. Anthropic "Context utilization" 카테고리 분리가 vendor 권위로 핵심 가설을 검증. **모든 NIAH/RULER/LongBench가 task accuracy를 측정할 뿐 context contribution 자체는 측정하지 않음** — 본 프로젝트가 메트릭을 자체 정의해야.

### 11 — skill-plugin-mcp (24 entries)
핵심: MCP Architecture overview가 도구 명세 합성 위치·포맷·직렬화의 표준 답. Claude Agent Skills API의 token-cost ladder(Level 1 ~100, Level 2 <5k, Level 3 free until accessed). **Anthropic은 Skills metadata를 system prompt에, OpenAI는 user prompt에 inject** — cache stability와 instruction-following 우선순위에 직접 영향. MCP의 `ttlMs`/`cacheScope`가 host-level cache 효과의 유일한 관측 포인트.

### 12 — session-state-management (22 entries)
핵심: Anthropic Scaling Managed Agents + Harness design + Effective harnesses trilogy가 컴팩션/리셋/재개의 표준 사이클. OpenAI Compaction docs + Conversation state API가 server-side trigger + encrypted opaque + WebSocket lane fork. Helicone session replay가 3rd-party 도구 중 가장 가깝지만 lineage는 partial. Cross-provider 정량 비교 부재** — 축 10과 합동 측정 target 후보.

---

## 3. Candidate measurement targets (FlowProbe 등 관측 도구가 캡처할 단위)

### 3.1 Context composition (축 01 · 02)
- 시스템 프롬프트 길이와 출처별 분해 (`CLAUDE.md` / Skills / 도구 정의 / SOUL / persona 토큰 수·비율)
- 시스템 프롬프트 prefix hash (동일성 체크)
- Append-only invariant 위반 횟수 (메시지 role/content가 직전 변형인지)
- Tool spec position in prompt (시스템 근처 vs 떨어져 있는지)
- Tool spec volatility count per session (MCP 추가/제거, dynamic tool loading)
- Sub-agent invocation event 시점/role
- Sub-agent result format (tool result vs user message vs 그대로 trace)

### 3.2 Cache boundary (축 05 · 11)
- Stable prefix length vs volatile suffix length per turn
- Cache hit rate per turn/session
- Timestamp / randomness detection in prefix
- JSON serialization determinism
- Cache-breakpoint positions (provider 지원 시)
- Skill/MCP metadata injection 위치 (system vs user) — vendor matrix
- Sub-agent clean context detection (부모 잔존 누출 여부)

### 3.3 Cost & quality (축 09 · 10)
- Input/output token ratio per turn (Manus 100:1이 다른 하네스에서도 같은지)
- Token spend per tool call / turn / sub-agent
- Compaction trigger frequency (auto-compaction 평균 몇 turn마다)
- "Fabrication threshold" — context가 N% 찼을 때 answer quality 곡선
- Tool result truncation rate (도구 결과 평균 잘림 %)
- Per-task cost 비교 (Cursor swarm 사례 1/8 비용 등)
- Speculative decoding / batching / streaming 영향

### 3.4 Sub-agent composition (축 01 · 06 · 12)
- Architectural category: single vs multi / sub-agent isolation level / planner-worker vs architect-editor / sub-agent 간 통신 허용/차단
- Customization axes count (plugins / skills / MCP / rules)
- Session resume reconstruction quality (lossless vs lossy)
- Branch / fork 일관성 메트릭

### 3.5 Retrieval lineage (축 08)
- Top-k ordering 결정 기준 (점수순 vs 다양성 vs 시간순)
- Retrieval 결과에 id/score/metadata 포함 여부
- Reranking 위치 (사전 vs 사후 vs 인라인)
- Self-OSS reranker 효과 (cross-encoder vs instruction-following)

### 3.6 Context contribution 자체 (축 02 · 10 — 본 프로젝트 고유)
- `--no_context` / `--context_full` ablation — 같은 task를 두 모드로 실행하고 정답률 차이
- NIAH-style reconstruct로 실제 컨텍스트 byte-identical 재생
- Context utilization 평가 카테고리 (Anthropic 정의 차용)
- AlpacaEval 2.0 LC 스타일 judge bias 7-metric disclosure

---

## 4. Gaps & opportunities (통합 시야)

### 4.1 가장 큰 공백 — counterfactual replay (축 03 · 10 · 12)
1급 기능으로 노출하는 OSS 없음. 본 프로젝트가 primitive를 제공하면 빈 자리를 채움. NIAH v2의 byte-identical reconstruction과 Open Interpreter의 harness emulation이 가장 가까운 토대.

### 4.2 두 번째 큰 공백 — context quality 메트릭 (축 02 · 10)
모든 벤치마크가 task accuracy를 측정. 컨텍스트의 contribution을 분리 측정하는 표준 부재. 본 프로젝트가 자체 정의 + AlpacaEval 2.0 LC 스타일 judge bias disclosure.

### 4.3 세 번째 큰 공백 — real harness cache effectiveness (축 05 · 09)
vendor cache number는 upper bound. 실제 Claude Code / Cline / OpenHands / Cursor의 prefix stability는 외부 검증 불가. 본 프로젝트가 FlowProbe로 측정 가능.

### 4.4 Vendor-internal opacity 정리
- Anthropic compaction sub-prompt (축04)
- OpenAI compaction item 내용 (encrypted opaque)
- Mistral cache surface (축05)
- Cursor Router 라우팅 기준 (축01)
- AutoCodeRover PSA 정확한 토큰 예산 (축01)
- ChatGPT memory extractor (축07)
- Cognition/Devin 내부 session 구조 (축12)
- OpenAI Responses API tool_search ranking (축06)
- LangGraph subgraph reducer 충돌 정책 (축06)
- DSPy ReAct 모듈의 tool spec render 형식 (축06)
- CrewAI hierarchical process manager LLM 로직 (축06)
- MCP Apps extension UI render spec (축11)

### 4.5 통합 차원의 기회
- 12개 축의 measurement target을 **하나의 FlowProbe 스키마**로 통합 가능 (axis별 span attribute + cross-axis lineage token)
- OpenTelemetry GenAI semconv와 OpenInference attribute를 차용하면 vendor/OSS interoperability 확보
- "Compaction이 어디서 일어났는가"를 이벤트 단위로 캡처하면 축 04·12·07이 하나의 trace에 통합됨

---

## 5. Recommended next steps (Phase 4로의 연결)

### 즉시 (≤1일)
1. `research/LANDSCAPE_FINDINGS.md`를 **README가 가리키는 `LANDSCAPE_AND_SOURCES.md`로 흡수** (또는 별도 파일 유지하고 README에 링크)
2. `research/INDEX.md` 정렬 (축 번호 순, 동일 URL 중복 제거 규칙 적용 — 이미 부분 적용됨)

### 단기 (1~2주)
3. **첫 counterfactual replay 실험 설계** — 동일 task를 (a) full context (b) compaction on (c) no compression (d) tool result truncated 4가지 변형으로 실행하고 토큰·정답률·cache hit을 측정
4. **vendor별 cache hit 측정** — Claude Code, opencode (sst/opencode), Cline, Aider, OpenHands의 동일 prompt 위 prefix stability 비교
5. **OPEN_RESEARCH_OPTIONS.md 초안** — 본 문서의 measurement target 후보 중 우선순위 3개를 "첫 질문"으로 선정

### 중기 (2~4주)
6. 본 프로젝트의 가설 ("counterfactual replay가 가능하다")을 입증하는 최소 reproduction 코드 작성
7. 축 11 MCP/Skills metadata 위치 vendor matrix (system vs user) 측정
8. 축 08 retrieval silently-dropped metadata 복원 실험

### 보류
- OSS 내부 코드 clone·정밀 분석 (백업 규약에 따라 표면 조사만)
- Pi/Hermes fork 제품화
- 범용 토큰 절약기 선행 구축
- 메모리 수명주기·보안 정책 자체 소유 (입력 흐름에 미치는 영향만 측정)

---

## 6. Sources snapshot

- 12 axes × 평균 22.9 entries = **275 entries**
- 모든 entry는 URL + raw snapshot + 1-line 요약 + axis tag 보유
- 2024~2026 자료 위주, pre-2024는 토대/원형만
- 분포:
  - 01 harness: 29
  - 02 context-eng: 20
  - 03 observability: 23
  - 04 compaction: 23
  - 05 caching: 17
  - 06 tool/subagent: 23
  - 07 memory: 31
  - 08 retrieval: 23
  - 09 cost: 21
  - 10 eval: 19
  - 11 skill/mcp: 24
  - 12 session: 22
- INDEX.md에 통합 인덱스 진행 중

## 7. 메타

- 통합 일자: 2026-08-25
- 통합자: 메인 에이전트
- 12개 서브에이전트 결과 + 메인 통합
- 본 문서는 surface-level 통합이며, OSS clone·정밀 코드 분석은 의도적으로 생략 (BACKUP_CONVENTION에 따름)
- 차기 단계: OPEN_RESEARCH_OPTIONS.md 초안 작성 → 사용자 사인오프