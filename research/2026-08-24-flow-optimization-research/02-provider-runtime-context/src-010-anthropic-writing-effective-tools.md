---
id: src-010
fetched_at: 2026-08-24T11:25:00Z
url: https://www.anthropic.com/engineering/writing-tools-for-agents
canonical_url: https://www.anthropic.com/engineering/writing-effective-tools-for-agents
source_type: blog
title: "Writing effective tools for AI agents — using AI agents"
authors: ["Anthropic"]
organization: Anthropic
published_or_released: 2025-10-09
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 Anthropic 블로그. 도구 설계의 6가지 원칙 (도구 선택, namespacing, 의미적 컨텍스트 반환, 토큰 효율, 설명 prompt-engineering, 공통 특성)."
---

# 원문 발췌 / 본문

## 핵심 개념: 비결정론적 계약으로서의 도구
전통적 소프트웨어는 **결정론적 시스템** 사이의 계약을 확립. 도구는 **비결정론적 에이전트**와 결정론적 시스템 사이의 새로운 계약을 대표. 이는 소프트웨어 설계의 재사고를 요구 — 다른 개발자용 도구가 아닌 제한된 컨텍스트 vs 저렴한 컴퓨터 메모리 같은 distinct "affordance"를 가진 에이전트용 도구 설계.

## 개발 프로세스

### 1. 프로토타입 구축
빠른 프로토타입 세워 로컬 테스트. Claude Code를 문서(예: `llms.txt` 파일)와 함께 사용. 로컬 MCP 서버 또는 Desktop extension (DXT)로 도구 wrap. `claude mcp add <name> <command> [args...]`로 연결. 직접 테스트하고 user feedback 수집.

### 2. 평가 실행
간단한 agentic loop 사용(LLM API·tool call과 while-loop). 도구 호출 전 추론·피드백 블록 출력 지시 (chain-of-thought 트리거). **Interleaved thinking** Claude에 켜기. 메트릭 추적: runtime, token consumption, tool errors, call counts. Held-out test set으로 overfitting 방지.

### 3. 강한 평가 태스크 생성
강한 태스크는 실제 사용에 grounded, 다중 tool call 필요:
- 다음 주 Jane과의 meeting schedule, 노트 첨부, conference room 예약
- 중복 청구에 대한 모든 log entry 검색, 영향 범위 결정
- 취소하는 고객을 위한 retention offer 준비(사유, offer, 위험)

약한 태스크는 단순 조회(단일 tool call, 단일 user, exact ID).

Verifier를 각 태스크와 pair — exact string matching부터 LLM judge까지 — 그러나 valid한 대안 phrasing을 거부하는 over-strict check 회피.

### 4. 결과 분석
CoT에서 confusion point 읽기. Raw transcript 검토(에이전트가 *omit*하는 것이 더 informative일 수 있음). Redundant call → pagination/token limit 조정. 높은 오류율 → 설명·예시 명확화. 예: Claude가 검색 query에 `2025`를 append해 결과 편향 — 설명으로 fix.

### 5. 에이전트와 협업
평가 transcript를 Claude Code에 paste. Claude가 scale로 도구 리팩터링하고 설명 self-consistent 유지. 본 게시물의 대부분의 조언이 내부 도구를 Claude로 optimize하면서 나옴.

## 6가지 핵심 원칙

### 1. 올바른 도구 선택
도구가 많다고 outcome 좋지 않음. 에이전트에 적합하지 않은 기존 API wrapper 회피. **few, thoughtful tools** build, high-impact workflow targeting.

**기능 통합** — 단일 도구가 다중 연산 처리:
- `schedule_event`(`list_users`, `list_events`, `create_event` 대신)
- `search_logs`(`read_logs` 대신 — 관련 line과 주변 context만 반환)
- `get_customer_context`(`get_customer_by_id`, `list_transactions`, `list_notes` 대신)

각 도구는 명확하고 distinct한 목적.

