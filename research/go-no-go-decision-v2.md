# 공통 하네스 연구 Go/No-Go 결정

기준일: 2026-08-23

## 결정

**조건부 Go.** 범용 하네스 전체를 만들지 않고, 아래의 좁은 연구·참조 구현에만 착수한다.

> content-value redaction + signed span envelope + customer-controlled KMS + cross-harness adapter

## 진행 근거

- 일반 OTel 속성명 제거와 PII redaction 제품은 다수 존재하지만, gen_ai 콘텐츠 값 내부의 민감정보 제거, 변조 감지 서명, 고객 소유 키, 하네스별 span mapping의 결합은 조사에서 명확한 직접 대체재가 확인되지 않았다.
- trace·observability 시장과 경쟁하기보다 기존 관측 서비스와 연동하는 보완 계층으로 둘 수 있다.
- Pi와 Hermes는 구조가 다른 두 기준선이므로 adapter와 replay의 일반성을 검증하기에 적합하다.
- 규제 산업에서는 trace 무결성, 개인정보 최소 수집, 키 소유와 감사에 대한 구매 동기가 존재할 가능성이 있다.

## 하지 않을 것

- memory, router, cache, trace UI, agent runtime과 security gateway를 한 제품으로 통합하지 않는다.
- 일반 PII redaction 기능만으로 차별화를 주장하지 않는다.
- 여러 표준을 조정해 새로운 범용 표준을 강제하려 하지 않는다.
- design partner 검증 없이 managed SaaS 사업을 시작하지 않는다.

## 착수 과제

1. CBOR 또는 signed JWT 기반 envelope 규격을 한 페이지로 정의한다.
2. Pi trace에 content-value redaction과 envelope을 적용한다.
3. Hermes adapter를 추가하고 schema 차이를 기록한다.
4. 최소 두 개의 규제 산업 design partner에게 문제·도입 의향을 검증한다.
5. privacy, integrity, latency, 비용과 replay 가능성을 포함한 평가를 공개한다.

## Go 유지 조건

- Pi와 Hermes에서 같은 핵심 event를 보존할 수 있다.
- 민감 원문을 중앙 관측 계층에 보내지 않고 incident 원인을 설명할 수 있다.
- signature와 redaction 비용이 운영상 허용 가능한 수준이다.
- 최소 두 design partner가 실제 문제와 도입 경로를 확인한다.

## No-Go 또는 축소 조건

- 기존 관측·보안 제품의 단순 설정으로 같은 요구를 충족한다.
- 한 하네스에서만 작동하고 다른 하네스에 이식되지 않는다.
- 데이터 제거가 조사·감사에 필요한 증거까지 파괴한다.
- 서명·키 운영 복잡도가 고객 가치보다 크다.
- design partner 신호가 없다.
