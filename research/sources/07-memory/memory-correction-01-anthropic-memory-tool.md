---
url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
title: "Memory tool — Claude API docs"
fetched_at: 2026-08-31
source_type: docs
relevance: memory-correction
authors: ["Anthropic"]
year: 2025
venue: Anthropic Platform Documentation (tool version memory_20250818)
---

# Anthropic Memory Tool — File-based Persistent Memory

## 핵심 발췌
> "The memory tool lets Claude store and retrieve information across conversations in a directory of memory files. Claude can create, read, update, and delete files that persist between sessions, building up knowledge over time without keeping everything in the context window."
>
> "Memory supports just-in-time context retrieval. Rather than loading all relevant information up front, an agent records what it learns in memory files and reads them back on demand."

## 6가지 memory 명령 (file operations)
| 명령 | 동작 | 반환 |
|---|---|---|
| **view** | 디렉토리 listing 또는 file content + line numbers | size + path 목록, 또는 line-numbered content |
| **create** | 새 파일 생성 (`file_text`) | "File created successfully at: {path}" |
| **str_replace** | old_str → new_str로 치환 (old_str 없으면 삭제) | "The memory file has been edited." |
| **insert** | `insert_line` 위치에 `insert_text` 삽입 | "The file {path} has been edited." |
| **delete** | 파일/디렉토리 삭제 (recursive) | "Successfully deleted {path}" |
| **rename** | old_path → new_path로 이동 | "Successfully renamed {old_path} to {new_path}" |

## 클라이언트 측 구현 책임
- Path traversal 보호: `/memories/../../secrets.env` 같은 공격 차단. 모든 path는 `/memories` prefix 검증 후 canonical resolution.
- 민감 정보 필터링.
- 파일 크기 제한, line limit (999,999).
- **메모리 만료(Expiration)**: "Periodically delete memory files that haven't been accessed in a long time." — 명시적 권장.

## 자동 주입 system prompt
```text
IMPORTANT: ALWAYS VIEW YOUR MEMORY DIRECTORY BEFORE DOING ANYTHING ELSE.
MEMORY PROTOCOL:
1. Use the `view` command of your `memory` tool to check for earlier progress.
2. ... (work on the task) ...
   - As you make progress, record status / progress / thoughts etc in your memory.
ASSUME INTERRUPTION: Your context window might be reset at any moment, so you risk losing any progress that is not recorded in your memory directory.
```

## Multisession Software Development Pattern
1. Initializer session: progress log + feature checklist + startup script 설정.
2. 후속 세션: 메모리 파일을 먼저 읽고 프로젝트 상태 복원.
3. 세션 종료 시 progress log 업데이트.
- 핵심 원칙: "Work on one feature at a time. Mark a feature complete only after end-to-end verification confirms it works."

## Context editing / Compaction 통합
- Context editing: tool result를 클라이언트 측에서 clear.
- Compaction: 서버 측에서 older context를 자동 요약.
- 둘 다 memory와 함께 사용 권장: "compaction keeps the active context small without client-side bookkeeping, and memory preserves the information that must survive summarization."

## 2026-08 기준
- Claude 4 이상 모델에서 사용 가능.
- Python/TypeScript/C#/Java SDK는 베타 헬퍼 제공 (`BetaLocalFilesystemMemoryTool`, `BetaAbstractMemoryTool` 등).
- tool type 식별자: `memory_20250818`.

## 이 출처가 "잘못된 기억의 정정"과 관련된 이유
공식 도구 문서가 "잘못된 기억"을 어떻게 정정·삭제·대체할지를 명시한 거의 유일한 프로덕션 reference. `str_replace` (부분 치환), `create` (덮어쓰기), `delete` (완전 삭제), `rename` (재구성)이 핵심 수정 도구이며, "Periodically delete memory files that haven't been accessed in a long time"는 staleness + correction을 결합한 만료 정책의 예시다. "ASSUME INTERRUPTION" 프롬프트는 잘못된/오래된 메모리에 의존하지 말고 매 세션 view로 검증하라는 권고다.
