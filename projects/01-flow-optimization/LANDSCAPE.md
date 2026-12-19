# LANDSCAPE — 영역별 성숙도와 경쟁 OSS 위치 요약

> 이 문서는 **요약**이다. 출처 URL과 원문 발췌는 [`references/landscape-sources.md`](./references/landscape-sources.md)와 [`references/landscape-competitors.md`](./references/landscape-competitors.md)에 보존한다.
> 세부 조사 자료(원문 raw, 한국어 explainer, schema 등)는 [`references/round-1/`](./references/round-1/)에 있다.

## 1. 영역별 성숙도 (요약)

`연구 / 구현 / 배포` 3축 0~4 점수. 출처: `references/landscape-sources.md` §2,.

| 영역 | 대표 | `연구/구현/배포` | FlowProbe 입장 |
|---|---|---|---|
| 공급자 prompt caching | OpenAI·Anthropic·Gemini·Bedrock | 4 / 4 / 4 | **연동**. cacheable_tokens 필드 활용 |
| 모델·공급자 라우팅 | OpenRouter·LiteLLM·RouteLLM | 3~4 / 4 / 4 | **연동** |
| 일반 trace·observability | LangSmith·Braintrust·Langfuse·Phoenix | 3~4 / 4 / 4 | **연동**. OTel transport + Langfuse/Phoenix backend |
| 범용 RAG·vector search | LangChain·LlamaIndex·클라우드 검색 | 4 / 4 / 4 | **연동** |
| 컨텍스트 압축·편집 | LLMLingua·ACON·OpenAI/Anthropic compaction | 3 / 3 / 3 | **baseline 측정** |
| 도구 schema 점진 공개 | Hermes tool_search·OpenAI·Anthropic Tool Search | 3 / 4 / 3 | **baseline 측정** |
| 장기 메모리 | MemGPT·Letta·LangGraph·Zep | 3 / 3 / 2~3 | **연동**. lifecycle은 04 위임 |
| 범용/managed agent harness | Microsoft Agent Framework·AWS AgentCore | 3 / 3~4 / 3~4 | **competitor baseline** |
| 하네스 공통 context compiler·replay | (분산·중립 표준 없음) | 2 / 1~2 / 0~1 | **핵심 연구·구현 영역** |

## 2. 경쟁 OSS 위치 (요약)

`references/landscape-competitors.md` §4 매트릭스 발췌.

| 도구 | Claude Code | Cursor | OpenCode | Pi | Codex | lineage | replay | privacy |
|---|---|---|---|---|---|---|---|---|
| Microsoft Orchard | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | 🟡 roadmap | ✅ |
| Axon (2026-06) | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ |
| ContextSniper | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Cursor Hooks + CC 호환 | ✅ (스키마 원본) | ✅ | ❌ | ❌ | ❌ | 🟡 | 🟡 | ✅ |
| Agent Skills (agentskills.io) | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | ❌ | n/a |
| MCP | ✅ | ✅ | ✅ | 🟡 | ✅ | 🟡 | ❌ | n/a |
| Proxy observability (Helicone/Portkey/Langfuse/...) | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 | ❌ (payload only) | 🟡 span | ❌ |
| **FlowProbe (목표)** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

## 3. FlowProbe가 점유하는 빈 칸

**5-harness × segment-level lineage × counterfactual replay × privacy-preserving** 4중 교집합.

- Axon: privacy는 좋음. lineage/replay 없음.
- ContextSniper: 2-harness만.
- Orchard: 4-harness (Cursor 미포함). lineage/replay 없음.
- Proxy observability: 5-harness payload만. lineage/replay 없음.

**결론**: 어느 도구도 위 4중 교집합을 모두 점유하지 않음. 직접 구현 가치가 명확.

## 4. 참고용 OSS — 우리가 직접 구현하지만 패턴 차용

| OSS | 참고 패턴 | 우리 구현 방식 |
|---|---|---|
| Claude Code Hook Schema | capture 이벤트 emit 형식 | 자체 TypeScript/Python emitter, schema는 동일 |
| OpenTelemetry GenAI semconv | attribute 네임스페이스 | 자체 attribute 키 사용 (호환 유지) |
| OpenInference spec | span kind, token lineage attribute | 자체 dataclass, 호환 매핑 테이블 |
| LangSmith Concepts | 4-계층 (run/trace/thread/trajectory) | 자체 envelope, 동일 의미 |
| Axon | zero-egress SQLite 패턴 | 자체 JSONL sink + optional SQLite |
| ContextSniper | in-line middleware 위치 | 동일 패턴 (harness와 storage 사이) |
| Anthropic Effective context engineering | compaction 트리거 정책 | 자체 replay engine에서 동일 정책 |
| MCP spec | JSON-RPC + transport | 참고만 (직접 구현 안 함) |
| NIAH v2 | recipe + 1-row-per-cell JSONL | 동일 패턴, content는 자체 |

## 5. 세부 출처

- 성숙도 평가 원문: `references/landscape-sources.md`
- 경쟁 OSS 매트릭스 원문: `references/landscape-competitors.md`
- Schema 설계 자료: `references/round-1/01-manifest-schema-v1.md`
- Pi/Hermes recon: `references/round-1/02-pi-recon.md`, `03-hermes-recon.md`
- Cache miss taxonomy: `references/round-1/05-cache-miss-taxonomy.md`

## 메타

- 작성일: 2026-08-26
- 차기: [`OPEN_RESEARCH_OPTIONS.md`](./OPEN_RESEARCH_OPTIONS.md)에서 이번 사이클의 첫 검증 질문 확정