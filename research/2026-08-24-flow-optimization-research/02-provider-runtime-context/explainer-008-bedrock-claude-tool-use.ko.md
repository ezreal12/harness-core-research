---
title: "AWS Bedrock의 Claude 도구 사용 컨텍스트 관리 베타 기능들"
source_slug: "008-bedrock-claude-tool-use"
axis: "02-provider-runtime-context"
stage: "e"
stage_confidence: "high"
---

# AWS Bedrock의 Claude 도구 사용 컨텍스트 관리 베타 기능들

**한 줄 요약**: AWS Bedrock 공식 문서로, Claude가 "도구(함수)"를 쓸 때 대화가 길어져도 컨텍스트를 자동으로 정리해주는 여러 베타 기능들을 설명합니다.

## 이게 뭔가요?

AI 에이전트가 코드를 짜거나 웹을 검색할 때, "이 함수를 실행해줘"라고 요청하고 그 결과를 받아오는 걸 "도구 사용(tool use)"이라고 부릅니다. 문제는 대화가 길어질수록 예전에 실행했던 도구 호출과 그 결과들이 쌓여서, AI가 한 번에 읽을 수 있는 용량(컨텍스트 창)을 다 차지해버린다는 겁니다. 이건 마치 책상 위에 예전 메모지를 계속 쌓아두면 결국 새 작업할 공간이 없어지는 것과 비슷합니다. 이 문서는 AWS의 Claude 서비스(Bedrock)가 이 문제를 풀기 위해 제공하는 여러 기능들을 정리한 공식 매뉴얼입니다.

## 누가, 언제 만들었나요?

AWS와 Anthropic이 함께 만든 공식 문서입니다(AWS가 Bedrock 플랫폼을 운영하고, Anthropic이 Claude 모델과 API 사양을 정의합니다). 발행 시점은 프론트매터상 "2026"으로만 표기되어 있고, 문서 안에서 "Claude Opus 5", "Claude Sonnet 4.5" 등 2026년 기준 최신 모델이 언급되는 것으로 보아 지속적으로 갱신되는 살아있는 문서(living document)로 보입니다. 정확한 최초 게시일은 확인 안 됨.

## 구체적으로 무엇을 만들었나요?

이 문서 하나에 여러 개의 개별 기능이 나열되어 있습니다. 핵심은 다음과 같습니다.

1. **Fine-grained tool streaming**: 도구 호출 파라미터(예: 긴 텍스트)를 검증하지 않고 바로바로 스트리밍해서, 사용자가 결과를 더 빨리 보게 합니다. 예시로 15초 걸리던 지연이 3초로 줄었다고 설명합니다.
2. **Computer use (베타)**: Claude가 컴퓨터 화면을 보고 마우스·키보드를 조작하는 것처럼 흉내내는 도구 묶음(`computer`, `text_editor`, `bash`)입니다.
3. **Automatic tool call clearing (베타, `clear_tool_uses_20250919`)**: 대화가 길어져 입력 토큰이 기본 10만 개를 넘으면, 오래된 도구 실행 결과부터 자동으로 지워서 공간을 확보합니다. 기본적으로 최근 3개의 도구 호출/결과 쌍은 남겨두고, "얼마나 지울지", "어떤 도구는 절대 지우지 말지" 등을 세부 옵션으로 조절할 수 있습니다.
4. **Memory tool (베타)**: Claude가 로컬 디렉토리에 메모를 저장하고 나중에 다시 꺼내볼 수 있게 해서, 컨텍스트 창 밖의 정보도 "기억"하게 합니다.
5. **Tool search tool (베타)**: 도구가 수백~수천 개일 때 전부 컨텍스트에 미리 넣지 않고, `defer_loading: true`로 표시해뒀다가 필요한 도구만 검색해서 그때그때 불러옵니다.
6. **Tool use examples (베타)**: 도구 정의에 "이렇게 호출하면 됩니다"라는 예시 입력을 최대 20개까지 붙여서 Claude가 더 정확히 호출하도록 돕습니다.
7. **Mid-conversation tool changes (베타, 2026-07-01 도입, Claude Opus 5 전용)**: 대화 중간에 도구 목록 전체를 다시 보내는 대신(이러면 캐시가 깨짐), 필요한 도구만 추가·제거하는 명령을 보내서 프롬프트 캐시(반복되는 앞부분을 다시 계산하지 않고 재사용하는 최적화)를 그대로 유지할 수 있습니다.

숫자로 보면, 도구를 쓸 때마다 모델별로 자동으로 159~530개의 "숨은 토큰"이 시스템 프롬프트에 추가된다는 점, 그리고 도구 정리(clearing) 전략의 기본값이 "10만 토큰 넘으면 시작, 최근 3개는 보존"이라는 점이 실무적으로 중요한 baseline 수치입니다.

## 지금 어느 단계인가요?

**단계**: (e) 베타/프리뷰 상용 기능

이 문서에 나온 기능 대부분의 제목에 "(Beta)"가 명시적으로 붙어 있고, AWS 자체가 "이 기능들은 AWS Service Terms상의 'Beta Service'로 제공된다"고 경고문을 달아놓았습니다. 즉 AWS Bedrock이라는 실제 상용 클라우드 제품 안에 이미 들어가 있고 API 헤더만 붙이면 바로 호출할 수 있지만, 아직 정식(GA) 기능이 아니라 언제든 사양이 바뀌거나 제한이 걸릴 수 있는 상태입니다. 특히 "Mid-conversation tool changes"는 2026-07-01에 막 도입되어 Claude Opus 5 모델 하나에서만 지원되는, 가장 최근에 나온 베타 중의 베타입니다. 반대로 "fine-grained tool streaming"은 "(Beta)" 표시가 없어 상대적으로 더 안정화된 것으로 보이지만, 여전히 별도 헤더(`fine-grained-tool-streaming-2025-05-14`)가 필요합니다.

**지금 당장 써볼 수 있나요?**: 예. AWS Bedrock 계정과 지원 리전·모델(예: Claude Sonnet 4.5, Claude Opus 4/4.5 등)이 있다면 요청에 `anthropic_beta` 헤더(예: `context-management-2025-06-27`, `tool-search-tool-2025-10-19`)를 추가하는 것만으로 오늘 바로 사용 가능합니다. 다만 베타 서비스 약관이 적용되고, `CountTokens` API 등 일부 부가 기능은 아직 미지원이라는 제약이 있습니다.

## 왜 우리 프로젝트에 중요한가요?

우리 리서치의 두 번째 축(Provider가 제공하는 런타임 컨텍스트 관리: 캐싱, 컨텍스트 편집, 도구 검색)에 직접 관련된 자료입니다. 특히 "도구 결과는 지워도 도구 호출 자체는 남긴다(`clear_tool_inputs` 기본값 False)"는 정책, "캐시를 깨뜨릴 가치가 있을 때만 정리한다(`clear_at_least`)"는 트레이드오프 설계, 그리고 "도구를 바꿔도 캐시를 안 깨는" 새로운 방식(mid-conversation tool changes)은 우리가 컨텍스트 보존·삭제 정책을 평가할 때 참고할 실제 업계 기본값(baseline)으로 쓸 수 있습니다.

## 더 알아보기

- 원문: https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-anthropic-claude-messages-tool-use.html
- 신뢰도: 공식 자료 (primary)
- 상세 원문 발췌: 같은 폴더의 `src-008-bedrock-claude-tool-use.md`
