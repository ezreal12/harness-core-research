---
title: "AI 에이전트를 위한 컨텍스트 관리 가이드"
source_slug: "002-anthropic-context-engineering"
axis: "02-provider-runtime-context"
stage: "e"
stage_confidence: "medium"
---

# AI 에이전트를 위한 컨텍스트 관리 가이드

**한 줄 요약**: Anthropic이 공개한 "AI 에이전트에게 어떤 정보를 언제 보여줄지 관리하는 법"을 정리한 실무 가이드 글.

## 이게 뭔가요?

이건 소프트웨어나 논문이 아니라, Anthropic의 AI 응용팀이 쓴 **엔지니어링 블로그 글**입니다. AI 에이전트(스스로 도구를 반복 사용해가며 작업을 처리하는 AI)에게 매 순간 어떤 정보를 "기억"으로 보여줄지 관리하는 노하우를 정리한 글이라고 보면 됩니다. 비유하자면, 책상이 좁은 사람에게 "지금 당장 필요한 서류만 책상에 올려두고, 나머지는 서랍에 넣어뒀다가 필요할 때 꺼내 쓰라"고 조언하는 업무 매뉴얼 같은 것입니다. 여기서 "책상"이 AI 모델에게 주어지는 컨텍스트(입력으로 들어가는 모든 텍스트)이고, 책상이 좁아서 서류가 쌓이면 일을 못하는 문제를 "컨텍스트 로트(context rot)"라고 부릅니다.

## 누가, 언제 만들었나요?

Anthropic의 Applied AI 팀(Prithvi Rajasekaran, Ethan Dixon, Carly Ryan, Jeremy Hadfield 등 총 8명 명의)이 2025년 9월 29일에 Anthropic 공식 웹사이트의 Engineering 섹션에 게시했습니다. 학술 논문이 아니라 회사 공식 블로그 글입니다.

## 구체적으로 무엇을 만들었나요?

이 글이 실제로 "만든" 것은 크게 두 가지로 나뉩니다. 첫째는 **개념/방법론**입니다. "컨텍스트 로트"라는 현상(모델에 들어가는 텍스트가 길어질수록 정보를 정확히 기억해내는 능력이 떨어지는 현상)을 정의하고, 그 원인을 트랜스포머 구조(모든 토큰이 서로를 참조하는 n² 관계) 탓으로 설명합니다. 둘째는 이 문제를 푸는 **세 가지 구체적 기법**입니다. ① Compaction: 대화가 길어지면 중요한 결정과 미해결 이슈만 남기고 요약한 뒤 새 대화 창을 시작하는 방식. ② Structured Note-Taking: 에이전트가 진행 상황을 파일(TODO 리스트, NOTES.md 같은)에 적어두고, 나중에 기억이 리셋돼도 그 파일을 다시 읽어 이어가는 방식. ③ Sub-agent 구조: 메인 에이전트가 세부 작업을 "부하 직원" 격인 서브 에이전트에게 맡기고, 서브 에이전트는 수만 토큰을 조사에 쓰더라도 결과 요약(1,000~2,000 토큰 정도)만 돌려주는 방식. 이 세 기법은 실제로 Anthropic 자사 제품인 Claude Code(코딩 에이전트 CLI)와 Claude가 포켓몬을 플레이한 데모, 그리고 별도 글에서 소개된 "multi-agent research system"에서 쓰인 사례로 설명됩니다. 또한 이 글은 이 아이디어를 실제로 API 기능으로 만든 것도 언급하는데, Claude Developer Platform(Anthropic API)에 "memory tool"(컨텍스트 창 밖에 파일 형태로 정보를 저장·조회하는 기능)과 "tool result clearing"(오래된 도구 실행 결과를 컨텍스트에서 지우는 기능, compaction의 일부)을 공개 베타로 출시했다고 밝힙니다.

## 지금 어느 단계인가요?

**단계**: (e) 베타/프리뷰 상용 기능

이 글 자체는 코드나 오픈소스 저장소가 아니라 개념을 설명하는 블로그 글이라 a~f 척도를 글 자체에 그대로 적용하기는 어렵습니다. 다만 글이 소개하는 구체적 산출물 중 가장 새롭고 검증 가능한 것—memory tool과 tool result clearing(compaction 기능)—은 원문에서 명확히 "public beta on the Claude Developer Platform"이라고 밝히고 있어 아직 정식 GA는 아닙니다. 반면 글에서 사례로 든 Claude Code나 Claude의 멀티 에이전트 리서치 기능은 이미 정식 출시된 상용 제품이므로, 같은 글 안에서도 언급되는 요소들의 성숙도가 서로 다릅니다. 별도의 GitHub 코드 저장소는 이 글에 없고, 대신 Anthropic이 운영하는 "context management cookbook"(사용 예시 모음) 링크로 안내합니다.

**지금 당장 써볼 수 있나요?**: 부분적으로 예. Claude Developer Platform(Anthropic API)에서 memory tool과 context editing(tool result clearing) 기능은 베타로 신청 없이 바로 써볼 수 있습니다. 다만 이 글 자체가 제시하는 "컨텍스트 절약 원칙들"은 도구가 아니라 설계 지침이므로, 자기 에이전트를 만들 때 참고해서 직접 구현해야 합니다.

## 왜 우리 프로젝트에 중요한가요?

이 글은 우리 프로젝트가 정리 중인 "컨텍스트 절약" 관련 기법들(prompt caching, context editing, tool search 등)의 이론적 배경이 되어 줍니다. 특히 컨텍스트가 길어질수록 성능이 떨어진다는 "컨텍스트 로트" 설명은 우리가 실험에서 "답변 품질 + 토큰 수 + 응답 속도"를 함께 측정하려는 이유를 뒷받침합니다. 또한 compaction·note-taking·sub-agent라는 세 가지 패턴은 우리가 "컨텍스트 조각이 원본 데이터에서 요약·재작성을 거쳐 최종적으로 모델 입력에 도달하는 경로"를 분류할 때 쓸 기본 틀(원형)이 됩니다.

## 더 알아보기

- 원문: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- 신뢰도: 공식 자료 (Anthropic 공식 엔지니어링 블로그)
- 상세 원문 발췌: 같은 폴더의 `src-002-anthropic-context-engineering.md`
