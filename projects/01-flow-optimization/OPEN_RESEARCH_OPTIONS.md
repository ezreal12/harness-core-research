# OPEN_RESEARCH_OPTIONS — 이번 사이클에서 검증할 질문

> 이 프로젝트의 방향은 이미 결정되었다 ([`DISCUSSION.md`](./DISCUSSION.md)):
> **모든 부분은 전부 직접 구현하되, 참고가 가능한 OSS들의 관련 부분들은 참고한다.**
>
> 이 문서는 그 방향 아래에서 **이번 사이클에 검증할 첫 질문과 비교 기준**을 다룬다.

## 공통 평가 기준 (모든 검증에 적용)

| 기준 | 설명 |
|---|---|
| **reproducibility** | 동일 환경에서 누가 실행해도 같은 trace가 나온다 |
| **measurable** | 토큰 수 / 정답률 / cache hit / latency가 정량으로 나온다 |
| **counterfactual-friendly** | 컨텍스트 조각을 빼거나 바꿔서 비교 실행이 가능하다 |
| **vendor-neutral** | 5-harness에서 같은 측정이 가능하다 |
| **answer≠context** | 답변 품질과 컨텍스트 기여를 분리 측정할 수 있다 |
| **smallest viable** | 가장 작은 작업으로 위 5개를 입증할 수 있다 |

## 첫 질문 (Q1)

**counterfactual replay 가능성 입증** — 동일 task의 컨텍스트에서 한 조각을 빼거나 바꿔도 모델 호출을 다시 실행해 lineage와 정답률을 비교할 수 있는가?

### 변형 4가지

- (a) `context_full` — append-only baseline
- (b) `compaction_on` — sparse event-driven mutation
- (c) `no_compression` — immutable, 압축 호출 자체를 무시
- (d) `tool_result_truncated` — per-tool-call mutation

### 측정

- 토큰 (input/output/cache_write/cache_read)
- 정답률 (NIAH-style exact match / F1)
- cache hit rate
- latency (TTFT / total)
- lineage event 발화 여부

### 통과 기준

- 4개 변형의 trace가 동일 schema로 캡처되고, 같은 task에서 다른 조각이 다른 정답률을 만들면 통과

### 구현 의존 (모두 직접 구현)

- manifest schema (`references/round-1/manifest.schema.json` 기반)
- 5-harness adapter (각 harness별로 직접 구현)
- mock LLM server (FastAPI 직접 구현)
- replay engine (직접 구현)
- eval runner (pytest + jsonschema 직접 구현)

## 두 번째 질문 (Q2) — Round 2 이후

**real-harness cache hit rate 측정** — 5-harness에서 동일 prompt에 대한 prefix stability와 cache hit rate가 어떻게 다른가?

## 세 번째 질문 (Q3) — Round 3

**Skills/metadata injection 위치 vendor matrix** — Skills·MCP metadata가 system prompt에 inject되는지 user prompt에 inject되는지가 vendor별로 어떻게 다른지, 이 차이가 cache stability에 어떤 영향을 주는가?

## 보류 (이번 사이클에서 안 함)

- 토큰 절약 자체 — Round 4 이후
- 다목적 정책 최적화 — Round 4 이후
- Domain workflow corpus — Round 4 이후
- 기존 OSS의 의존성 추가 (모두 직접 구현)

## 착수 직전 결정 필요

- Recipe 형식 (NIAH v2 1-row-per-cell 패턴 차용, content는 자체)
- 첫 task: synthetic benchmark (planted needle) vs SWE-bench Lite instance
- Mock LLM server protocol (OpenAI 호환 HTTP / Anthropic 호환 / 둘 다)
- 환경변수 명명 규칙 (FLOWPROBE_* prefix 등)
- Adapter 코드명 (FlowProbe 임시 표기, 외부 공개 시 정식 명칭 결정)

## 메타

- 작성일: 2026-08-26
- 직전: [`OVERVIEW.md`](./OVERVIEW.md), [`DISCUSSION.md`](./DISCUSSION.md), [`LANDSCAPE.md`](./LANDSCAPE.md)
- 차기: 사용자 사인오프 → prototype scaffold → 첫 byte-stable replay 검증
- 관련: [`../../README.md`](../../README.md), [`../../PROJECT_STRATEGY.md`](../../PROJECT_STRATEGY.md), [`../../research/pi-hermes-baseline.md`](../../research/pi-hermes-baseline.md), [`references/landscape-competitors.md`](./references/landscape-competitors.md)