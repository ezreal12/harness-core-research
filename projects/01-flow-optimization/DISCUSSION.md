# DISCUSSION — 요구·보류·결정·sibling 경계

## 확정된 연구/개발 방향

> **모든 부분은 전부 직접 구현하되, 참고가 가능한 OSS들의 관련 부분들은 참고하며 작업한다.**

- FlowProbe의 모든 구성요소(capture layer, manifest schema, replay engine, privacy enforcement, eval/test runner, mock LLM server)를 직접 구현한다.
- 설계 단계에서 공개 OSS의 검증된 패턴·스키마·reference를 참고한다. 단, 코드를 가져다 쓰거나 의존성을 추가하지는 않는다.
- 외부 OSS의 신규 기능에 의존하거나, 그 OSS가 우리 기능을 제공해 주기를 기다리지 않는다.

## 요구

다음 질문에 답하는 분석 기반을 만든다:

- 모델이 어떤 컨텍스트를 왜 받았는지 설명하고 재현할 수 있는가.
- 컨텍스트 조각을 제거·요약·교체했을 때 품질·비용·안전성이 어떻게 달라지는가.
- 원문 개인정보를 중앙 관측 서비스에 복제하지 않고도 실행 원인을 분석할 수 있는가.
- context·memory·tool·sub-agent 경계를 넘어 데이터 출처·민감도·권한 표시를 보존할 수 있는가.
- 같은 개선이 Pi와 Hermes처럼 다른 구조의 하네스에서도 재현되는가.

## 이 프로젝트가 아닌 것 (보류)

- 단순 프롬프트 템플릿 모음
- 기존 제공자의 `reasoning effort`, prompt caching, compaction을 그대로 재구현하는 일
- 범용 "토큰 절약기"를 먼저 만들고 효용을 나중에 찾는 일
- Pi 또는 Hermes의 포크를 제품으로 확정하는 일
- 메모리 수명주기, 보안 정책, 트랜잭션 복구 자체를 이 프로젝트가 소유하는 일 (입력 흐름에 미치는 영향만 측정)
- **기존 OSS의 의존성 추가** — 모든 구현은 자체 코드 (참고는 참고로 끝)

## 부모 프로젝트 규약과의 정렬

- **P0 공통 trace schema + replay corpus**: 이 프로젝트가 첫 deliverer. manifest v1이 schema 후보.
- **P1 typed invariant + policy-aware optimizer**: 후속 단계. manifest가 invariant checker의 입력.
- **P2 confidential/local deployment profile**: 더 후속. manifest가 envelope으로 wrap되는 형태.

## 보존 원칙

- OSS는 commit 고정 (Pi `a1f955e9...`, Hermes `530028c...`).
- 폐쇄형·managed 하네스(Claude Code, Cursor, Codex)는 버전·날짜·설정·telemetry만 사용, 내부 동작 추측 금지.
- 모든 trace는 **민감 원문 없이** 기록. 동일 trace를 여러 하네스에서 재현 가능해야 함.
- 측정값은 **한 번에 변수 하나만** 바꿔서 모음.
- 성공률 + 비용을 함께 보고. 공급자 주장과 직접 측정값을 구분.

## 다른 프로젝트와의 경계

- **02-security**: 보안은 sibling 02가 소유. FlowProbe는 manifest만 제공. envelope은 02가 wrap.
- **03-transactions-recovery**: 외부 효과의 안전한 실행·조정은 03이 소유. FlowProbe는 `tool_*` / `state_changed` 이벤트 측정.
- **04-memory-history**: 메모리 lifecycle은 04가 소유. FlowProbe는 `memory_*` 이벤트의 입력 흐름 합류 측정.
- **05-overreasoning**: 실행 낭비는 05가 소유. 같은 trace 위에서 분리 측정.

## 참고 대상 OSS (차용 범위 명시)

| OSS | 참고 지점 (차용) | 차용하지 않음 |
|---|---|---|
| Claude Code Hook Schema | capture 이벤트 emit 형식 | hook 코드 자체 |
| OpenTelemetry GenAI semconv | `gen_ai.*` attribute 네임스페이스 | exporter |
| OpenInference spec | span kind, token lineage attribute | exporter |
| LangSmith Observability Concepts | run/trace/thread/trajectory 4-계층 | SDK |
| Axon (danieltamas/axon) | 로그 파싱 정규화, zero-egress SQLite 패턴 | 파서, UI |
| ContextSniper | in-line middleware 통합 위치, recoverable compression 개념 | 압축 로직 |
| Anthropic Effective context engineering | compaction 트리거 정책, sub-agent 요약 정책 | 정책 구현 |
| MCP spec | JSON-RPC + transport 패턴 (참고용) | client/server 구현 |
| NIAH v2 | recipe + 1-row-per-cell JSONL 패턴 | planted needle + judge |
| vLLM Prefix Caching | `parent_hash + block_tokens + extras` hash 설계 | cache engine |

## 부모 baseline

- Pi: commit `a1f955e9f47fd3379b44f4aace65ab916c80519a` (earendil-works/pi)
- Hermes Agent: commit `530028c213ae9eed5d7f1a826451e0edf24a11d2` (NousResearch/hermes-agent)
- 경쟁 baseline: Microsoft Agent Framework Harness, AWS AgentCore Harness

## 차기 단계

이 문서와 함께 [`OVERVIEW.md`](./OVERVIEW.md), [`LANDSCAPE.md`](./LANDSCAPE.md), [`OPEN_RESEARCH_OPTIONS.md`](./OPEN_RESEARCH_OPTIONS.md)를 읽고 사용자 사인오프 후 prototype 디렉토리 구조 결정 → 어댑ter 5종 직접 구현 시작.

## 메타

- 작성일: 2026-08-26
- 직전: `references/` 폴더에 리서치·recon·schema 자료 보존
- 차기: 사용자 사인오프 → Round 1 구현 (첫 byte-stable replay)