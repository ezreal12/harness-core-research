---
id: src-002
fetched_at: 2026-08-24T10:30:00Z
url: https://pi.dev/
canonical_url: https://pi.dev/
source_type: documentation
title: "Pi — Build Your AI Coding Tool Your Way (official site)"
authors: []
organization: earendil-works / Pi
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of official landing page. Site는 동적이므로 본문 발췌는 fetch 시점의 정적 텍스트 요약에 의존.
---

# 원문 발췌 / 본문

## System Prompt Composition

- Pi는 미니멀 시스템 프롬프트를 사용하며 `SYSTEM.md`로 프로젝트별 교체·추가가 가능.
- 확장성 덕분에 컨텍스트 윈도우에 무엇을·어떻게 들일지에 대한 실제 컨텍스트 엔지니어링이 가능.

## AGENTS.md Loading

- 프로젝트 인스트럭션은 시작 시 `~/.pi/agent/`, 상위 디렉터리, 현재 디렉터리에서 로드됨.

## Skills

- 인스트럭션 + 도구의 capability 패키지. 온디맨드로 로드되어 prompt cache를 깨지 않으면서 점진적 노출(progressive disclosure)이 가능.

## Prompt Templates

- Markdown 파일로 저장되는 재사용 프롬프트. `/name` 타이핑으로 인라인 확장.

## Dynamic Context via Extensions

- Extension은 매 턴 시작 전에 메시지를 주입하거나, 메시지 히스토리를 필터링하거나, RAG를 구현하거나, 장기 메모리 시스템을 만들 수 있음.

## Compaction

- 컨텍스트 한계에 근접하면 오래된 메시지를 자동 요약. Extension으로 완전히 커스터마이즈 가능 — 토픽 기반 압축, 코드 인식 요약, 다른 요약 모델 사용 등.

## Modes

Pi는 네 가지 모드를 출시함:

- **Interactive** — 전체 TUI 경험
- **Print/JSON** — 스크립트용 `pi -p "query"`, 이벤트 스트림용 `--mode json`
- **RPC** — 비-Node 통합을 위한 stdin/stdout 위 JSON 프로토콜
- **SDK** — 애플리케이션에 Pi 임베드 (OpenClaw가 실사용 예시)

페이지 자체는 “ask” vs “edit”를 별도 모드 이름으로 문서화하지 않으며, 로딩 규칙 외에 구체적 입력-조립 파이프라인은 따로 설명하지 않음.

## Extensions

- Extension은 도구·커맨드·키보드 단축키·이벤트·전체 TUI에 접근 가능한 TypeScript 모듈. 추가 가능 항목: 서브에이전트, 플랜 모드, 권한 게이트, 경로 보호, SSH 실행, 샌드박싱, MCP 통합, 커스텀 에디터·상태바·오버레이.
- Extension은 npm 또는 git 기반 설치를 위해 Pi 패키지로 묶일 수 있음.

# 우리 프로젝트와의 연결

(2) lineage: Pi는 “프롬프트 = base + project context + skills + extensions”라는 명시적 적층 모델. “무엇이 어디서 합쳐지는지”가 공식 문서에서 명시됨 → lineage atlas 1차 참조.
(3) 포함/제외 이유: 캐시 보호를 위한 read-gated skills, SYSTEM.md 교체 시 기본 가이드라인·문서 포인터 자동 제외 같은 제외 규칙이 공개되어 있음 → 제외 이유 기록에 직접 활용.

# 추후 검증 필요

- 실제로 `~/.pi/agent/` → 부모 디렉터리 → cwd 순으로 어떤 merge 규칙(덮어쓰기 vs append)으로 합쳐지는지 코드/문서로 재확인.
- Prompt templates가 시스템 메시지로 들어가는지 사용자 메시지로 inline되는지 동작 차이.
- “RPC mode”가 시스템 프롬프트 구성을 어떻게 노출하는지.
