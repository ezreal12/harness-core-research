# 01. 데이터·프롬프트 흐름 최적화

> 상태: 연구 후보를 정리한 독립 작업공간. 아래 이름·범위·구현은 승인된 계획이 아니다.

## 이 프로젝트의 관심사

최신 하네스가 사용자 입력, 시스템 지시, 저장된 메모리, 파일·검색 결과, 도구 명세와 도구 결과, 하위 에이전트 결과를 어떤 순서와 형식으로 모아 모델에 전달하는지 관찰한다. 그 뒤 답변 품질을 해치지 않으면서 토큰, 지연시간, 캐시 적중률, 불필요한 데이터 노출을 개선할 수 있는지를 검증한다.

핵심 산출물은 당장 "새 최적화 제품"이 아니라 다음을 재현 가능하게 만드는 분석 기반이다.

- 최종 모델 입력을 구성한 각 조각의 출처와 변환 과정
- 어떤 정보가 포함·제외·요약·압축되었는지와 그 이유
- 같은 작업을 여러 하네스에서 비교하는 추적 자료
- 특정 조각을 빼거나 바꿨을 때 품질·비용·속도가 어떻게 달라지는지 보는 재실행 실험

## 이 프로젝트가 아닌 것

- 단순 프롬프트 템플릿 모음
- 기존 제공자의 `reasoning effort`, prompt caching, compaction을 그대로 재구현하는 일
- 범용 "토큰 절약기"를 먼저 만들고 효용을 나중에 찾는 일
- Pi 또는 Hermes의 포크를 제품으로 확정하는 일
- 메모리 수명주기, 보안 정책, 트랜잭션 복구 자체를 이 프로젝트가 소유하는 일. 다만 이들이 입력 흐름에 미치는 영향은 측정한다

## 연구/개발 방향 (확정)

> **모든 부분은 전부 직접 구현하되, 참고가 가능한 OSS들의 관련 부분들은 참고하며 작업한다.**

즉:
- FlowProbe의 모든 구성요소(capture layer, manifest schema, replay engine, privacy enforcement, eval/test runner, mock LLM server)를 **직접 구현**한다.
- 다만 설계 단계에서 공개 OSS의 검증된 패턴·스키마·reference를 **참고**한다. 코드를 가져다 쓰는 것은 아니다.
- 외부 OSS의 신규 기능에 의존하거나, 그 OSS가 우리 기능을 제공해 주기를 기다리지 않는다.

참고 대상으로 정한 OSS와 그 참고 지점:

| OSS | 참고 지점 (차용할 패턴) | 차용하지 않는 것 |
|---|---|---|
| Claude Code Hook Schema | capture 이벤트 emit 형식 | hook 코드 자체 |
| OpenTelemetry GenAI semconv | attribute 네임스페이스 (`gen_ai.*`) | exporter |
| OpenInference spec | span kind, token lineage attribute | 자체 exporter |
| LangSmith Observability Concepts | run/trace/thread/trajectory 4-계층 | SDK |
| Axon (danieltamas/axon) | 로그 파싱 정규화 패턴, zero-egress SQLite | 파서 자체, UI |
| ContextSniper | in-line middleware 통합 위치, recoverable compression 개념 | 압축 로직 |
| Anthropic Effective context engineering | compaction 트리거 정책, sub-agent 요약 정책 | 정책 구현 |
| MCP spec | JSON-RPC + transport 패턴 (참고용, 직접 사용 안 함) | client/server 구현 |

## 후보 명칭

`FlowProbe`는 편의를 위한 임시 표기일 뿐이다. 외부 공개 시점에 정식 명칭을 결정한다.

## 이 디렉토리만으로 시작하는 순서

1. [`OVERVIEW.md`](./OVERVIEW.md) — 무엇을 만드는지 한 번에 이해
2. [`DISCUSSION.md`](./DISCUSSION.md) — 요구·보류·결정·sibling 경계
3. [`LANDSCAPE.md`](./LANDSCAPE.md) — 영역 성숙도 + 경쟁 OSS 위치 요약
4. [`OPEN_RESEARCH_OPTIONS.md`](./OPEN_RESEARCH_OPTIONS.md) — 이번 사이클에서 검증할 질문과 비교 기준
5. `references/` — 설계 자료·조사·재사용 가능한 schema/recon (필요 시 참고)
6. 선택 전에는 후보 참조 구현의 이름이나 구조를 확정안처럼 사용하지 않는다.