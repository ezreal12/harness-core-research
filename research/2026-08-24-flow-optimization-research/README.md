# 2026-08-24 flow-optimization 통합 리서치

> 상태: 10개 축·129개 src·cross-axis 중복 2건·URL 실패 3건·축 10·11 미커버로 종료. 통합 atlas 검토 단계로 넘기기 직전의 정상 상태.
> 진입점: `_internal/synthesis.md` (축별 요약 + 6개 공백 진행 상태 + 축간 교차 관찰 + 미해결 질문)
> 백업 위치: `<REPO_ROOT>/research/2026-08-24-flow-optimization-research/`

## 목차

1. [진행 상태](#진행-상태)
2. [축별 인덱스](#축별-인덱스)
3. [6개 연구 공백 진행 상태](#6개-연구-공백-진행-상태)
4. [cross-axis 중복·URL 실패](#cross-axis-중복url-실패)
5. [축 10·11 미커버](#축-1011-미커버)
6. [다음 라운드 후보](#다음-라운드-후보)

## 진행 상태

| 항목 | 값 |
|---|---|
| 총 src 파일 | 129 |
| primary | 109 (84%) |
| secondary | 17 |
| community | 3 |
| unverified | 0 |
| cross-axis 중복 | 2 (의도된 cross-reference) |
| URL 실패 | 3 (access_notes에 사실 기록) |
| 등재 보강 (이미 LANDSCAPE 등재) | 10 |
| 신규 추가 | 119 |
| 검토 통과 | **VERIFIED: 129 / DUPLICATES: 2 / GAPS: 10, 11** |

검증 요약: `_internal/verification-summary.md` 참조.
중복·축별 메타: `_internal/dedup-manifest.json` 참조.
검색 절차: `_internal/search-log.md` 참조.

## 축별 인덱스

| 축 | 폴더 | src 수 | primary | secondary | community | 주요 발견 (1줄) |
|---|---|---|---|---|---|---|
| 01 | `01-oss-harness-internals/` | 12 | 12 | 0 | 0 | Pi·Hermes·DeepAgents·OpenHands·AutoGen·CrewAI 모두 시스템 프롬프트 = base + 외부 + 동적 layer의 결정적 사슬을 가지나 위치·게이팅·동적 변형 규칙이 모두 다름 |
| 02 | `02-provider-runtime-context/` | 11 | 11 | 0 | 0 | 4개 제공자가 모두 고유 압축·캐싱·도구 검색을 노출하지만 opaque policy가 갈림 (Anthropic PTC 결과 노출 vs OpenAI encrypted opaque compaction) |
| 03 | `03-flow-optimization-papers/` | 12 | 12 | 0 | 0 | Harness-Bench 106 task/5,194 trajectory, MemoHarness 6 dimensions, HarnessFix HTIR, AutoHarness가 "harness가 model보다 결정적" 정량화 |
| 04 | `04-observability-replay/` | 13 | 12 | 0 | 1 | OTel GenAI + OpenInference + Helicone + OpenLLMetry 모두 OTLP 호환 — 단일 백엔드 통합 가능, Barclays SAE 760 episodes ablation |
| 05 | `05-evaluation-benchmarks/` | 12 | 8 | 4 | 0 | Don't Break the Cache·Notation Matters·AgentX·llm-d가 5 metric 동시 측정 정례화, 통합 표준은 미정 |
| 06 | `06-memory-systems/` | 11 | 6 | 5 | 0 | Memory in the Age of AI Agents 3-lens 분류, MemGPT paging 메타포, MemoHarness가 memory 차원의 harness 책임 흡수 |
| 07 | `07-standardization-interop/` | 10 | 10 | 0 | 0 | MCP 2025-06-18 spec, A2A+ACP 합병(TSC 8사), OTel GenAI deprecated 후 새 저장소로 이동 |
| 08 | `08-subagent-delegation/` | 12 | 10 | 0 | 2 | 5개 프레임워크 모두 "위임 = 도구 한 개"로 수렴, AutoGen UserTask.context·LangGraph subgraph 두 모드가 lineage 친화적 |
| 09 | `09-privacy-injection/` | 12 | 10 | 2 | 0 | Presidio 사실상 표준 PII 엔진, AgentDojo 97 tasks/629 test cases, OWASP LLM01/02 |
| 12 | `12-context-compression-algorithms/` | 12 | 11 | 1 | 0 | Lost in the Middle 위치 편향, RULER 17 model×13 task, ACON ICML 2026 채택 |
| 13 | `13-kv-cache-workflow/` | 12 | 7 | 5 | 0 | vLLM 블록 해시+cache salt, KVFlow Agent Step Graph (NeurIPS 2025), llm-d 5 metric 동시 측정 |
| 10 | (미커버) | 0 | – | – | – | 추가 권장 — 후보: agent 평가 메트릭 표준화 |
| 11 | (미커버) | 0 | – | – | – | 추가 권장 — 후보: 정책·거버넌스 |

## 6개 연구 공백 진행 상태

| # | 공백 (LANDSCAPE 원문 요지) | 2026-08-23 → 2026-08-24 |
|---|---|---|
| 1 | cross-harness atlas | "아무도 하지 않음" → Harness-Bench 데이터 + "Stop Comparing" position paper + MemoHarness 6 dimensions + Orchard Env substrate 동시 등장. 통합 표준 미정. |
| 2 | lineage | lineage IR 부재 → OTel `gen_ai.*`+`mcp.*`, OpenInference span type, AutoGen UserTask, LangGraph subgraph, Hermes cache-invariant, HarnessFix HTIR, OpenHands Source/LLM role 분리. schema 후보 7개 + 코드 사례 다수. 통합 IR 미정. |
| 3 | 포함/제외 사유 | 흔히 빠지는 기록 → Hermes boundary 규칙, Pi tool snippet, DeepAgents 20K offload, OpenHands Internal Events 자동 제외, OTel `plan` span이 코드·사양 단위로 가시화. OpenAI opaque item처럼 의도적 숨김 케이스 병존. |
| 4 | counterfactual replay | 표준 프로토콜 부재 → LangSmith rerun_run, Phoenix Span Replay, LangGraph time travel, agrepl, Barclays SAE ablation, CHILL advantage adaptation. 통합 표준 미정. |
| 5 | 다중 메트릭+노출 | 단일 메트릭 위주 → Don't Break the Cache(cost+TTFT), Notation Matters(token+accuracy), AgentX(5 metric), llm-d(5 metric), AgentLeak(inter-agent vs final) 정례화. 통합 표준 미정. |
| 6 | black-box 관측 | 사양 부재 → OTel GenAI + OpenInference + Helicone + OpenLLMetry가 OTLP로 사실상 수렴. OTel이 OpenInference의 세분 span type 따라잡는 속도 별도 추적. |

상세: `_internal/synthesis.md` §2.

## cross-axis 중복·URL 실패

### cross-axis 중복 (2건, 의도된 cross-reference)

| A | B | 사유 | 권고 |
|---|---|---|---|
| `02/src-002-anthropic-context-engineering` | `12/src-002-anthropic-effective-context-engineering` | 동일 URL, 동일 본문 | 12축은 02축을 단일 진실 출처로 인용 |
| `03/src-005-memoharness-dimensions` | `06/src-002-memoharness-paper` | 동일 arXiv ID 2607.14159 | 03축은 6 editable dimension 후보 풀로, 06축은 memory 책임 흡수 사례로 활용 — 양쪽 유지 |

### URL 실패 (3건)

| 파일 | URL | 사유 | 영향 |
|---|---|---|---|
| `09/src-009-protectai-pii-tracing` | protectai.com/blog/... | 404 — 본문 미발췌, secondary 강등 | access_notes에 사실 기록 |
| `02/src-005-openai-reasoning-effort` | platform.openai.com/docs/api-reference/chat | reference 403 | developers.openai.com reasoning 가이드로 우회 발췌 성공 |
| `03/src-008-advbench` | arxiv.org/abs/2307.15043 | 첫 시도 404, 두 번째 시도 정상 | 재시도로 해결 |

상세: `_internal/verification-summary.md` §2, §3.

## 축 10·11 미커버

- **축 10**: 0 src. 후보 주제 — agent 평가 메트릭 표준화, prompt 최적화, agent 보안 등. 다른 축에 부분적으로 분산.
- **축 11**: 0 src. 후보 주제 — 정책·거버넌스. 1차 자료로 신설할 가치가 있는지 별도 결정 필요.

상세: `_internal/dedup-manifest.json` → coverage_gaps.

## 다음 라운드 후보

1. **축 10·11 신설 또는 흡수 결정**: 평가 메트릭 표준화(축 10)와 정책·거버넌스(축 11) 신설 여부.
2. **공급자별 lineage 친화도 매트릭스**: Anthropic·OpenAI·Google·AWS 각각에 대해 어떤 lineage 노드가 노출 가능·opaque인지 매트릭스화.
3. **OpenTelemetry agent span revision 추적**: mcp.\* 속성과 OpenInference 호환 부분의 2026년 하반기 revision 별도 src로 후속 수집.
4. **도구 호출 lineage의 단위 표준화**: 5개 프레임워크의 "위임 = 도구" 정의가 모두 다르므로 단일 IR(예: `tool_call.id × arguments × result × parent_trace_id`) 변환 표 작성.
5. **표준 counterfactual 단위 정의**: Phoenix Span Replay·LangSmith rerun_run·agrepl·KVFlow·Barclays SAE가 서로 다른 granularity의 counterfactual을 다루므로 "atlas가 counterfactual을 정의할 때의 단위" 명시화.
6. **압축 알고리즘의 RULER 점수 동시 측정**: RULER(12축 src-011)는 17 model × 13 task 평가 프로토콜을 제공하지만, SWCC·MESA·RSER·ATB 등 압축 알고리즘 적용 후·전의 RULER 점수 차이를 측정한 공개 자료는 이번 라운드에 없음.

상세: `_internal/synthesis.md` §4.
