---
id: src-012
fetched_at: 2026-08-24T12:20:00Z
url: https://docs.langchain.com/langsmith/export-traces
canonical_url: https://docs.langchain.com/langsmith/export-traces
source_type: documentation
title: LangSmith SDK — Querying and Managing Runs for Replay and Analysis
authors: []
organization: LangChain
published_or_released: 2025 (active)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "LangSmith 공식 SDK 문서 발췌. list_runs/read_run/rerun_run 메서드 + 필터 쿼리 언어 + rate limit 표 발췌."
---

# 원문 발췌 / 본문

## `list_runs` 메서드

3가지 필터링 접근:

### 1. 키워드 인자
- `project_name` / `projectName` — 프로젝트 스코프
- `start_time` / `startTime` — 시간 필터
- `run_type` / `runType` — 예: `"llm"`, `"tool"`, `"retriever"`
- `is_root` / `isRoot` — root run 찾기
- `error` — 실패 run 제외
- `id` — ID 리스트로 run 가져오기

### 2. Filter query language
LangSmith의 filter 문법 (`filter=` 전달). 지원 연산자: `eq`, `neq`, `gt`, `lt`, `and`, `or`, `in`, `has`, `search`. 필터 가능 필드: `name`, `status`, `latency`, `start_time`, `tags`, `metadata_key`, `metadata_value`, `feedback_key`, `feedback_score`, `run_type`.

### 3. Trace tree 필터
- `trace_filter` — root run 필드 매칭
- `tree_filter` — trace tree의 모든 run에서 검색 가능 필드 매칭

## `read_run` 메서드
ID로 단일 run fetch:
- Python: `client.read_run(run_id)`
- TypeScript: `client.readRun(runId)`

전체 run 데이터 반환 (`inputs`, `outputs`, `name` 포함). LangSmith share link에서 trace retrieve 시 유용.

Child run hydrate: `load_child_runs=True` (Python) 또는 `loadChildRuns: true` (TS), 그 후 `child_runs` 트리를 traverse하여 nested `inputs`/`outputs`/`extra` payload에 custom predicate 적용.

## `rerun_run` 메서드
본 문서에 직접 미수록. 페이지는 LangGraph의 time travel·replay 문서를 참조.

## Query 패턴

### Thread/대화 쿼리
메타데이터의 `session_id` 또는 `thread_id` 매칭:
```
and(in(metadata_key, ["session_id","thread_id"]), eq(metadata_value, "<thread_id>"))
```

### Tree filter 예시
root에 `user_score=1` 피드백이 있고 trace 내 임의 run 이름이 "ExpandQuery"인 "RetrieveDocs" run 찾기:
```
filter='eq(name, "RetrieveDocs")',
trace_filter='and(eq(feedback_key, "user_score"), eq(feedback_score, 1))',
tree_filter='eq(name, "ExpandQuery")'
```

### 고급 export 패턴
- child tool 사용량을 포함해 trace view 평탄화 (parent별 tool run 그룹화, ThreadPoolExecutor로 root run 배치 fetch)
- 특정 피드백 점수의 trace에 대해 retriever I/O 내보내기

## Rate Limits

| 쿼리 타입 | 한도 | 윈도우 |
|---|---|---|
| 단기 윈도우 (≤7일) | 10 req | 10초 |
| 장기 윈도우 (>7일) | 3 req | 10초 |
| 전체 텍스트 검색, 단기 | 3 req | 10초 |
| 전체 텍스트 검색, 장기 | 1 req | 10초 |
| `child_run_ids` select, 단기 | 3 req | 10초 |
| `child_run_ids` select, 장기 | 1 req | 10초 |

**Best practice**: `start_time` 설정, `select`로 반환 필드 제한, `limit` 설정, 전체 텍스트 검색 회피, `child_run_ids` select 회피. 대량 export는 [Bulk Data Export](https://docs.langchain.com/langsmith/data-export) 사용.

## 핵심 인용

> "Find runs named 'RetrieveDocs' where the root has feedback `user_score=1` AND any run in the trace is named 'ExpandQuery'"

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (4) counterfactual replay에 직접 매핑. `run_type` 필터로 LLM/Tool/Retriever run을 분리, `tree_filter`로 trace 내부 임의 위치의 run 매칭 — 우리 atlas가 counterfactual에서 "특정 span만 입력 대체" 시 동일한 인덱싱이 필요. (5) 다중 메트릭 측정은 `feedback_score` 필터로 점수 기반 trace subset 추출에 활용.

# 추후 검증 필요

- `rerun_run` API의 정확한 시그니처 — 별도 페이지를 못 찾음, SDK 소스 코드 확인 필요.
- LangGraph time travel과의 차이 — agent checkpointing과의 상호작용 확인.
