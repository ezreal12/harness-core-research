---
id: src-003
fetched_at: 2026-08-24T10:40:00Z
url: https://platform.openai.com/docs/guides/compaction
canonical_url: https://developers.openai.com/api/docs/guides/compaction
source_type: documentation
title: "Compaction in the API"
authors: ["OpenAI"]
organization: OpenAI
published_or_released: 2026
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "OpenAI 공식 문서. platform.openai.com에서 developers.openai.com으로 301 redirect되어 후속 URL로 fetch 성공."
---

# 원문 발췌 / 본문

OpenAI Responses API의 Compaction 기능은 긴 대화에서 컨텍스트 크기를 줄이면서 다음 턴에 필요한 state를 보존해 품질·비용·지연을 균형 있게 만든다.

## Compaction 작동 방식
이 과정은 **encrypted, opaque compaction item**을 반환한다. 이 아이템은 더 적은 토큰으로 이전 state와 reasoning을 다음 run으로 전달한다. 사람이 해석할 수 있도록 설계되지 않았다.

## 두 가지 접근

### 1. Server-Side Compaction
Responses 요청에 `context_management`와 `compact_threshold`를 설정해 활성화. 렌더링된 토큰 수가 임계를 넘으면 서버가 동일 스트림 내에서 자동으로 compaction을 트리거한다 — 별도 endpoint 호출 불필요.

**핵심 세부사항**:
- 응답 스트림에 encrypted compaction item 포함
- `store=false`와 결합 시 ZDR-friendly
- output item을 append한 후, 가장 최근 compaction item 이전의 item을 drop해 long-tail latency 감소 가능
- `previous_response_id` chaining을 사용 중이라면 수동 prune 금지

**패턴**:
```python
context_management=[{"type": "compaction", "compact_threshold": 200000}]
```

### 2. Standalone Compact Endpoint (`/responses/compact`)
stateless compaction을 위한 명시적 제어. 전체 컨텍스트 창(messages, tools, other items)을 보내면 endpoint가 다음 `/responses` 호출에 전달할 compacted window를 반환.

**중요 제약**:
- 완전 stateless, ZDR-friendly
- 입력은 여전히 모델 컨텍스트 창에 맞아야 함
- **출력을 prune 금지** — 반환된 window를 그대로 다음 호출에 전달
- Compacted output에 compaction item 이상의 retained item이 포함될 수 있음

## 트리거 조건

| 모드 | 트리거 |
|------|--------|
| Server-side | 렌더링된 토큰 수가 `compact_threshold`를 넘을 때 |
| Standalone | `/responses/compact`에 대한 수동 호출 |

## 핵심 파라미터
- **`context_management`** — compaction config object를 포함하는 배열
- **`type: "compaction"`** — compaction 모드 지정
- **`compact_threshold`** — 자동 트리거용 토큰 임계값 (예: `200000`)
- **`store: false`** — ZDR 컴플라이언스 권장

## Manual Truncation과의 비교
Manual truncation은 메시지를 drop하는 client-side 로직이 필요해 중요한 reasoning·state 손실 위험이 있음. Compaction은 "key prior state and reasoning"을 의도적으로 보존하는 opaque encrypted item 사용 — naive truncation이 복제할 수 없는 능력. 또 latency 이점: 가장 최근 compaction item 이전 item을 prune하면 요청이 작아져 long-tail latency 감소. 반면 standalone endpoint output은 "returned window is the canonical next context window"이므로 절대로 prune 금지.

## Chaining 패턴
**Stateless input-array chaining**: output item(compaction item 포함)을 다음 input 배열에 append.
**`previous_response_id` chaining**: 매 턴 새로운 user message만 전달; response ID로 carry forward.

## 예시 (Standalone, Python)
```python
compacted = client.responses.compact(
    model="gpt-5.6",
    input=long_input_items_array,
)

next_input = [
    *compacted.output,
    {"type": "message", "role": "user", "content": user_input_message()},
]

next_response = client.responses.create(
    model="gpt-5.6",
    input=next_input,
    store=False,
)
```

## 요약
Compaction은 OpenAI의 client-side truncation 대신 opaque·encrypted state 요약을 통한 긴 대화 관리 메커니즘. 자동 server-side 트리거(`compact_threshold`) 또는 명시적 `/responses/compact` 호출 두 모드를 제공하며, 둘 모두 필수 컨텍스트를 보존하면서 토큰 사용을 줄이도록 설계.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 첫 번째 행("OpenAI 최신 모델의 reasoning effort, compaction, tool search·programmatic tool calling")의 compaction 부분과 직접 매핑. 특히 OpenAI의 compaction이 **encrypted opaque item**이라는 점이 우리 atlas의 "포함/제외 이유 기록" 공백에 핵심 단서다 — 왜 어떤 토큰이 보존되고 어떤 토큰이 폐기되는지 모델은 알 수 없고, 호출자도 decrypted 결과를 볼 수 없으므로 카운터팩추얼 리플레이 시 "제외 이유"를 외부에서 단언할 수 없다. `compact_threshold=200000`이라는 구체 값은 우리 평가에서 캐시/지연/품질을 함께 측정할 때 임계값 sweep의 기준점이 된다.

# 추후 검증 필요

- OpenAI Responses API의 compaction이 정확히 어떤 모델(`gpt-5.6` 등)에서만 동작하는지 별도 API reference 확인.
- "encrypted, opaque compaction item"이 ZDR과 어떻게 결합되는지(키 관리 방식) — API 문서에서 별도 항목 확인 필요.
- compaction의 정확도 손실 곡선이 정량적으로 제시되어 있는지 확인 필요.
