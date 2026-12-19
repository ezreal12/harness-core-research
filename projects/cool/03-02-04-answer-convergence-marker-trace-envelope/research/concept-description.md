# Concept Description — 03-2-4 (verbatim)

> 출처: `research/trend-research/_concepts_descriptions/cat03.json` (rank 2 항목 발췌)

```json
{
  "rank": 2,
  "cat": "03", "topic_n": 2, "idea_idx": 4, "tier": "S", "total": 88,
  "name": "Answer-convergence marker typed trace envelope",
  "one_liner": "답 수렴 시점을 기록에 자동 표기",
  "key_concepts": [
    {
      "term": "answer convergence marker",
      "ko_explanation": "LLM이 사실상 최종 답을 정한 순간을 가리키는 표식. 그 이후 문장은 같은 답을 다른 말로 되풀이하는 경우가 많다. 시험에서 정답을 쓴 뒤 여백을 채우는 낙서에 가깝다."
    },
    {
      "term": "typed 속성",
      "ko_explanation": "아무 문자열이나 넣는 게 아니라 칸 이름과 값 종류를 미리 정해둔 기록 항목. 수렴 단계 번호는 정수, 중단 결정은 참거짓처럼 형태를 고정한다."
    },
    {
      "term": "early stopping",
      "ko_explanation": "충분해 보이는 시점에 추론을 끊는 것. 답이 이미 굳었으면 남은 계산은 돈만 쓰는 셈이라 끝낸다."
    }
  ],
  "how_it_works": "1단계: 추론 도중 중간 답을 주기적으로 뽑아서 앞선 중간 답들과 같은지 비교한다. 2단계: 같은 답이 연속으로 k번 나오면 그 지점을 수렴 지점으로 판정한다. 3단계: 수렴 단계 번호, 연속 일치 횟수, 중단 여부를 정해진 칸에 채워 실행 기록 봉투에 붙인다. 4단계: 원본 토큰을 접거나 지우지 않고 표식만 외부에 덧붙이므로 나중에 전체 과정을 그대로 다시 읽을 수 있다. 5단계: 봉투를 읽는 쪽에서 수렴 이후 구간을 걸러내면 같은 논리에 더 적은 토큰만 계산하게 된다. 6단계: 서로 다른 실행 틀에서 같은 표식이 같은 자리에 찍히는지 확인해 봉투 규격이 실행 틀에 독립인지 검증한다.",
  "principle": "긴 추론은 정보를 계속 쌓는 과정이 아니라 어느 지점에서 정보 이득이 0에 가까워지는 과정이다. 수학 문제에서 모델은 평균적으로 추론 단계의 60퍼센트 지점에서 최종 답에 도달하고 남은 40퍼센트는 확신 표현을 덧붙이는 데 쓴다. 그래서 답의 안정성을 밖에서 관찰하는 것만으로도 내부 사정을 몰라도 언제 끊어야 할지 판단할 수 있다. 이는 모델을 고치지 않고 외부 신호만으로 비용을 줄이는 접근이라 어떤 모델에도 붙는다. NaturalQuestions에서 40퍼센트 이상, 학습된 판정기를 쓰면 48퍼센트까지 토큰이 줄었다.",
  "terminology": [
    {
      "term": "self-consistency probe",
      "ko_explanation": "중간 답을 여러 번 꺼내 서로 같은지 확인하는 검사. 흔들리면 아직 안 굳은 것으로 본다."
    },
    {
      "term": "span",
      "ko_explanation": "실행 기록의 최소 단위 한 토막. 함수 호출 하나, 추론 단계 하나 같은 구간에 시작과 끝 시각이 붙어 있다."
    },
    {
      "term": "OpenTelemetry GenAI",
      "ko_explanation": "AI 호출 기록에 어떤 이름의 칸을 쓸지 업계가 합의해 정리한 표준 속성 목록. 도구가 달라도 같은 이름으로 읽게 해준다."
    },
    {
      "term": "overthinking",
      "ko_explanation": "답이 이미 정해졌는데도 계속 생각을 늘리는 현상. 비용만 늘고 정확도는 안 오르거나 오히려 떨어진다."
    }
  ],
  "tech_keywords": ["answer convergence", "early stopping", "consistency probe", "typed trace envelope", "token reduction"],
  "related_projects": "cat03의 Task-dependent stop envelope에 수렴 표식을 입력 신호로 넘긴다 / cat02의 span 속성 표준화 작업과 칸 이름을 공유해야 같은 도구로 읽힌다."
}
```