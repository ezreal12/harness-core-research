---
id: src-003
fetched_at: 2026-08-24T10:40:00Z
url: https://github.com/microsoft/presidio
canonical_url: https://microsoft.github.io/presidio/
source_type: oss-code
title: Presidio: Context aware, pluggable and customizable PII deidentification service
authors: []
organization: Microsoft (now Data Privacy Stack)
published_or_released: access only
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: ""
---

# 원문 발췌 / 본문

> Presidio (라틴어 praesidium, "protection, garrison")는 텍스트, 이미지, 구조 데이터에서 PII를 식별하고 익명화하는 오픈소스 툴킷이다.

## 목표
- De-identification 기술을 transparent한 결정으로 대중화
- 특정 비즈니스 요구에 대한 extensibility 보장
- 플랫폼 전반에서 자동/반자동 PII 흐름 지원

> Helps ensure sensitive data is properly managed and governed. Provides fast identification and anonymization modules for private entities in text and images (신용카드, 이름, 위치, SSN, 비트코인 지갑, US 전화번호, 금융 데이터 등).

## 핵심 모듈
1. **Presidio Analyzer** — 텍스트에서 PII 식별
2. **Presidio Anonymizer** — 식별된 entity를 operator로 de-identify
3. **Presidio Image Redactor** — OCR + 식별로 이미지에서 PII redact
4. **Presidio Structured** — 구조/반구조 데이터에서 PII 탐지

## Detection Capabilities
- NER, 정규식, rule-based logic, checksum validation, multi-language context awareness
- 외부 PII detection 모델 통합 가능 (Azure AI Language, Flair, Span Marker, Transformers, GLiNER, generic Remote Recognizer)

## Customization
- NLP engine: spaCy, Stanza, Transformers (GPU 가속)
- 다국어 지원
- 국가/지역별 필터링
- YAML 기반 no-code 설정
- Decision process tracing
- Python API 또는 file-based load

## Anonymization
- 다중 operator
- Faker 기반 커스텀 익명화
- Pseudonymization (mapped values로 치환)
- Encryption / decryption
- Allow-list로 특정 entity 보존

## LLM / AI Agent 통합
- LiteLLM proxy로 LLM 호출의 PII 마스킹
- OpenAI 기반 합성 데이터 생성
- 임의 ML/NLP 모델을 wrapping하는 external recognizer
- REST API

## 배포
Python, PySpark, Docker, Kubernetes. 통합 대상: Azure App Service, Azure Data Factory, Databricks, Spark, Microsoft Fabric. Hugging Face Spaces 데모.

## 중요 caveat (README verbatim)
> "Because it is using automated detection mechanisms, there is no guarantee that Presidio will find all sensitive information. Consequently, additional systems and protections should be employed."

# 우리 프로젝트와의 연결

> 6개 공백 중 (5) 다중 메트릭+노출과 가장 직접 연결됨. LLM trace는 보통 입력 프롬프트, 도구 입출력, 응답을 모두 텍스트로 남기는데, Presidio는 trace의 모든 단계에서 PII 노출 정도를 측정할 수 있는 사실상 표준 엔진이다. LLM-based recognizer는 trace의 context-aware 분류(예: conversation log에서 이름 vs 코드 변수명)에 활용 가능. lineage에서 (3) 제외 이유 기록과 결합하면 "이 trace 조각은 Presidio redact 대상이었다"는 결정 근거를 명시적으로 남길 수 있다.

# 추후 검증 필요

> `AnalyzerEngine`/`AnonymizerEngine`의 Python API 레퍼런스는 별도 서브페이지에서 확인 필요. LLM recognizer의 latency overhead와 GPU 모드 시 throughput 측정값은 본문에서 재확인 필요. Data Privacy Stack으로의 이전 일정과 Microsoft 공식 지원 범위 확인.