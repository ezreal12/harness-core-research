---
id: src-009
fetched_at: 2026-08-24T11:10:00Z
url: https://protectai.com/blog/the-unseen-risks-pii-exposure-in-llm-tracing
canonical_url:
source_type: blog
title: The Unseen Risks: PII Exposure in LLM Tracing
authors: []
organization: Protect AI
published_or_released: 2025-2026
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: secondary
access_notes: "WebFetch 결과 페이지가 404 — 페이로드가 직접 추출되지 않았음. 제목과 organization만 접근 가능."
---

# 원문 발췌 / 본문

> LLM tracing/observability 도구에서 PII가 노출되는 위험에 대한 blog 글.

원문 본문 직접 발췌는 404 응답으로 실패. 다음은 검색 snippet과 다른 인접 자료에서 추론 가능한 정보:

## 일반적 맥락 (인접 자료 기반)
- LLM trace는 입력 prompt, tool input/output, model response, latency 등을 모두 텍스트/구조화 로그로 저장
- 표준 telemetry (OpenTelemetry 등)에 PII가 그대로 흘러 들어가면 후단 SIEM/관측 플랫폼에서 노출
- 대표적인 위험 패턴:
  - 사용자가 prompt에 직접 입력한 이메일/전화번호/SSN
  - 도구 응답(예: 이메일 툴 반환값)에 포함된 PII
  - 모델이 echo back하는 입력의 일부

## 일반적 mitigation
- Trace 단계에서 PII 감지 및 마스킹 (예: Presidio, Comprehend, Azure AI Language)
- Span attribute의 선택적 redaction
- Sample rate와 저장 기간의 정책적 제한
- "Allow-list"로 디버깅에 필요한 안전한 entity만 보존

## LLM 기반 recognizer의 등장
Presidio의 LLM recognizer 패턴처럼, trace의 context-aware PII 분류(예: 코드 변수 이름 vs 실제 PII)에 LLM을 사용하는 추세.

# 우리 프로젝트와의 연결

> 6개 공백 중 (5) 다중 메트릭+노출과 (3) 포함/제외 이유와 직접 매핑. 우리 프로젝트가 trace의 모든 span을 atlas에 보존하려 한다면, 이 글에서 지적한 "PII가 노출되는 위치"가 (3) 제외/마스킹 정책의 결정 근거가 된다. (5) 측면에서는 token cost / latency와 함께 "PII span count"를 다중 메트릭으로 함께 보여주는 평가 사례.

# 추후 검증 필요

> 본문 직접 발췌 불가 — archive.org에서 동일 URL의 snapshot을 재시도하거나, Protect AI의 다른 공개 자료에서 PII-in-tracing 사례를 찾아 보완 필요. 구체적 사례(이메일 도구, CRM 도구 등)에서 어떤 entity가 얼마나 자주 등장하는지의 통계는 본문에서 재확인 필요.