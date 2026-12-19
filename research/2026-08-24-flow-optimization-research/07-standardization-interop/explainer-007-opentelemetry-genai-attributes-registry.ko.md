---
title: "OpenTelemetry의 'AI 로그 항목 이름표' 표준"
source_slug: "007-opentelemetry-genai-attributes-registry"
axis: "07-standardization-interop"
stage: "c"
stage_confidence: "medium"
---

# OpenTelemetry의 'AI 로그 항목 이름표' 표준

**한 줄 요약**: 어떤 회사의 AI 시스템이든 로그에 "이 값은 입력 토큰 수다"처럼 같은 이름표를 붙이게 하는 속성(attribute) 이름 목록.

## 이게 뭔가요?

여러분이 회사마다 영수증 양식이 다 다르면 회계 프로그램이 자동으로 읽어내기 어렵겠죠. OpenTelemetry GenAI Attributes Registry는 AI 애플리케이션(챗봇, 에이전트 등)이 남기는 로그·추적(trace) 데이터에 "이 항목은 입력 토큰 수", "이 항목은 어떤 AI 회사(OpenAI, Anthropic 등)를 썼는지"처럼 표준화된 이름표(속성 키)를 붙이자는 규칙집입니다. 즉 코드나 서비스가 아니라, "이 값을 부를 땐 이 이름을 쓰자"고 정해놓은 어휘 사전에 가깝습니다. OpenTelemetry는 이미 웹서버·데이터베이스 같은 일반 시스템 관측(observability)에서 널리 쓰이는 표준인데, 이 문서는 그중 생성형 AI(GenAI) 전용으로 확장한 부분입니다. 다만 지금 보고 있는 페이지 자체는 "이 내용은 다른 저장소로 옮겨졌다"는 이전 공지가 붙어 있는 옛 버전입니다.

## 누가, 언제 만들었나요?

OpenTelemetry 프로젝트(리눅스 재단 산하 CNCF, Cloud Native Computing Foundation의 관측 표준 프로젝트)가 만들고 관리합니다. 특정 개인 저자는 명시돼 있지 않고, 커뮤니티 협업으로 작성되는 사양(spec) 문서입니다. 이 페이지는 "moved(이전됨)" 안내만 있고 정확한 발표 날짜는 표시돼 있지 않습니다. 현재 최신 내용은 별도 저장소인 `open-telemetry/semantic-conventions-genai`로 옮겨졌으며, 확인 결과 이 저장소는 커밋 621개, 스타 279개, 열린 이슈 139개로 활발히 개발 중인 상태입니다.

## 구체적으로 무엇을 만들었나요?

이건 실행 가능한 라이브러리가 아니라 "이름 정하기" 표준입니다. 예를 들어 AI가 몇 개의 토큰(글자 조각)을 입력받았는지 기록할 때 `gen_ai.usage.input_tokens`라는 정해진 이름을 쓰라고 정의합니다. 크게 보면 이런 항목들을 정의합니다: (1) 에이전트 정보(`gen_ai.agent.name` 등), (2) 대화 ID, (3) 요청 파라미터(temperature, top_p, max_tokens 등 AI 호출 시 흔히 쓰는 설정값), (4) 응답 정보(모델명, 종료 이유 등), (5) 도구 호출(tool call) 정보, (6) 토큰 사용량인데 특히 캐시 관련 항목(`gen_ai.usage.cache_read.input_tokens`처럼 "이전에 계산해둔 걸 재사용했는지"를 기록하는 값)까지 포함합니다. 또한 `gen_ai.provider.name`이라는 항목에는 anthropic, openai, aws.bedrock 등 15개 AI 제공사 이름을, `gen_ai.operation.name`에는 chat, invoke_agent, execute_tool 등 9개 작업 종류를 미리 정해진 값(enum)으로 제공해서 로그를 볼 때 회사마다 표기가 제각각이 되는 걸 막습니다. 다만 이 페이지에서 나열된 `gen_ai.*` 이름들은 이미 "Deprecated(폐기 예정)" 표시가 붙어 있고, 최신 버전은 이후 저장소에서 계속 이름이 바뀌고 있습니다. 즉 지금 이 문서에 있는 이름 그대로를 프로덕션에 박아 넣으면 나중에 깨질 수 있는 상태입니다.

## 지금 어느 단계인가요?

**단계**: (c) 오픈소스 프로젝트로 성장 중

OpenTelemetry라는 큰 틀 자체는 이미 여러 회사가 실사용하는 성숙한 표준(관측 분야에서는 사실상 산업 표준급)입니다. 하지만 이 문서가 다루는 "GenAI 전용 속성" 부분은 별개로 봐야 합니다. 확인해보니 공식 문서에 "Development" 안정성 등급이 붙어 있고, 이 문서에 나온 속성 이름들은 이미 "Deprecated"로 표시돼 최신 저장소에서 재정의되는 중입니다. 최신 저장소는 커밋과 이슈가 활발한 편이지만 아직 정식 1.0 안정 버전이라 보기는 어렵고, 어떤 회사가 이 표준을 그대로 프로덕션에 채택했다는 근거는 이번 조사에서 확인되지 않았습니다. 표준 자체가 "이름만 정한 것"이라 코드 프로토타입 단계(b)라고 하기도 애매하고, GA 표준(f)이라 하기도 이릅니다. 애매한 부분: OpenTelemetry라는 상위 프로젝트는 (d)~(f)에 가깝지만, GenAI 하위 규격만 떼어 보면 판정 근거가 다소 부족합니다.

**지금 당장 써볼 수 있나요?**: 부분적으로 예. OpenTelemetry SDK를 쓰는 개발자라면 지금도 이 속성 이름들을 자기 로그에 붙여볼 수 있습니다. 다만 이름 자체가 계속 바뀌는 중이라 "이 이름이 영원히 안 바뀐다"고 믿고 프로덕션에 고정 배선하듯 쓰기엔 이릅니다.

## 왜 우리 프로젝트에 중요한가요?

우리 프로젝트가 여러 하네스(AI 에이전트를 실행하는 실행 환경)의 메트릭과 블랙박스 관측 데이터를 하나의 기준으로 비교하려면, 모든 하네스가 공통으로 이해하는 속성 이름 세트가 필요합니다. 이 문서의 `gen_ai.provider.name`(15개 AI 제공사 값)과 `gen_ai.operation.name`(9개 작업 종류, 특히 `invoke_agent`/`execute_tool`/`chat`)은 우리 프로젝트가 만드는 "계보(lineage, 어떤 요청이 어떤 요청에서 파생됐는지 기록) 노드 종류"를 정의할 때 그대로 가져다 쓸 수 있는 어휘를 제공합니다. 또한 캐시 재사용 토큰(`cache_read.input_tokens`, `cache_creation.input_tokens`) 항목은 KV-캐시(AI 모델이 이전 계산 결과를 재사용해 속도를 높이는 기법) 효율성을 다루는 우리 프로젝트의 다른 축과 자연스럽게 연결됩니다.

## 더 알아보기

- 원문: https://opentelemetry.io/docs/specs/semconv/attributes-registry/gen-ai/
- 신뢰도: 공식 자료 (OpenTelemetry/CNCF 프로젝트 공식 문서)
- 상세 원문 발췌: 같은 폴더의 `src-007-opentelemetry-genai-attributes-registry.md`
