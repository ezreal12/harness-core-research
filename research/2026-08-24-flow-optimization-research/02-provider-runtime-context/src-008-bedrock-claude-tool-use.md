---
id: src-008
fetched_at: 2026-08-24T11:05:00Z
url: https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-anthropic-claude-messages-tool-use.html
canonical_url: https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-anthropic-claude-messages-tool-use.html
source_type: documentation
title: "Anthropic Claude tool use — Amazon Bedrock"
authors: ["AWS", "Anthropic"]
organization: AWS / Anthropic
published_or_released: 2026
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 AWS Bedrock 문서. clear_tool_uses_20250919와 mid-conversation tool changes(2026-07-01 beta)의 정밀 reference."
---

# 원문 발췌 / 본문

## Fine-grained tool streaming
Claude Sonnet 4.5, Claude Haiku 4.5, Claude Sonnet 4, Claude Opus 4에서 사용 가능. Claude가 도구 사용 파라미터를 buffering이나 JSON validation 없이 스트림해 large parameter 수신 latency 감소. `fine-grained-tool-streaming-2025-05-14` 헤더를 요청에 추가해 사용. 부분 JSON·invalid JSON 수신 가능성 있으므로 코드에서 처리 필요. 예: fine-grained 없을 때 15s 지연 vs 있을 때 3s 지연.

## Computer Use (Beta)
computer-use-2025-11-24, computer-use-2025-01-24, computer-use-2024-10-22 세 버전. 각 tool type은 모델 부분집합에서만 동작. `400 invalid_request_error`로 미지원 시 알려줌.

## Anthropic Defined Tools
Pre-defined 도구 모음: computer_*, text_editor_*, bash_*. Anthropic이 schema 정의, 애플리케이션이 실행. Anthropic 제공 도구는 `description`·`tool_schema` 필드 불필요.

## Automatic tool call clearing (Beta)
**핵심 기능**: 토큰 한계 접근 시 Claude가 자동으로 오래된 tool use result를 clear해 multi-turn 도구 사용에서 효율적인 컨텍스트 관리.

**Beta header**: `context-management-2025-06-27`을 `anthropic_beta`에 추가. `clear_tool_uses_20250919` 사용 지정 필요.

### `clear_tool_uses_20250919` 제어 옵션

| 옵션 | 설명 |
|------|------|
| `trigger` (기본: 100,000 input tokens) | 전략 활성화 시점 정의. 프롬프트가 이 임계 초과 시 clearing 시작. `input_tokens` 또는 `tool_uses` 단위 지정 |
| `keep` (기본: 3 tool uses) | clearing 후 보존할 최근 tool use/result pair 수. API가 가장 오래된 것부터 제거 |
| `clear_at_least` (옵션) | 전략 활성화 시 최소한 이만큼의 토큰을 clear하도록 보장. 이만큼을 clear할 수 없으면 전략 적용 안 함. prompt cache를 깨는 가치 판단에 유용 |
| `exclude_tools` (옵션) | 절대 clearing되지 않을 tool 이름 list |
| `clear_tool_inputs` (옵션, 기본 False) | tool call parameter도 결과와 함께 clear할지 제어. 기본은 결과만 clear, Claude의 원래 tool call은 유지 — 어떤 operation이 수행됐는지 Claude가 알 수 있게 |

**중요 캐시 노트**: "Tool clearing will invalidate your cache if your prefixes contain your tools."

**지원 모델**: Claude Sonnet 4/4.5, Claude Haiku 4.5, Claude Opus 4/4.1/4.5.

**CountTokens 미지원**: Bedrock은 현재 CountTokens API에서 `clear_tool_uses_20250919` 컨텍스트 관리 미지원.

응답의 `context_management.applied_edits`에 clearing 결과 보고: `cleared_tool_uses` (제거된 pair 수), `cleared_input_tokens` (총 제거 input 토큰).

## Memory Tool (Beta)
Claude Sonnet 4.5에 새로 추가. `context-management-2025-06-27` 헤더 필요. 도구 정의:
```json
{"type": "memory_20250818", "name": "memory"}
```
로컬 디렉토리 접근을 제공해 컨텍스트 창 밖 정보를 retrieve. Claude가 memory 디렉토리 확인 후 정보 기록하는 패턴.

## Cost considerations
- `tools` 파라미터는 tool 이름·설명·schema에서 추가 토큰 사용
- `tool_use` 블록은 요청·응답 양쪽에서 토큰 사용
- `tool_result` 블록은 요청에서 토큰 사용
- Anthropic 모델은 도구 사용을 활성화하는 special system prompt를 자동 포함 (모델별 159~530 토큰)

## Tool search tool (beta)
**Beta header**: `tool-search-tool-2025-10-19`. **InvokeModel·InvokeModelWithResponseStream API에서만 사용 가능**.

