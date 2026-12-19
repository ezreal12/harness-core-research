---
id: src-001
fetched_at: 2026-08-24T10:30:00Z
url: https://www.anthropic.com/engineering/advanced-tool-use
canonical_url: https://www.anthropic.com/engineering/advanced-tool-use
source_type: blog
title: "Introducing advanced tool use on the Claude Developer Platform"
authors: ["Bin Wu", "Adam Jones", "Artur Renault", "Henry Tay", "Jake Noble", "Noah Picard", "Sam Jiang"]
organization: Anthropic
published_or_released: 2025-11-24
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 블로그. WebFetch로 본문 발췌 성공."
---

# 원문 발췌 / 본문

Anthropic이 2025-11-24에 발표한 Claude Developer Platform의 Advanced Tool Use는 세 가지 베타 기능을 묶어 공개한 묶음이다: Tool Search Tool, Programmatic Tool Calling (PTC), Tool Use Examples. 모두 "dynamic tool discovery, execution, and learning"을 표방한다. 세 기능을 사용하려면 `advanced-tool-use-2025-11-20` 베타 헤더가 필요하다.

## 1. Tool Search Tool
**문제**: MCP tool definition이 작업 시작 전에 큰 컨텍스트를 차지함. 5개 서버(GitHub/Slack/Sentry/Grafana/Splunk), 58개 도구로 약 55K 토큰을 사용. 관찰 사례는 134K 토큰까지 도달.

**해결**: 도구 정의에 `defer_loading: true` 표시. Claude는 Tool Search Tool 자체와 항상 로드해야 하는 critical 도구만 본 상태에서 시작, 나머지는 on-demand로 검색.

**토큰 절감**: 전통 ~77K 토큰 → Tool Search Tool 사용 시 ~8.7K 토큰 (95% 컨텍스트 보존, 85% 감소).

**MCP eval 정확도 개선**:
- Opus 4: 49% → 74%
- Opus 4.5: 79.5% → 88.1%

**적합 시점**: 정의가 10K 토큰 초과, 정확도 문제 존재, 10+ 도구 보유, 여러 MCP 서버.

**덜 적합**: 도구 10개 미만, 모든 도구를 자주 사용, 정의가 컴팩트.

**Prompt caching과의 상호작용**: "Tool Search Tool doesn't break prompt caching because deferred tools are excluded from the initial prompt entirely." (deferred 도구가 초기 프롬프트에서 제외되므로 캐시 무효화 없음)

## 2. Programmatic Tool Calling (PTC)
**문제**: 각 도구 호출은 전체 추론 패스를 필요로 하고, 중간 결과가 컨텍스트에 쌓임.

**해결**: Claude가 `asyncio.gather`, `allowed_callers`, 코드 실행 샌드박스를 사용해 도구를 오케스트레이션하는 코드 작성. 도구 결과는 Claude 컨텍스트가 아니라 스크립트로 반환. 최종 코드 출력만 컨텍스트로 진입.

**예시 워크플로우**: 20명 직원 예산 준수 점검. 전통적 방식은 2,000+ line item(50KB+)을 컨텍스트로 반환. PTC는 예산 초과한 2-3명 직원만 반환 (~1KB).

**측정된 효율 개선**:
- 토큰 감소: 43,588 → 27,297 (37% 감소)
- 지연: 20+ 도구 호출에 대한 19+ 추론 패스 제거
- 지식 검색 정확도: 25.6% → 28.5%
- GIA 벤치마크: 46.5% → 51.2%

**적합 시점**: 집계를 필요로 하는 대규모 데이터셋 처리, 3+ 종속 호출의 다단계 워크플로우, 병렬 연산, 중간 데이터가 추론에 영향을 주지 않아야 함.

**덜 적합**: 단일 도구 호출, Claude가 모든 중간 결과에 대해 추론해야 함, 빠른 작은 조회.

## 3. Tool Use Examples
**문제**: JSON Schema는 구조는 정의하지만 사용 패턴, 형식 규약, 파라미터 상관관계를 표현하지 못함.

**해결**: `input_examples` 배열로 구체적 도구 호출 예시를 제공. Claude는 예시로부터 암묵적으로 규약을 학습.

**정확도 개선**: 72% → 90% (복잡한 파라미터 처리, 내부 테스트).

**적합 시점**: 복잡한 중첩 구조, 포함 패턴이 있는 많은 옵션 파라미터, 도메인별 규약, disambiguation이 필요한 유사 도구들.

## 계층화 전략
블로그는 가장 큰 병목부터 다루라고 권장:
- 도구 정의에서 발생하는 컨텍스트 비대화 → Tool Search Tool
- 큰 중간 결과 → Programmatic Tool Calling
- 파라미터 오류 → Tool Use Examples

## 코드 예
```python
client.beta.messages.create(
    betas=["advanced-tool-use-2025-11-20"],
    model="claude-sonnet-4-5-20250929",
    max_tokens=4096,
    tools=[
        {"type": "tool_search_tool_regex_20251119", "name": "tool_search_tool_regex"},
        {"type": "code_execution_20250825", "name": "code_execution"},
    ]
)
```

## 생산 사례
- **Claude for Excel**은 PTC를 사용해 컨텍스트 과부하 없이 수천 행의 스프레드시트를 수정.

# 우리 프로젝트와의 연결

이 출처는 LANDSCAPE_AND_SOURCES.md의 첫 번째 행 "Anthropic prompt caching, context editing, tool search·programmatic tool calling" 영역의 가장 권위 있는 1차 출처이며, 다섯째/여섯째 공백인 "다중 메트릭+노출"과 "블랙박스 관측"에 직접 매핑된다. PTC가 43,588→27,297 토큰(37% 감소), 지연에서 19+ 추론 패스를 제거했다는 정량 데이터는 우리 카운터팩추얼 리플레이 설계에서 "컨텍스트 비대화→도구 호출 비대화→지연 증가"의 인과 경로를 검증하는 베이스라인이 된다. Tool Search Tool이 prompt caching을 깨지 않는다는 사실은 캐시 친화 도구/비친화 도구의 분리라는 atlas의 한 분기를 만든다.

# 추후 검증 필요

- Tool Search Tool의 95% 컨텍스트 보존/85% 토큰 감소 수치는 내부 MCP 평가 결과이며, 공개된 MCP 평가 데이터셋이 별도로 존재하는지 확인 필요.
- 19+ 추론 패스 제거 수치의 정확한 도구 호출 수(워크로드 정의) 확인.
- Programmatic Tool Calling의 BrowseComp/DeepSearchQA 11% 성능 향상, 24% 토큰 감소는 별도 출처(src-002)에서 재확인 필요.
