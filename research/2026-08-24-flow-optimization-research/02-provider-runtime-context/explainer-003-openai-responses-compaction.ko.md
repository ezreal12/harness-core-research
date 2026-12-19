---
title: "OpenAI Responses API의 Compaction 기능"
source_slug: "003-openai-responses-compaction"
axis: "02-provider-runtime-context"
stage: "f"
stage_confidence: "medium"
---

# OpenAI Responses API의 Compaction 기능

**한 줄 요약**: OpenAI가 자사 Responses API에 넣은, 긴 대화 기록을 암호화된 요약 조각으로 자동 압축해주는 API 파라미터/엔드포인트.

## 이게 뭔가요?

AI 챗봇과 오래 대화하다 보면 이전 대화 내용이 쌓여서 매번 모델에게 보내야 하는 텍스트(컨텍스트)가 점점 커집니다. 이건 마치 회의록을 매번 처음부터 끝까지 다시 읽어주는 것과 비슷해서, 시간도 오래 걸리고 비용도 커집니다. Compaction은 이 문제를 풀기 위해 OpenAI가 만든 기능으로, 오래된 대화 내용을 사람은 못 읽는 "암호화된 요약 덩어리(encrypted opaque item)"로 압축해서, 모델이 다음 턴에도 필요한 맥락은 잃지 않으면서 보내는 토큰 수는 줄여줍니다. 개발자가 직접 "이 메시지는 지워도 돼"라고 판단해서 잘라내는 수동 방식(manual truncation) 대신, OpenAI 서버가 알아서 중요한 부분과 버릴 부분을 판단해준다고 보면 됩니다.

## 누가, 언제 만들었나요?

OpenAI가 만들었고, 이 기능은 OpenAI의 공식 API 문서(`developers.openai.com/api/docs/guides/compaction`, 예전 주소는 `platform.openai.com`)에 실려 있습니다. 문서 자체에는 정확한 공개 날짜가 적혀 있지 않았습니다(원문 재조회로도 확인 안 됨). 다만 이 리서치 자료가 수집된 시점(2026년) 기준으로 최신 API 문서에 정식 가이드로 존재하며, "베타"나 "프리뷰" 같은 경고 문구는 붙어 있지 않았습니다.

## 구체적으로 무엇을 만들었나요?

정확히는 OpenAI Responses API에 추가된 **두 가지 방식의 컨텍스트 압축 기능**입니다. 첫 번째는 "서버 사이드 자동 압축"으로, API 요청에 `context_management=[{"type": "compaction", "compact_threshold": 200000}]` 같은 설정을 넣으면, 대화가 20만 토큰(예시 값)을 넘는 순간 서버가 알아서 압축을 실행해줍니다. 개발자가 별도로 압축 API를 호출할 필요가 없습니다. 두 번째는 `/responses/compact`라는 독립된 엔드포인트로, 개발자가 원하는 시점에 직접 전체 대화 컨텍스트를 보내서 압축된 결과를 돌려받는 방식(stateless)입니다. 두 방식 모두 결과물로 "암호화된 압축 아이템(encrypted compaction item)"을 돌려주는데, 이건 사람이 읽을 수 없고 다음 API 호출에 그대로 다시 넣어주는 용도입니다. 문서에서 강조하는 점은, standalone 엔드포인트가 돌려준 결과는 임의로 잘라내면(prune) 안 되고 "그대로" 다음 요청에 넣어야 한다는 것, 그리고 `store=false`와 함께 쓰면 ZDR(Zero Data Retention, 즉 OpenAI가 대화 내용을 저장하지 않는 컴플라이언스 모드)에 적합하다는 것입니다. 예시 코드에는 `gpt-5.6`, `gpt-5.3-codex` 같은 모델명이 등장하지만, 정확히 어떤 모델에서만 지원되는지는 이번 조사로 확정하지 못했습니다.

## 지금 어느 단계인가요?

**단계**: (f) 정식 GA 상용 제품

OpenAI의 공식 API 문서 사이트에 정규 가이드 페이지로 실려 있고, "베타" "프리뷰" 같은 실험적 기능 표시가 없었습니다. 이는 특정 기업 하나가 만든 상용 API 기능이 이미 정식 문서에 안정 기능으로 등재된 경우로, 별도의 GitHub 코드 저장소나 커뮤니티 기여 같은 개념이 애초에 적용되지 않는 "클로즈드 SaaS API 기능"입니다. 다만 정확한 출시일이나 "GA"라는 단어 자체가 문서에 명시돼 있지는 않아서, 베타 딱지가 없다는 정황만으로 판단했다는 한계가 있습니다(확신도: medium). 여러 회사가 채택한 산업 표준은 아니고 OpenAI 자사 제품 안에서의 정식 기능이라는 의미입니다.

**지금 당장 써볼 수 있나요?**: 예. OpenAI Responses API를 쓸 수 있는 개발자라면 `context_management` 파라미터를 요청에 추가하거나 `/responses/compact` 엔드포인트를 호출해서 바로 사용해볼 수 있습니다. 별도 신청이나 대기자 명단 언급은 없었습니다.

## 왜 우리 프로젝트에 중요한가요?

이 기능이 압축 결과를 "암호화된 불투명 아이템"으로 감춘다는 점이 핵심입니다. 즉 어떤 토큰이 보존되고 어떤 토큰이 버려졌는지 모델도, 이걸 호출한 개발자도 알 수 없다는 뜻이라, 우리가 "왜 이 정보를 빼고 압축했는지" 그 이유를 나중에 되짚어보려는 작업(카운터팩추얼 리플레이)에는 근본적인 한계가 됩니다. 또한 예시로 나온 `compact_threshold=200000`이라는 구체적인 숫자는, 우리가 캐시 효율·응답 지연·품질을 함께 실험할 때 "몇 토큰부터 압축을 걸어야 하나"를 정하는 기준값으로 참고할 수 있습니다.

## 더 알아보기

- 원문: https://platform.openai.com/docs/guides/compaction (정식 리다이렉트 주소: https://developers.openai.com/api/docs/guides/compaction)
- 신뢰도: 공식 자료 (primary)
- 상세 원문 발췌: 같은 폴더의 `src-003-openai-responses-compaction.md`
