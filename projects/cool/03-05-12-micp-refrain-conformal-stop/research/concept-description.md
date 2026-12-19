# concept description — 03-5-12 (verbatim from _concepts_descriptions/cat03.json)

원본: `research/trend-research/_concepts_descriptions/cat03.json`
검색: cat03.json 의 projects[] 중 rank=7 인 본 프로젝트 entry (rank 1~10 중 7번째)

## entry 통째로 (verbatim)

```json
{
  "rank": 7,
  "cat": "03",
  "topic_n": 5,
  "idea_idx": 12,
  "tier": "A",
  "total": 82,
  "name": "MiCP + REFRAIN의 cross-harness conformal stop 결합",
  "one_liner": "통계적 보장이 붙은 중단 결정",
  "key_concepts": [
    {"term": "conformal stop", "ko_explanation": "그냥 감으로 끊는 게 아니라 미리 정한 오류율 안에 들어간다는 통계적 보장을 붙여서 끊는 방식. 배송이 95퍼센트 확률로 3일 안에 온다고 계약서에 쓰는 것과 비슷하다."},
    {"term": "MiCP", "ko_explanation": "여러 차례 주고받는 추론에 통계적 보장을 붙인 방법. 전체 오류 예산을 각 차례에 쪼개 나눠 준다."},
    {"term": "error budget 분배", "ko_explanation": "허용 가능한 총 오류율을 여러 단계에 나눠 배정하는 것. 각 단계 배정분의 합이 총량을 넘지 않게 관리한다."}
  ],
  "how_it_works": "1단계: 미리 정답을 아는 문제 묶음으로 판정 점수의 분포를 재둔다. 이 과정을 교정이라고 부른다. 2단계: 허용할 전체 오류율을 정하고 그것을 각 대화 차례에 쪼개 배정한다. 배정분의 합은 전체 오류율을 넘지 않는다. 3단계: 실제 실행에서 매 차례 점수가 그 차례의 배정분 기준을 통과하면 답이 충분히 확실하다고 보고 끊는다. 4단계: 여기에 적응형 임계값 조절기를 붙여 통계 보장은 유지하면서 실제 차례 수와 토큰을 더 줄인다. 5단계: 판정 점수, 고른 임계값 후보, 반복 횟수, 남은 오류 예산 네 칸을 기록 봉투에 남긴다. 6단계: 서로 다른 실행 틀에서 보장 수준과 절감폭의 균형점이 같은 자리에 오는지 비교한다.",
  "principle": "중단 결정의 문제는 절감폭이 아니라 신뢰다. 금융이나 의료처럼 틀리면 손해가 큰 곳에서는 평균적으로 잘 되는 규칙이 아니라 최악의 경우에 대한 상한이 필요하다. 등각 예측은 교정 데이터의 순위만 쓰기 때문에 모델 내부를 몰라도 유한 표본에서 오류율 상한을 보장한다. 다단계로 확장할 때는 각 차례의 오류가 누적되므로 예산을 쪼개 배정해 합이 목표를 넘지 않게 만드는 것이 핵심 장치다. 여기에 경험적으로 효율적인 적응형 조절기를 얹으면 보장과 효율이라는 두 축을 동시에 만족한다.",
  "terminology": [
    {"term": "conformal prediction", "ko_explanation": "예측을 하나의 값이 아니라 정답이 들어 있을 확률이 보장된 집합으로 내놓는 통계 기법이다."},
    {"term": "coverage", "ko_explanation": "예측 집합이 실제 정답을 포함하는 비율. 목표치를 미리 정하고 그 이상을 보장한다."},
    {"term": "multi-turn reasoning", "ko_explanation": "한 번에 끝내지 않고 조회하고 답하고 다시 조회하며 여러 차례 주고받는 추론이다."},
    {"term": "prediction set", "ko_explanation": "정답 후보들의 묶음. 작을수록 유용하고 크면 확실하다."}
  ],
  "tech_keywords": ["MiCP", "conformal prediction", "error budget", "coverage guarantee", "adaptive stopping"],
  "related_projects": "cat03의 REFRAIN bandit stop을 효율 축 부품으로 받아 결합한다 / cat03의 Task-dependent stop envelope와 중단 결정 네 칸 규격을 공유한다."
}
```

## 핵심 발췌

### one_liner

> 통계적 보장이 붙은 중단 결정

### key_concepts 3개

1. **conformal stop** — 미리 정한 오류율 안에 들어간다는 통계적 보장을 붙여서 끊는 방식.
2. **MiCP** — 여러 차례 주고받는 추론에 통계적 보장을 붙인 방법. 전체 오류 예산을 각 차례에 쪼개 나눠 준다.
3. **error budget 분배** — 허용 가능한 총 오류율을 여러 단계에 나눠 배정하는 것. 각 단계 배정분의 합이 총량을 넘지 않게 관리한다.

### principle 핵심 문장

> 중단 결정의 문제는 절감폭이 아니라 신뢰다. 금융이나 의료처럼 틀리면 손해가 큰 곳에서는 평균적으로 잘 되는 규칙이 아니라 최악의 경우에 대한 상한이 필요하다.

### how_it_works 6단계 요약

1. 미리 정답을 아는 문제 묶음으로 판정 점수의 분포를 재둔다 (calibration)
2. 허용할 전체 오류율을 정하고 각 turn 에 쪼개 배정
3. 매 turn 점수가 그 turn 의 배정분 기준을 통과하면 답이 충분히 확실하다고 보고 stop
4. 적응형 임계값 조절기로 통계 보장 유지하면서 turn 수와 토큰 추가 절감
5. (conformal_score, ucb_arm, iteration_count, coverage_budget_remaining) 4칸을 envelope 에 남김
6. 서로 다른 harness 에서 보장 수준과 절감폭의 균형점이 같은 자리에 오는지 비교

### related_projects (verbatim)

> cat03의 REFRAIN bandit stop을 효율 축 부품으로 받아 결합한다 / cat03의 Task-dependent stop envelope와 중단 결정 네 칸 규격을 공유한다.

이 related_projects 표기가 manifest_v1.json 의 `enables: []` 와 약간 다르게 보임: cat03_meta.json 의 `inter_project_dependencies` 에는 `03-5-13 → 03-5-12` edge 가 있어 03-5-13 (Task-dependent stop envelope) 가 본 프로젝트를 *라우팅* 하는 관계이긴 하지만, *공유* 라는 표현으로 양방향 호환성을 시사함. 4칸 규격은 cat03 shared_interface.events 의 `coverage-budget-allocated`, `coverage-budget-consumed`, `stop-decision-made` 이벤트와 직접 매핑.

## tech_keywords

- MiCP
- conformal prediction
- error budget
- coverage guarantee
- adaptive stopping