---
title: "AI 에이전트 로그를 남기는 두 가지 규격, OpenInference와 OTel GenAI"
source_slug: "007-openinference-vs-otel-genai"
axis: "04-observability-replay"
stage: "c"
stage_confidence: "medium"
---

# AI 에이전트 로그를 남기는 두 가지 규격, OpenInference와 OTel GenAI

**한 줄 요약**: AI 에이전트가 무슨 일을 했는지 기록(트레이스)하는 방법을 정하는 두 경쟁 표준을 비교한 글입니다.

## 이게 뭔가요?

여러분이 만든 AI 에이전트(예: "질문에 답하려고 검색하고, 도구를 호출하고, LLM에게 다시 물어보는" 프로그램)가 정확히 무슨 순서로 무엇을 했는지 나중에 들여다보려면, 각 단계를 "기록 카드(span)"로 남겨야 합니다. 이 기록 카드에 무슨 내용을, 어떤 이름으로 적을지 정하는 규칙집이 두 개 있는데, 하나는 OpenTelemetry(관측성 분야의 업계 표준 프로젝트)가 만드는 `OTel GenAI 컨벤션`이고, 다른 하나는 Arize AI라는 회사가 만든 `OpenInference`입니다. 이 글은 그 두 규칙집 중 에이전트 로그를 남기기에 뭐가 더 편한지 비교합니다. 비유하자면 둘 다 "육아일기 양식"인데, 하나는 표준 양식위원회가 만든 범용 양식이고 다른 하나는 한 회사가 육아 전용으로 세분화해 만든 양식이라고 보면 됩니다.

## 누가, 언제 만들었나요?

이 비교 글 자체는 **Arthur AI**(AI 관측성 플랫폼을 만드는 회사)의 공식 블로그에 실렸고, 2026년 6월 26일에 발표됐습니다(WebFetch로 재확인한 날짜; 원본 파일 프론트매터에는 "2025 (access only)"로 적혀 있어 다소 불일치가 있습니다 — 확인 필요). 저자 개인 이름은 명시되어 있지 않습니다. 글에서 비교하는 두 규격은 각각 다른 주체가 만듭니다: `OpenInference`는 Arize AI가 만들어 오픈소스로 공개한 사양이고, `OTel GenAI 컨벤션`은 OpenTelemetry 커뮤니티(CNCF 산하 프로젝트)가 만드는 공식 표준 초안입니다.

## 구체적으로 무엇을 만들었나요?

이 글이 다루는 건 새로운 코드가 아니라 "이미 존재하는 두 사양을 나란히 놓고 비교"한 분석 글입니다. 비교 대상인 두 사양을 각각 뜯어보면 이렇습니다. 첫째, 속성 이름 붙이는 방식: OTel GenAI는 `gen_ai.*`라는 접두어로 모델 요청·응답·토큰 사용량을 기록하지만 아직 LLM 특화 세부 항목이 부족합니다. OpenInference는 프롬프트와 응답을 "system, user, assistant, tool" 같은 명시적 메시지 타입으로 기록하고 토큰·비용·모델 파라미터까지 담습니다. 둘째, 기록 카드(span)의 종류 구분: OTel GenAI는 작업 종류를 잘 구분하지 못해 뭉뚱그려 기록되는 경향이 있는 반면, OpenInference는 LLM, TOOL(도구 호출), AGENT, CHAIN, RETRIEVER(검색) 등 span 종류를 명확히 나눠서 기록합니다. 셋째, 자동 계측(코드를 직접 손대지 않아도 자동으로 로그가 남는 기능) 범위: OpenInference는 LangChain, LlamaIndex, OpenAI SDK, Google ADK, CrewAI 등 인기 프레임워크에 기본 지원을 이미 갖췄고, OTel GenAI는 아직 커버리지가 좁습니다. 다만 두 사양 모두 결국 OpenTelemetry라는 같은 배관(파이프) 위에서 돌아가기 때문에, 어느 쪽을 골라도 데이터를 특정 백엔드(Grafana, Jaeger, Phoenix 등)에 종속시키지 않고 옮길 수 있다는 공통점이 있습니다. Arthur AI는 자사 플랫폼에서 표현력이 더 풍부한 OpenInference를 선택했다고 밝혔습니다.

## 지금 어느 단계인가요?

**단계**: (c) 오픈소스 프로젝트로 성장 중

두 사양 모두 코드와 저장소가 실제로 공개돼 있고(OpenInference는 `github.com/Arize-ai/openinference`, 여러 언어별 계측 패키지 포함), LangChain·LlamaIndex 같은 실제 프레임워크에 이미 붙어서 쓰이고 있다는 점에서 (b)보다는 위입니다. 하지만 OTel GenAI 쪽은 별도로 검색해 확인한 결과 2026년 중반 기준으로도 "Status: Development"이며 정식 1.0 태그가 아직 없고, 관련 컨벤션이 최근(2026년 6월) 별도 저장소로 옮겨지며 이름이 또 바뀔 수 있는 상태입니다. OpenInference는 상대적으로 더 안정적이고 여러 프레임워크의 자동 계측을 이미 지원하지만, 스펙 자체가 산업 표준으로 공식 채택됐다거나 SLA를 보장한다는 근거는 이 글과 검색 결과 어디에도 없습니다. 그래서 두 사양 모두 "쓸 수는 있지만 아직 완성된 표준은 아닌" (c) 단계로 판정했습니다. 판정 근거가 다소 엇갈리는 지점(OpenInference가 (d)에 더 가깝다는 의견도 가능)이 있어 신뢰도는 medium으로 둡니다.

**지금 당장 써볼 수 있나요?**: 예. 두 사양 모두 오픈소스라 지금 바로 설치해서 트레이싱을 시작할 수 있습니다. 다만 어느 쪽을 골라도 "아직 세부 사항이 바뀔 수 있는 진행 중인 표준"이라는 점을 감안해야 합니다.

## 왜 우리 프로젝트에 중요한가요?

두 사양 모두 OTLP(OpenTelemetry가 쓰는 공통 전송 프로토콜)를 따르기 때문에, 우리 프로젝트가 만들 관측 시스템("atlas")이 한 백엔드로 두 사양의 데이터를 다 흡수할 수 있다는 근거가 됩니다. 특히 OpenInference가 구분하는 LLM/TOOL/AGENT/CHAIN/RETRIEVER/RERANKER 같은 종류 분류는 우리가 "에이전트가 무엇을 근거로 판단했는지 추적하는 계보(lineage) 노드 타입"을 설계할 때 그대로 재사용할 수 있는 좋은 참고 자료입니다.

## 더 알아보기

- 원문: https://www.arthur.ai/column/openinference-vs-opentelemetry-genai-conventions-agent-tracing
- 신뢰도: 커뮤니티 자료 (Arthur AI 공식 블로그의 비교/의견 글)
- 상세 원문 발췌: 같은 폴더의 `src-007-openinference-vs-otel-genai.md`