핵심: `defer_loading: true`로 표시된 도구는 컨텍스트 창에 정의가 로드되지 않음. Claude가 tool search 메커니즘으로 필요한 도구만 find·load.

**Custom tool search tools**: 임베딩 등으로 자체 구현 가능. 자체 tool search tool은 `defer_loading: false`, 다른 도구는 `defer_loading: true`로 정의. tool_reference block을 반환해야 함.

```json
{"type": "tool_reference", "tool_name": "get_weather"}
```

`tool_name`은 요청에서 `defer_loading: true`로 정의된 도구와 일치해야 함. Claude는 그 도구들의 전체 schema에 접근.

**에러 처리**:
- 모든 도구(검색 도구 포함)에 `defer_loading: true` 설정 시 400 오류
- 정의에 없는 도구에 대한 `tool_reference` 전달 시 400 오류

## Tool use examples (beta)
**Beta header**: `tool-examples-2025-10-29`. Claude Opus 4.5 지원.

`input_examples` 배열로 user-provided 예시 추가. 각 예시는 `input_schema`에 따라 valid해야 함:
- Required 필드는 최소 하나의 예시에 존재
- 필드 타입이 schema와 일치
- Enum 값이 허용된 set에서
- 검증 실패 시 어떤 예시가 실패했는지 상세한 400 오류

**제약**: 길이 제한은 도구 정의당 20 예시로 시작. server-side 도구에는 사용 불가.

## Mid-conversation tool changes (Beta)
**Beta header**: `mid-conversation-tool-changes-2026-07-01`. 현재 **Claude Opus 5만** 지원.

전체 `tools` 배열을 재전송(프롬프트 캐시 무효화)하는 대신 `role: "system"` 메시지의 `tool_addition`·`tool_removal` 블록으로 도구를 추가·제거.

```json
{
  "role": "system",
  "content": [
    {"type": "tool_removal", "tool": {"type": "tool_reference", "name": "get_weather"}},
    {"type": "tool_addition", "tool": {"type": "tool_reference", "name": "search_docs"}},
    {"type": "text", "text": "Tool set updated for phase 2."}
  ]
}
```

**Tool reference 변형**:
- `tool_reference`: name (top-level tools[]의 도구)
- `mcp_tool_reference`: server_name + name (단일 MCP 도구)
- `mcp_toolset_reference`: server_name (named MCP 서버의 전체 도구 set)

**시맨틱**:
- 사용 가능 도구 set은 `tools[]`의 모든 것에서 시작 (MCP resolution 후)
- 각 `tool_removal`이 도구 차감, `tool_addition`이 재추가
- `tool_removal`은 brief in-context notice 렌더링해 모델이 removed 도구 주변 plan 중지
- Mid-conversation tool changes는 constrained decoding을 trigger하지 않음 — `tool_choice`만 그 제어
- 요청당 최대 512 `tool_addition` 블록

**중요 캐시 효과**: mid-conversation tool change가 prompt cache를 보존 — 전체 tools[] 재전송과 달리.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 두 번째 행(Anthropic prompt caching, context editing, tool search·programmatic tool calling)에 직접 매핑되며, 다음 4가지 핵심 사실이 atlas에 추가된다:
1. **`clear_tool_uses_20250919`의 `clear_tool_inputs` 기본값이 False** — Claude는 "어� operation을 수행했는지"를 보기 위해 tool call 입력을 보존. 즉 우리 atlas가 "제외 이유"를 추적할 때 tool call input과 tool result가 다른 보존 정책을 가진다는 분기가 생긴다.
2. **`clear_at_least` 파라미터**는 prompt cache 깨는 비용 vs clearing 가치 trade-off를 명시적으로 모델링 — 우리 평가에서 cache hit rate vs context 정확성 trade-off의 정량 baseline.
3. **Mid-conversation tool changes(2026-07-01)**는 prompt cache를 보존하면서 도구를 추가·제거 — Atlas의 lineage에서 "대화 중간에 도구 set이 바뀌었다"는 사실이 cache 친화적으로 발생할 수 있다는 새로운 분기.
4. **`trigger` 기본값 100,000 input tokens, `keep` 기본값 3 tool uses** — 우리 평가에서 Anthropic 기본 정책의 베이스라인으로 직접 사용 가능.

# 추후 검증 필요

- `clear_tool_uses_20250919`이 prompt cache에 미치는 영향이 `clear_at_least` 외 다른 조건에서도 다를 수 있는지 — 별도 캐시 정책 문서 확인 필요.
- "Tool clearing will invalidate your cache if your prefixes contain your tools" — 정확히 어떤 prefix 구성에서 무효화가 일어나는지 실험적 데이터 부재.
- Mid-conversation tool changes가 다른 Claude 모델로 확장될 계획은 별도 로드맵 확인 필요.