### 2. Namespacing
명확한 경계 정의를 위해 공통 prefix 아래 도구 그룹. MCP client가 기본적으로 이 방식 사용.

- 서비스별: `asana_search`, `jira_search`
- 리소스별: `asana_projects_search`, `asana_users_search`

**Prefix vs suffix** namespacing은 non-trivial 효과 — LLM에 따라 다름; 자체 평가로 선택.

### 3. 의미 있는 컨텍스트 반환
**컨텍스트 관련성 우선, 유연성 뒤로**. `uuid`, `256px_image_url`, `mime_type` 같은 low-level 기술 식별자 회피. `name`, `image_url`, `file_type` 선호.

UUID를 의미적 식별자(또는 0-indexed ID)로 resolve하면 hallucination 감소로 retrieval precision 유의미하게 향상.

**두 세계 균형** — `response_format` enum:

```
enum ResponseFormat {
   DETAILED = "detailed",
   CONCISE = "concise"
}
```

GraphQL과 유사 — 에이전트가 필요 정보 선택. DETAILED 응답(~206 토큰)은 후속 호출에 필요한 ID 포함; CONCISE 응답(~72 토큰)은 콘텐츠만 반환, ~⅔ 토큰 절감.

**응답 구조가 중요**: XML, JSON, Markdown 모두 다르게 수행. One-size-fits-all 없음 — LLM이 학습 데이터와 일치하는 형식에서 더 잘함. 평가로 테스트.

### 4. 토큰 효율 최적화
페이지네이션, 범위 선택, 필터링, truncation을 sensible default로 구현. Claude Code는 tool 응답을 **기본 25,000 토큰**으로 cap.

Truncation 시 helpful instruction으로 steer — 광범위한 검색보다 targeted 권장. **Error 응답을 prompt-engineer**해 opaque traceback 아닌 specific·actionable하게.

### 5. Prompt-Engineer 설명
새 직원에게 설명하듯 도구 설명. Implicit context를 explicit하게(query format, terminology, 리소스 관계). 모호하지 않은 파라미터 이름(`user_id` not `user`). Strict data model 강제.

작은 개선이 dramatic 개선 산출 — Claude Sonnet 3.5가 정밀한 설명 개선으로 **SWE-bench Verified** SOTA 달성.

**MCP tool annotation**도 사용 — 어느 도구가 open-world access 필요 또는 destructive 변경 수행인지 disclose.

### 6. 효과적 도구의 공통 특성
- 의도적이고 명확하게 정의됨
- 에이전트 컨텍스트를 신중히 사용
- 다양한 workflow로 결합
- 직관적 실제 태스크 해결 활성화

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md 두 번째 행(Anthropic prompt caching, context editing, tool search·programmatic tool calling)에 매핑되며, 도구 설계 측면에서 우리 atlas의 "포함/제외 이유" 공백에 핵심 분기를 추가한다. 특히 **DETAIL vs CONCISE response format enum**은 우리 atlas가 도구 응답 형태에 따라 lineage가 어떻게 다른지 분류하는 직접 기준을 제공한다. Claude Code의 **25,000 토큰 default cap**은 우리 평가의 "다중 메트릭+노출"에서 캐시·지연·품질을 함께 측정할 때의 baseline으로 사용 가능. Namespacing이 LLM에 따라 prefix/suffix 효과가 다르다는 점은 우리 atlas가 LLM별 도구 분배 정책을 비교할 때 "이름 짓기" 자체가 lineage 분기임을 시사.

# 추후 검증 필요

- DETAIL/CONCISE 응답이 후속 도구 호출 정확도에 미치는 영향을 정량화한 데이터 부재 — 별도 평가 보고서 필요.
- 도구당 "적정" tool 수에 대한 정량 가이드 부재 (10개 미만 권장 외).
- MCP tool annotation의 표준화 진행 상태 — 별도 MCP 사양 확인 필요.
