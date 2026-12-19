---
title: "AI 에이전트 로그를 위한 공통 이름표 규격, OpenInference"
source_slug: "003-openinference-semantic-conventions"
axis: "04-observability-replay"
stage: "d"
stage_confidence: "medium"
---

# AI 에이전트 로그를 위한 공통 이름표 규격, OpenInference

**한 줄 요약**: LLM 호출·도구 사용·검색 단계를 기록할 때 속성 이름을 통일하는 오픈소스 규격과 자동 계측 라이브러리 모음.

## 이게 뭔가요?

여러분이 만든 AI 에이전트가 "OpenAI를 호출하고 → 벡터DB에서 문서를 검색하고 → 계산기 도구를 실행"하는 과정을 로그로 남긴다고 해봅시다. 이때 "모델 이름은 어떤 필드에 적어야 하지?", "토큰 수는 뭐라고 불러야 하지?" 같은 걸 회사마다 마음대로 정하면, 서로 다른 관측(observability) 도구끼리 로그를 주고받을 수 없게 됩니다. OpenInference는 이런 필드 이름(속성 이름)을 미리 정해둔 "공통 이름표 규격"입니다. 비유하자면 택배 송장 양식 같은 것으로, 어느 택배회사(관측 도구)를 쓰든 "받는사람", "보내는사람" 칸의 위치와 이름이 똑같아야 서로 호환되는 것과 같은 원리입니다. 이 규격은 업계 표준 로그 수집 체계인 OpenTelemetry(OTel) 위에 얹혀서, AI 특화 필드(모델명, 토큰 수, 프롬프트 캐시 히트 여부 등)를 추가로 정의합니다.

## 누가, 언제 만들었나요?

AI 관측(observability) 스타트업인 **Arize AI**가 만들고 관리하는 오픈소스 프로젝트입니다. GitHub 저장소는 `Arize-ai/openinference`이며, Python 패키지 기준으로는 2024년 1월 2일에 첫 버전(0.0.1)이 나왔고, 이후 약 2년간 월 1회꼴로 꾸준히 업데이트되어 왔습니다(2026년 8월 기준 최신 버전 0.1.33). 소스 파일에 표시된 발표 시점은 "2025 (active)"로, 현재도 활발히 유지보수 중입니다.

## 구체적으로 무엇을 만들었나요?

정확히 말하면 이 프로젝트는 세 가지를 만들었습니다. 첫째, **속성 이름 명세서**(스펙 문서)로, "LLM 호출은 span kind를 `LLM`으로 표시하라", "모델 이름은 `llm.model_name`에 넣어라", "프롬프트 캐시 적중 토큰 수는 `llm.token_count.prompt_details.cache_read`에 넣어라" 같은 규칙을 표로 정의합니다. 여기엔 LLM 호출, 임베딩, 검색(retrieval), 리랭킹, 도구 호출, 에이전트, 가드레일 등 AI 앱에서 흔히 등장하는 10가지 컴포넌트 종류(span kind)가 포함됩니다. 둘째, 이 규격을 실제 코드에 자동으로 붙여주는 **계측(instrumentation) 라이브러리**로, OpenAI·Anthropic·LangChain·LlamaIndex 같은 30개 이상의 인기 AI 라이브러리를 Python·JavaScript·Java·Go 언어로 지원해서, 개발자가 직접 로그 필드를 채우지 않아도 자동으로 이 규격에 맞는 로그가 남게 해줍니다. 셋째, 멀티모달(이미지·오디오)이나 추론(reasoning) 토큰처럼 최신 모델 기능에 맞춘 세부 필드도 계속 추가되고 있습니다(예: Anthropic의 "레다크티드 씽킹" 데이터, OpenAI의 암호화된 추론 콘텐츠 매핑). GitHub 기준 약 1,200개의 스타와 300개의 포크를 받았고, 이는 관측 분야치고 꽤 많이 쓰이고 있다는 뜻입니다. 다만 이건 성능을 올려주는 알고리즘이 아니라 "무엇을, 어떤 이름으로 기록할지"에 대한 약속(convention)이라는 점이 핵심입니다.

## 지금 어느 단계인가요?

**단계**: (d) 오픈소스 프로덕션급

Arize AI 자신의 상용 관측 제품인 Arize Phoenix와 Arize AX가 이 규격을 기본으로 채택해서 실제로 쓰고 있고, 30개 이상의 라이브러리에 대한 자동 계측 코드가 4개 언어로 공개돼 있으며, 2년 넘게 매달 릴리스가 이어지는 등 실무에서 검증된 프로젝트입니다. 다만 Python 패키지 버전이 아직 0.1.x대로 정식 1.0에는 도달하지 않았고(PyPI 분류상으로는 "Production/Stable" 단계라고 표시돼 있음), OpenTelemetry 본체의 공식 표준(semantic conventions)으로 정식 채택된 것은 아니라 "사실상 표준"에 가까운 상태입니다. 이 부분은 회색지대가 있어 판정 신뢰도를 medium으로 둡니다.

**지금 당장 써볼 수 있나요?**: 예. `pip install openinference-semantic-conventions` 등으로 바로 설치해 쓸 수 있고, Apache 2.0 오픈소스 라이선스라 상업적 사용도 자유롭습니다.

## 왜 우리 프로젝트에 중요한가요?

우리 프로젝트가 추적하는 "블랙박스 관측"과 "lineage(에이전트 실행 과정의 부모-자식 계보 추적)" 주제에 바로 연결됩니다. lineage란 "이 결과가 어떤 단계들을 거쳐 나왔는지" 계보를 추적하는 것인데, OpenInference의 `graph.node.id`/`graph.node.parent_id` 필드가 정확히 이 부모-자식 관계를 기록하는 표준 자리로 쓸 수 있습니다. 또한 `llm.token_count.prompt_details.cache_read/write` 필드는 프롬프트 캐시(반복되는 입력을 재사용해 비용을 줄이는 기법)가 얼마나 잘 작동하는지 측정하는 데 그대로 활용할 수 있습니다.

## 더 알아보기

- 원문: https://github.com/Arize-ai/openinference/blob/main/spec/semantic_conventions.md
- 신뢰도: 공식 자료 (primary)
- 상세 원문 발췌: 같은 폴더의 `src-003-openinference-semantic-conventions.md`
