---
title: "Arize Phoenix의 Span Replay — LLM 호출 재실행 디버깅"
source_slug: "010-phoenix-tracing-replay-features"
axis: "04-observability-replay"
stage: "d"
stage_confidence: "medium"
---

# Arize Phoenix의 Span Replay — LLM 호출 재실행 디버깅

**한 줄 요약**: AI 앱의 LLM 호출 기록을 추적하고, 그중 하나를 골라 입력을 바꿔서 다시 실행해볼 수 있는 오픈소스 관측(observability) 플랫폼입니다.

## 이게 뭔가요?

Phoenix는 Arize AI라는 회사와 오픈소스 커뮤니티가 함께 만든 도구로, AI 애플리케이션(챗봇, 에이전트 등)이 내부적으로 무슨 일을 했는지 하나하나 들여다볼 수 있게 해줍니다. 비유하자면 비행기 블랙박스와 비슷합니다 — 사용자가 "왜 이 답변이 나왔지?"라고 물었을 때, 어떤 모델을 호출했고, 어떤 문서를 검색했고, 어떤 도구를 썼는지 순서대로 재생해볼 수 있습니다. 이 문서에서 다루는 핵심 기능은 "Span Replay"인데, 기록된 LLM 호출 하나를 골라 입력값이나 모델을 바꿔서 다시 실행해보는 기능입니다. 마치 녹화된 요리 영상에서 특정 장면(재료 하나)만 바꿔서 다시 찍어보는 것과 비슷합니다. 여기서 "span"이란 하나의 개별 작업 단위(예: LLM 호출 한 번)를 가리키는 관측 용어입니다.

## 누가, 언제 만들었나요?

Arize AI라는 회사(AI 관측/평가 도구를 만드는 회사)가 주도하고, 오픈소스 커뮤니티가 함께 개발하고 있습니다. 정확한 최초 출시일은 원문에 명시돼 있지 않지만, 공식 문서 페이지는 2025년 기준으로 계속 갱신되고 있는 "현재 진행형" 문서입니다(published_or_released: "2025 (active)"). GitHub 저장소(Arize-ai/phoenix)를 보면 커밋이 9,700개 이상 쌓여 있어 오랜 기간 활발히 개발돼온 프로젝트임을 알 수 있습니다.

## 구체적으로 무엇을 만들었나요?

Phoenix는 코드 한 줄짜리 아이디어가 아니라, 실제로 설치해서 쓸 수 있는 완성된 소프트웨어 플랫폼입니다. 크게 다섯 가지 기능 묶음으로 구성됩니다. 첫째, Tracing — OpenTelemetry(업계 표준 관측 프로토콜)를 통해 LangChain, LlamaIndex, DSPy, Mastra, Vercel AI SDK 같은 프레임워크와 OpenAI·Bedrock·Anthropic 같은 모델 제공자의 호출을 자동으로 기록합니다. 둘째, 그 기록된 호출(span) 중 하나를 골라 다른 입력값이나 다른 모델로 재실행하는 것이 Span Replay입니다. 셋째, Datasets & Experiments — 같은 입력 세트로 애플리케이션의 서로 다른 버전을 비교 테스트하는 기능입니다. 넷째, Evaluation — LLM 자신이 평가자 역할을 하는 방식, 코드 기반 채점, 사람이 직접 라벨을 다는 방식을 모두 지원하고, Ragas·Deepeval·Cleanlab 같은 외부 평가 라이브러리와도 연동됩니다. 다섯째, Prompt Engineering — 프롬프트를 버전 관리하고, 여러 프롬프트·모델을 나란히 놓고 비교 실험(Playground)할 수 있습니다. GitHub 저장소는 약 1만 1천 개의 스타를 받았고, Docker·Kubernetes·AWS·GCP·Azure 등 다양한 환경에 배포하는 공식 가이드가 있어 로컬 실험용이 아니라 실제 서비스 인프라에 올려 쓰는 것을 전제로 설계돼 있습니다.

## 지금 어느 단계인가요?

**단계**: (d) 오픈소스 프로덕션급

GitHub에 코드가 완전히 공개돼 있고(Arize-ai/phoenix), 스타 1만 1천 개 이상에 커밋 9,700개 이상으로 오랫동안 유지보수되어 온 성숙한 프로젝트입니다. Docker/Kubernetes(Helm)/AWS/GCP/Azure 등 클라우드 프로덕션 배포 가이드가 공식 문서에 마련돼 있어 실험용 프로토타입이 아니라 실제 운영 환경에 올려 쓰도록 설계됐습니다. 다만 라이선스가 완전 오픈소스(MIT/Apache 등)가 아니라 Elastic License 2.0(소스 공개형이지만 상업적 재판매에 제약이 있는 라이선스)이라는 점, 그리고 "정확히 어느 회사가 이걸 실서비스에 쓰고 있다"는 구체적 사례가 이번 조사에서는 확인되지 않았다는 점에서 (f) 정식 산업 표준까지는 아니고 (d)로 판정했습니다. 판정 신뢰도는 medium입니다 — 실사용 사례 확인이 더 필요합니다.

**지금 당장 써볼 수 있나요?**: 예. `pip install arize-phoenix` 또는 Docker로 바로 설치해서 로컬이나 서버에 띄워볼 수 있습니다. 공식 문서(https://arize.com/docs/phoenix)에 설치·배포 가이드가 있습니다.

## 왜 우리 프로젝트에 중요한가요?

우리 리서치의 "카운터팩추얼 리플레이"(특정 부분만 바꿔서 같은 작업을 다시 실행해보는 기법) 항목에 정확히 들어맞는 실제 구현 사례입니다. Span Replay는 그중에서도 가장 작은 단위 — LLM 호출 한 번 — 를 바꿔 다시 실행하는 기능이라 우리가 구상하는 개념의 최소 단위 예시로 참고할 수 있습니다. 또한 Ragas·Deepeval·Cleanlab 연동은 여러 지표로 자동 평가하는 기능을 처음부터 만들지 않고 가져다 쓸 수 있는 방법을 보여주고, OpenTelemetry 기반 수신 방식은 블랙박스 상태의 AI 시스템도 관측 가능하게 만드는 핵심 접근법입니다.

## 더 알아보기

- 원문: https://arize.com/docs/phoenix
- 신뢰도: 공식 자료 (primary)
- 상세 원문 발췌: 같은 폴더의 `src-010-phoenix-tracing-replay-features.md`
