# DISCUSSION_AND_DECISIONS — 요구와 보류 사항

> 이 프로젝트의 관심사, 의도적으로 하지 않는 일, 지금까지의 의사결정을 한 곳에 모은 문서다.
> 새 결정이 생기면 이 문서에 추가한다.

---

## 1. 요구 (Requirements)

### 1.1 본 프로젝트가 답하려는 질문
- 최신 하네스는 **어떤 조각을 어떤 순서·형식으로** 모델에 전달하는가
- 같은 작업을 여러 하네스에서 동일하게 **관측**할 수 있는가
- 각 컨텍스트 조각의 **lineage** (출처·변환)를 재현 가능하게 만들 수 있는가
- 포함/배제/요약/압축의 **근거**를 추적할 수 있는가
- 조각을 빼거나 바꿔서 **counterfactual replay**가 가능한가
- 그 결과 품질·비용·속도가 어떻게 달라지는가

### 1.2 본 프로젝트의 차별화 지점
README의 판단과 LANDSCAPE_FINDINGS의 통합 결과를 종합하면:
- **컨텍스트 압축·캐싱·lazy loading·추론 강도 제어**는 이미 성숙 단계
- **다중 하네스 흐름 지도, 조각 lineage, counterfactual replay**는 표준화가 덜 됨
- 본 프로젝트는 **관측·비교 가능한가**부터 확인 (최적화 알고리즘 구현은 그 다음)

### 1.3 산출물 목표
README와 일관:
- 최종 모델 입력을 구성한 각 조각의 출처와 변환 과정
- 어떤 정보가 포함·제외·요약·압축되었는지와 그 이유
- 같은 작업을 여러 하네스에서 비교하는 추적 자료
- counterfactual replay 실험

### 1.4 백업 규약
- 모든 자료는 URL + raw snapshot + 1-line 요약 필수 (`research/_meta/BACKUP_CONVENTION.md`)
- OSS 코드는 clone·정밀 분석하지 않음 (README·이슈·토론·블로그 레벨)
- 2024~2026 위주, 2023 이전은 토대/원형만

---

## 2. 보류 (Hold-points — 명시적으로 하지 않음)

README에 명시된 보류:

- 단순 프롬프트 템플릿 모음
- 기존 제공자의 `reasoning effort`, prompt caching, compaction을 그대로 재구현하는 일
- 범용 "토큰 절약기"를 먼저 만들고 효용을 나중에 찾는 일
- Pi 또는 Hermes의 포크를 제품으로 확정하는 일
- 메모리 수명주기, 보안 정책, 트랜스션 복구 자체를 이 프로젝트가 소유하는 일 (단, 입력 흐름에 미치는 영향은 측정)

이 워크플로우에서 추가된 보류:

- OSS 코드 clone·정밀 분석 (백업 규약에 따라 표면 조사만)
- 12개 축의 measurement target을 **모두** 구현 (Q1부터 시작, Q1 primitive 위에 점진 빌드)
- LangChain/LlamaIndex 메모리 모듈 흡수 추적 (의존성 깊어질 위험)
- 비공개 하네스 (Devin / Manus / Cursor / Windsurf / Trae)의 내부 아키텍처 추정 (불확실성 높음)

---

## 3. 지금까지의 의사결정

### 2026-08-25 — 워크플로우 구성

| 결정 | 선택 | 이유 |
|---|---|---|
| 폴더 구조 | `research/<axis>/{sources.md,notes.md,raw/}` | 백업 규약 준수 + 축별 격리 |
| 축 개수 | 12개 (초기 7개에서 +5 신규) | "여러 관점" 요구 + 보강 요청 |
| 서브에이전트 분배 | 축 1개 = 에이전트 1개 | 책임 명확화 |
| 자료 수 가이드 | 축당 15+ | "동적으로 조정" 원칙으로 시작점 명시 |
| OSS 깊이 | README·이슈·토론·블로그만 | 사용자 명시 결정 |
| GitHub 백업 | URL + raw 스냅샷, path:line 정도 인용 | clone 비용 회피 |
| 디스패치 방식 | 12개 한 번에 병렬 | "서브 에이전트 최대 활용" |

