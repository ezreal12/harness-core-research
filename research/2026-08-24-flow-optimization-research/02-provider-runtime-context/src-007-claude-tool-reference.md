---
id: src-007
fetched_at: 2026-08-24T11:00:00Z
url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference
canonical_url: https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference
source_type: documentation
title: "Tool reference — Claude Platform Docs"
authors: ["Anthropic"]
organization: Anthropic
published_or_released: 2026
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 Claude Platform 문서. 도구 정의의 defer_loading·allowed_callers·cache_control 상호작용에 관한 정밀 레퍼런스."
---

# 원문 발췌 / 본문

## Anthropic 제공 도구 분류
Anthropic은 두 종류 제공: Anthropic 인프라에서 실행되는 **server tools**와, Anthropic이 schema를 정의하고 애플리케이션이 실행을 처리하는 **client tools**. 둘 다 사용자 정의 도구와 함께 요청의 `tools` 배열에 등장.

## Tool Versioning
대부분의 Anthropic 제공 도구는 `type` 문자열에 `_YYYYMMDD` 접미사. 도구의 동작·schema·모델 지원이 변하면 새 버전 출시. 기존 통합을 위해 이전 버전도 유지.

**버전 관계 유형**:
- **Capability-keyed**: `web_search_20260209`·`web_fetch_20260209`는 dynamic content filtering 추가; `web_fetch_20260309`은 cache-bypass 옵션 추가; `web_search_20260318`·`web_fetch_20260318`은 response-inclusion 제어 추가. `code_execution_20260120`은 샌드박스 내 programmatic tool calling 추가; `code_execution_20260521`은 cell당 시간 한계를 도구 설명에 명시. 새·이전 모두 current.
- **Model-keyed**: `text_editor_20250728`은 Claude 4 이후 모델용, `text_editor_20250124`은 이전 모델용.
- **Variant, not version**: `tool_search_tool_regex_20251119`와 `tool_search_tool_bm25_20251119`는 함께 출시된 두 검색 알고리즘. 어느 것도 다른 것을 대체하지 않음.
- **Legacy**: `code_execution_20250522`은 Python만 지원. `code_execution_20250825`은 Bash·파일 연산 추가.
- **Successor**: `computer_toolset_20260801`은 `computer_20251124`·`computer_20250124`의 stable successor; 기존 통합용으로 유지.

## Client Toolsets
**Computer use tool**·**browser use tool**은 Anthropic 정의 client toolset: `tools`의 한 entry가 fixed 멤버 도구 set을 선언(이름·설명·input schema Anthropic 정의, 애플리케이션이 모든 호출 실행). Entry는 `name`을 가지지 않음(dated `type`이 멤버 이름을 고정). `configs`, `cache_control`, `allowed_callers`(`["direct"]`만 허용)는 옵션.

## 도구 정의 속성

| 속성 | 목적 | 사용 가능 | 가이드 |
|------|------|----------|------|
| `cache_control` | 도구 정의에 prompt-cache breakpoint 설정 | 모든 도구 (computer·browser toolset은 entry 자체에) | Prompt caching |
| `strict` | 도구 이름·input의 schema validation 보장 | `mcp_toolset`, `computer_toolset`, `browser_toolset` 제외 모든 도구 | Strict tool use |
| `defer_loading` | 초기 system prompt에서 도구 제외, tool search가 `tool_reference`를 반환할 때 on-demand 로드 | 모든 도구 (mcp_toolset은 별도) | Tool search tool |
| `allowed_callers` | 도구를 호출할 수 있는 caller 제한 | 모든 도구 (mcp_toolset 제외; computer·browser toolset은 `["direct"]`만) | Programmatic tool calling |
| `input_examples` | 예시 input 객체 제공, 도구 호출 방식 학습 도움 | server 도구 제외 사용자 정의·Anthropic-schema client 도구 | Define tools |
| `eager_input_streaming` | fine-grained input streaming 활성화 (latency 민감) | 사용자 정의 도구만 | Fine-grained tool streaming |

## `defer_loading`과 prompt caching의 상호작용 (가장 중요한 부분)
**Tools with `defer_loading: true` are stripped from the rendered tools section before the cache key is computed. They don't appear in the system-prompt prefix at all.**

즉 cache key 계산 전에 deferred 도구가 rendered tools section에서 제거되고, system-prompt prefix에 등장하지 않음. Tool search가 deferred 도구를 발견해 `tool_reference`를 반환할 때, 도구의 전체 정의는 prefix가 아닌 그 시점의 conversation body에 inline 확장.

이것은 **`defer_loading: true`가 prompt cache를 보존**한다는 의미. 기존 cache entry를 무효화하지 않고 deferred 도구를 요청에 추가 가능, 도구가 발견된 turn과 호출된 turn 모두에서 cache 유효.

## `allowed_callers` 값
조합 가능한 값:
- `"direct"`: 모델이 `tool_use` 블록에서 직접 호출 가능 (생략 시 기본)
- `"code_execution_20260120"`: `code_execution_20260120` 이후 샌드박스 내 실행 코드가 호출 가능

`"code_execution_20260521"`도 accepted, interchangeable. Response block은 어느 버전을 선언해도 caller를 `code_execution_20260120`으로 tag.

`"direct"`를 배열에서 생략(예: `["code_execution_20260120"]`)하면 Claude는 코드 실행 내에서만 도구 호출하도록 가이드됨. 응답의 `tool_use` 블록에는 caller 식별 `caller` 필드 포함.

# 우리 프로젝트와의 연결

이 문서는 src-001(Advanced Tool Use 블로그)의 기술적 디테일을 검증하는 정식 reference. 핵심 atlas 연결: **`defer_loading: true`가 cache key 계산 *전에* deferred 도구를 제거**한다는 사실은 우리 atlas가 "캐시 친화 vs 캐시 비친화 도구" 분류를 만들 때 명확한 분기점을 제공한다. 또한 `code_execution_20260120` vs `code_execution_20260521`이 caller 식별에서 interchangeable하다는 사실은 PTC의 lineage 추적에서 응답 `caller` 필드만 보면 caller 버전을 확정할 수 없다는 사각지대를 만든다(블랙박스 관측 공백). Client toolset이 Claude Managed Agents에서 지원되지 않는다는 점은 atlas가 폐쇄형 환경과 OSS 환경을 비교할 때 "어디서 무엇이 가능한가"의 한 분기를 만든다.

# 추후 검증 필요

- `code_execution_20260521`의 "cell당 시간 한계" 구체 값이 명시되어 있지 않음 — 별도 code execution 페이지 확인 필요.
- `tool_search_tool_regex` vs `tool_search_tool_bm25`의 정확도 비교 데이터 부재 — Anthropic 평가 결과 확인 필요.
- MCP connector(`mcp_toolset`)의 도구별 defer_loading 작동 방식이 별도 페이지에서 어떻게 설명되는지 확인 필요.
