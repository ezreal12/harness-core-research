---
id: src-010
fetched_at: 2026-08-24T11:15:00Z
url: https://owasp.org/www-project-top-10-for-large-language-model-applications/
canonical_url: https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
source_type: documentation
title: OWASP Top 10 for LLM Applications — LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure
authors: []
organization: OWASP Foundation
published_or_released: 2025-2026
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Top-10 landing page 자체는 1-문장 요약만 제공. 구체적 mitigation/risk 표는 GenAI LLM Top 10 2026 PDF/resource에 분산."
---

# 원문 발췌 / 본문

## LLM01: Prompt Injection
> "Manipulating LLMs via crafted inputs can lead to unauthorized access, data breaches, and compromised decision-making."

상세(direct vs indirect, mitigation, threat agent 등)는 다음에 분산:
- 현재 권위 문서: https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
- Archived v1.1 PDF: https://owasp.org/assets/PDF/OWASP-Top-10-for-LLMs-2023-v1_1.pdf

## 일반적으로 알려진 OWASP 권고 패턴 (인접 자료 기반)
**Prompt Injection (LLM01)**
- Direct injection: 사용자 입력 자체에 포함
- Indirect injection: 외부 콘텐츠(웹페이지, 이메일, 도구 결과)에 injection 포함
- 권장 mitigation: input sanitization, prompt structuring (예: StruQ의 채널 분리), output validation, least-privilege tooling, human-in-the-loop

**Sensitive Information Disclosure (LLM02)**
- 모델이 학습 데이터나 system prompt에 포함된 민감 정보를 누설
- LLM 응답에 PII/자격증명/내부 시스템 정보 노출
- 권장 mitigation: 출력 필터링, redaction, 데이터 최소화, 접근 통제

# 우리 프로젝트와의 연결

> 6개 공백 중 (5) 다중 메트릭+노출과 (3) 포함/제외 이유와 매핑. OWASP LLM01/LLM02는 harness가 만족해야 할 최소 안전 기준을 정의하며, 우리 평가의 (5) 메트릭 목록에 "LLM01 injection 저항성"과 "LLM02 PII 노출률"을 단일 메트릭으로 포함시키는 근거. (3) 측면에서는 atlas의 "왜 이 span을 제외했는가"라는 결정에 OWASP 분류가 자연스러운 태그 역할.

# 추후 검증 필요

> OWASP GenAI LLM Top 10 2026 PDF 본문에서 LLM01/LLM02의 정확한 mitigation 리스트와 threat agent 분류를 발췌하여 별도 src 파일로 보관 필요. CC BY-SA 4.0 라이선스 표기 의무 확인.