### 2026-08-25 — 축 구성 (12개)

| 축 | 슬러그 | 핵심 질문 |
|---|---|---|
| 01 | harness-implementations | 하네스가 컨텍스트를 어떤 순서/형식으로 합성하는가 |
| 02 | context-engineering | 포함/배제/요약의 근거는 무엇인가 |
| 03 | observability | 흐름을 어떻게 캡처·재생하는가 |
| 04 | compaction | 어떤 알고리즘으로 컨텍스트를 줄이는가 |
| 05 | prompt-caching | 캐시 키·prefix 경계를 누가 설계하는가 |
| 06 | tool-and-subagent-loops | 도구/서브에이전트 결과를 어디에 끼우는가 |
| 07 | memory-architectures | 단기/장기 메모리를 어떻게 합치는가 |
| 08 | retrieval-and-reranking | 검색·리랭킹 결과가 어떤 형식·순서로 들어가는가 |
| 09 | cost-latency-optimization | 토큰 비용·지연·캐시 효과를 어떻게 측정하는가 |
| 10 | evaluation-benchmarks | 에이전트와 컨텍스트 품질을 어떻게 측정하는가 |
| 11 | skill-plugin-mcp | MCP·Skills·플러그인이 도구 명세를 어떻게 표준화하는가 |
| 12 | session-state-management | 장기 세션·분기·재개 시 컨텍스트는 어떻게 재구성되는가 |

### 2026-08-25 — 통합 시야의 핵심 발견

(LANDSCAPE_FINDINGS.md에서 발췌)

- 모든 2024-2026 하네스는 **6개 레이어의 부분집합**으로 컨텍스트 합성 (영속 시스템 프롬프트, 요청 시 로드, 서브에이전트, 도구 명세, 후크/게이트, 자동 압축)
- **KV-cache hit rate가 단일 가장 중요한 production metric** (Manus, Aider, Cursor, Anthropic 일치)
- **append-only invariant**가 cacheable 영역 정의의 전제 (Aider caching docs)
- **tool spec position = cache boundary** (vendor마다 Skills metadata를 system 또는 user에 inject — 직접 cache stability 영향)
- **compaction이 1차 API로 문서화됨** (Anthropic + OpenAI 2025-2026)
- **context quality ≠ answer quality** (Anthropic eval 가이드가 명시)
- **multi-agent 논쟁은 context composition 논쟁과 동치** (Cursor vs Cognition)
- **counterfactual replay는 OSS/논문 모두에 부재** — 본 프로젝트의 가장 큰 차별화 지점

### 2026-08-25 — 첫 질문 선정

OPEN_RESEARCH_OPTIONS.md 참조:
- **Q1 (counterfactual replay 가능성 입증)** 을 이번 사이클의 첫 질문으로 권고
- 4개 변형 (full / compaction_on / no_compression / tool_result_truncated)의 trace schema 작성
- 6개 평가 기준 (reproducibility / measurable / counterfactual-friendly / vendor-neutral / answer≠context / smallest viable) 모두 만족 필요

---

## 4. 열린 결정 (다음 사이클에서)

- Q1의 첫 task 선정 (NIAH JSONL / SWE-bench Lite / 직접 정의 task)
- 측정 결과 단위 합의 (cache hit rate 정의, context utilization 정식 메트릭)
- FlowProbe의 출력 schema (OpenInference + OTel GenAI semconv 차용 정도)
- 첫 reproduction 코드의 언어 / 프레임워크 (Python 권장이지만 사용자 결정)

---

## 5. 메타

- 작성자: 메인 에이전트
- 일자: 2026-08-25
- 관련: README.md, research/_meta/*.md, LANDSCAPE_AND_SOURCES.md, OPEN_RESEARCH_OPTIONS.md