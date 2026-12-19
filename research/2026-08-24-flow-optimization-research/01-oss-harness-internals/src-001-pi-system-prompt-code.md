---
id: src-001
fetched_at: 2026-08-24T10:30:00Z
url: https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/system-prompt.ts
canonical_url: https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/system-prompt.ts
source_type: oss-code
title: "Pi coding-agent system-prompt.ts (buildSystemPrompt)"
authors: ["Mario Zechner (earendil-works)"]
organization: earendil-works / Pi
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of GitHub blob URL; raw file URL 404 from this fetch client so content extracted from blob page summary.
---

# 원문 발췌 / 본문

`buildSystemPrompt(options: BuildSystemPromptOptions): string` 가 `packages/coding-agent/src/core/system-prompt.ts` 에 정의됨. 옵션:

- `customPrompt` — 기본 프롬프트를 통째로 대체
- `selectedTools` — 기본값 `["read", "bash", "edit", "write"]`
- `toolSnippets` — 도구별 한 줄 설명. 스니펫이 제공된 도구만 리스트에 등장
- `promptGuidelines` — 기본 가이드라인에 추가되는 bullet들
- `appendSystemPrompt` — 만들어진 프롬프트 끝에 덧붙임
- `cwd` — 작업 디렉터리 (백슬래시 → 슬래시)
- `contextFiles` — 미리 로드된 `{ path, content }` 페어
- `skills` — 미리 로드된 `Skill[]`

## 조립 순서

1. **`customPrompt` 분기**: 있으면 `customPrompt + appendSection + (옵션) <project_context> + (옵션) skills + cwd 라인` 반환. skills는 read 도구가 사용 가능할 때만 주입 (`!selectedTools || selectedTools.includes("read")`).
2. **기본 분기**: Role line → Tools list (`toolSnippets`로 필터) → Guidelines (동적 + 상시) → Pi 문서 포인터 → `appendSystemPrompt` → `<project_context>` 블록 (`contextFiles`에서) → Skills (read 있을 때만) → cwd 푸터.

## Tools List

> "A tool appears in Available tools only when the caller provides a one-line snippet."

```ts
const tools = selectedTools || ["read", "bash", "edit", "write"];
const visibleTools = tools.filter((name) => !!toolSnippets?.[name]);
const toolsList = visibleTools.length > 0
  ? visibleTools.map((name) => `- ${name}: ${toolSnippets![name]}`).join("\n")
  : "(none)";
```

## Guidelines

`Set`으로 중복 제거. 조건부 규칙:

- `bash` 있고 `grep`/`find`/`ls` 없으면: `"Use bash for file operations like ls, rg, find"`
- 상시: `"Be concise in your responses"`, `"Show file paths clearly when working with files"`
- + `promptGuidelines`에서 trim된 non-empty 항목들

## Project Context Files

`contextFiles.length > 0`일 때:

```
<project_context>
Project-specific instructions and guidelines:
<project_instructions path="...">content</project_instructions>
</project_context>
```

`AGENTS.md` 류는 caller가 미리 로드해 여기 전달함.

## Skills

`formatSkillsForPrompt(skills)` (`./skills.ts`)가 read 도구가 있을 때만 렌더링.

## 주요 관찰

- 컨텍스트 항목(tools/skills/AGENTS.md) 자체를 **자동으로 발견·로드하지 않음**. 옵션으로 미리 resolved 된 상태로 받고, 순서 규칙·도구 가용성 게이팅만 담당.
- `customPrompt` 분기는 tools/guidelines/doc 포인터를 건너뛰고 `appendSystemPrompt` + project context + skills(read-gated) + cwd만 쌓음.

# 우리 프로젝트와의 연결

(2) lineage: Pi의 입력은 `customPrompt → tools(스니펫 게이팅) → guidelines → APPEND_SYSTEM → <project_context>(AGENTS.md류) → skills(read-gated) → cwd`의 순서로 정해진 결정적 사슬. 컨텍스트의 “포함/제외” 경계가 함수 인자 단위로 노출됨 → lineage atlas에 그대로 매핑 가능.
(3) 포함/제외 이유: 도구 스니펫 미제공 → 자동 제외, read 없음 → skills 제외, `customPrompt` → guidelines/doc 포인터 통째 제외. 제외 이유가 코드 한 줄 단위로 추적 가능.

# 추후 검증 필요

- `buildSystemPrompt` 호출자(어떤 layer가 `contextFiles`/`skills`를 채워 넣는지) 트리시 추적.
- 실제 `pi/` CLI의 디렉터리 traversal 로직(어디까지 부모 디렉터리로 올라가 `AGENTS.md`/`CLAUDE.md`를 합치는지).
- `appendSection` 내부가 무엇을 렌더하는지(`appendSystemPrompt`이 그대로 들어가는지, 섹션 헤더를 붙이는지) 본 파일로 확인.
