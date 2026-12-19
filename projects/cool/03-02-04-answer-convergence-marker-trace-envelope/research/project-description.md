# Project Description — 03-2-4 (verbatim)

> 출처: `research/trend-research/_projects_descriptions/cat03.json` (rank 2 항목 발췌)

```json
{
  "rank": 2,
  "cat": "03", "topic_n": 2, "idea_idx": 4, "tier": "S", "total": 88,
  "name": "Answer-convergence marker typed trace envelope",
  "one_liner": "답 수렴 시점을 trace에 자동 기록",
  "what_is_this": "LLM이 길게 추론할 때 정답에 도달한 뒤에도 같은 답을 반복하며 토큰을 낭비합니다. Answer Convergence(EMNLP 2025)는 모델이 평균 추론의 약 60% 지점에서 최종 답에 수렴함을 측정했습니다. 이 프로젝트는 그 신호를 typed envelope 표준 속성으로 부착해 다른 harness에서도 '언제 답이 굳혔는가'를 같은 방식으로 기록·재생합니다. 시험지에서 같은 답을 두 번 적는 학생에게 '거기까지만 작성해도 된다'고 알려주는 것과 비슷합니다.",
  "what_to_build": "입력은 LLM의 단계별 토큰 스트림과 외부 judge의 일관성 점수. k_consistent, convergence_step, stop_decision 속성 schema와 매 span마다 부착하는 envelope 어댑터를 만듭니다. 출력은 후반부 중복 span 자르는 필터와 NQ(NaturalQuestions) 토큰 40~48% 절감 재현 리포트입니다.",
  "why_it_matters": "긴 추론 트레이스 저장·재생 시 후반부 토큰이 비용과 공간을 잡아먹습니다. envelope 표준이 박히면 같은 LLM이 다른 harness에서도 같은 비율로 절감해 비용 예측이 쉬워지고, '왜 이 단계가 기록됐는가'를 컴플라이언스 팀에 사후 설명할 수 있습니다.",
  "tech_keywords": ["answer convergence", "early stopping", "consistency probe", "trace envelope", "OpenTelemetry GenAI"],
  "oss_competition": "Answer Convergence 공식 저장소(github.com/launchnlp/reasoning_earlystop)가 기반 구현이지만, typed envelope으로 wrapping해 harness-agnostic하게 만드는 OSS는 2026년 9월 기준 없습니다."
}
```