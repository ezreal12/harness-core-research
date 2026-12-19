# scope — 03-05-12 (오류 예산 기반 정지)

## In scope

본 프로젝트 디렉토리에서 **다루는** 것:

1. **envelope schema 정의**
   - 4속성 typed attribute: `conformal_score` (float), `ucb_arm` (string/enum), `iteration_count` (int), `coverage_budget_remaining` (float)
   - `error_budget` 필드: `{alpha: float, per_turn_alpha_t: list[float]}` (Σα_t ≤ α 불변식 유지)
   - signed attribute (per cat03 shared_interface events: `coverage-budget-allocated`, `coverage-budget-consumed`, `stop-decision-made`)
   - harness-adapter list (manifest에는 미명시, 핸드오프에서 Pi/Hermes 우선 가정)

2. **MiCP allocation logic import**
   - multi-turn conformal calibration 함수
   - per_turn_alpha_t 분배 정책 (균등 vs 적응형 — open question)
   - 1−α coverage 보장 검증

3. **REFRAIN bandit arm selection import**
   - 5-arm SW-UCB (τ ∈ [0.60, 0.65, 0.70, 0.75, 0.80])
   - stopping_threshold 결정 → ucb_arm 으로 기록
   - 20~55% 토큰 절감 효과 보존

4. **cross-harness 비교 인프라**
   - 동일 corpus 를 Pi·Hermes 두 harness 에서 실행
   - (coverage, tokens, turns) Pareto frontier 곡선 추출
   - 곡선의 harness 간 일치도 측정

5. **CRITERIA B 구현 작업** (harness-development-feasible)
   - harness 내부 hook (pre/post step, end-of-turn) 에 개입
   - per_turn coverage_budget ledger 갱신 로직
   - multi-turn loop 에서 budget exhaustion 감지

6. **cross-category 인터페이스 명세**
   - `cat02-out-of-band-approval` 으로의 escalation event 정의
   - `cat15-authority-gate` 의 coverage-conditional approval 인터페이스
   - `cat09-NearMiss-Audit` 의 worst-case error 이벤트 형식

## Out of scope

본 프로젝트 디렉토리에서 **다루지 않는** 것:

1. **conformal calibration data 의 수명주기 관리** — calibration set 을 누가, 어떻게 유지·갱신하는지는 본 프로젝트 외부의 데이터 거버넌스 정책 영역. 인터페이스만 노출하고 라이프사이클은 별도 프로젝트.
2. **out-of-band approval 정책 자체** — budget 소진 시 어떤 행동을 할지 (refusal vs escalation vs human-in-the-loop) 의 정책 결정은 cat02 프로젝트 영역.
3. **inverse scaling failure mode (03-3-7) 의 영향 모델링** — `cat03_meta.inter_project_dependencies`에 `03-3-7 → 03-3-6` edge만 있고 `03-3-7 → 03-5-12` 직접 edge는 없으므로, 본 프로젝트는 inverse scaling 영향을 input 으로 받지 않음 (별도 분석 필요시 확장).
4. **task router 자체** — 작업 종류 분류와 어떤 stop 전략을 고를지는 03-5-13 영역. 본 프로젝트는 그 router 가 high-risk 도메인 분기로 본 프로젝트를 골랐을 때의 *sink* 역할.
5. **모델 가중치 변경 / fine-tuning** — REFRAIN·MiCP 모두 training-free. 본 프로젝트도 모델을 건드리지 않음.
6. **paper-only OSS 부재 문제의 해결** — MiCP·REFRAIN 의 reference implementation 자체를 만드는 것은 본 디렉토리의 산출물이 *사용할* reference 이지만 *만드는* 것은 별도 작업.
7. **검색·압축·memory·도구 registry 등 cat05·cat06·cat07 의 다른 envelope 들과의 통합** — 본 디렉토리는 stop envelope 단독이며, 다른 envelope 과의 cross-cutting 통합은 cat 별 portfolio 차원 작업.

## 완료 기준 (Definition of done)

본 프로젝트가 "개발 가능 + 검증 가능" 상태가 되려면 다음이 모두 만족되어야 함:

### D1. envelope schema 확립

- [ ] 4속성 typed attribute 가 cat02·cat03·cat09·cat15 의 shared envelope 와 호환되는지 검증 (특히 `stop_decision`, `coverage_budget_remaining` 의 slot 의미 일치)
- [ ] signed attribute 정책 적용 (위변조 방지)
- [ ] OpenTelemetry GenAI semantic convention namespace `gen_ai.reasoning.convergence` 또는 신규 namespace 결정

### D2. 선행 의존성 import 검증

- [ ] 03-3-6 REFRAIN bandit 의 4속성 (`stopping_threshold, bandit_arm, ucb_score, redundancy_score`) 과 본 프로젝트 4속성 (`conformal_score, ucb_arm, iteration_count, coverage_budget_remaining`) 의 `ucb_arm` 슬롯 의미 일치 검증
- [ ] REFRAIN bandit 의 SW-UCB 5-arm 후보군이 본 프로젝트의 efficiency axis 로 그대로 흐르는지 unit test
- [ ] 03-3-6 프로젝트 디렉토리 (별도 작성 필요) 가 실제로 존재하고 import 가능한지 확인

### D3. conformal axis 단독 검증

- [ ] MiCP 의 per_turn_alpha_t 균등 분배로 Σα_t = α 만족 검증 (수학적 증명 + 코드)
- [ ] 1−α coverage 보장이 synthetic calibration data 에서 실측되는지 확인
- [ ] 적응형 α_t 분배 (이전 turn 손실 기반) 가 coverage 보장을 깨지 않는지 (open question — empirical sweep 필요)

### D4. cross-harness Pareto 비교

- [ ] 동일 (corpus, alpha, REFRAIN arms) 로 Pi·Hermes 두 harness 실행
- [ ] (coverage, tokens, turns) Pareto frontier 곡선 추출
- [ ] 두 harness 곡선이 같은 모양인지 정량 비교 (cat02 의 graph isomorphism 메트릭 활용 가능)
- [ ] 어긋나는 경우 harness 차이로 분리 보고

### D5. cross-category 인터페이스 검증

- [ ] `coverage_budget_remaining = 0` 도달 시 `cat02-out-of-band-approval` 으로 escalation event 발생 확인
- [ ] `cat15-authority-gate` 의 authority gate 가 coverage-conditional 승인 신호를 받는지 검증
- [ ] `cat09-NearMiss-Audit` 의 worst-case error 신호 형식이 본 envelope 의 `conformal_score` 와 연결되는지 확인

### D6. 문서화

- [x] 본 디렉토리에 README·HANDOFF·SUMMARY·scope + research/ 6파일 (10/10) 모두 존재
- [ ] handbook/protocol RFC 작성 (envelope schema + allocation policy 공식 spec)
- [ ] cross-harness 비교 리포트 (D4 결과) 작성
- [ ] MiCP·REFRAIN paper-only OSS 부재를 메우는 reference implementation 공개 (별도 GitHub repo)

## 리스크 (Risks)

### R1. coverage_budget exhaustion 의 거버넌스 부재 (HIGH)

`coverage_budget_remaining` 이 0 에 도달했을 때의 fallback 행동 (out-of-band approval vs refusal vs human-in-the-loop) 이 본 디렉토리 scope 밖 (cat02 영역). 그러나 본 프로젝트가 *budget exhaustion event 를 발생시키는* 측이므로, 인터페이스 명세가 확정되지 않으면 budget 이 영원히 0 에 도달하지 않게 보수적으로 운영될 위험. → **mitigation**: 본 디렉토리의 scope 에서 인터페이스 *shape* 만 확정하고 실제 정책은 cat02 영역으로 명시적 분리.

### R2. MiCP calibration data drift (MEDIUM)

conformal prediction 의 calibration set 은 모델이 업데이트되면 무효화됨. 본 프로젝트는 training-free 를 표방하지만, calibration 갱신 정책이 없으면 1−α coverage 보장이 시간에 따라 깨질 수 있음. → **mitigation**: calibration data lifecycle 은 별도 프로젝트. 본 프로젝트에서는 calibration 시점의 모델 해시만 envelope 에 부착해 사후 audit 가능하게 함.

### R3. REFRAIN bandit 의 non-stationarity 가정 의존 (MEDIUM)

REFRAIN 의 SW-UCB sliding window 는 작업 분포가 시간에 따라 변하는 *비정상 환경* 가정에 기반. 본 프로젝트가 REFRAIN 을 그대로 import 하면 같은 가정을 물려받음. 하지만 MiCP 의 allocation logic 은 stationary 가정의 conformal 보장에 기반. 두 가정의 충돌이 (coverage, tokens) Pareto 곡선에 어떻게 반영되는지 empirical 검증 필요. → **mitigation**: stationary 가정 충족 여부를 empirical test 로 사전 확인하고, 비정상 환경에서는 per_turn_alpha_t 만 MiCP 에 맡기고 REFRAIN 은 고정 임계값 모드로 fallback.

### R4. paper-only MiCP / REFRAIN reference implementation 부재 (MEDIUM)

2026년 9월 기준 MiCP·REFRAIN 모두 공식 코드 저장소 없음. 본 프로젝트가 import 할 reference implementation 이 직접 작성된 것이어야 하므로, 본 프로젝트의 effort 가 두 배가 됨 (envelope 작성 + reference implementation 작성). → **mitigation**: 두 방법을 동시에 구현하는 대신, 우선 MiCP reference 만 (REFRAIN 은 별도 OSS 가 있는 경우에만 import), 아니면 synthetic 한 MiCP 구현 (예: 균등 분배 + Bonferroni correction) 으로 시작.

### R5. cross-harness 비교의 *동일성* 정의 부재 (LOW)

D4 의 Pareto frontier 비교가 "같은 모양" 임을 어떻게 정량화할지 표준 메트릭 부재. cat02 의 graph isomorphism 메트릭을 그대로 적용할 수 있을지 불확실. → **mitigation**: 우선 *수치 비교* (앞축이 같은지, slopes 가 비슷한지) 로 시작하고, isomorphism 메트릭은 후속 작업.

### R6. depends_on ID 오기 가능성 잔존 (LOW)

본 디렉토리는 사용자 지시문과 실제 매니페스트의 depends_on 불일치 (`03-7-6` vs `03-3-6`) 를 발견·정정했으나, 다른 후속 디렉토리 작성자가 같은 오기를 반복할 가능성. → **mitigation**: 본 디렉토리의 HANDOFF.md §3 에 정정 근거를 명확히 기록하고, 향후 portfolio 자동화 시 manifest 원본을 canonical source 로 사용.

### R7. multi-turn + harness loop 의 구현 복잡도 (LOW)

본 프로젝트가 harness-development-feasible (CRITERIA B) 로 분류된 이유는 매 turn 의 budget 추적이 harness loop 에 개입해야 하기 때문. Pi·Hermes 의 loop 구조가 다르면 adapter 가 두 벌 필요. → **mitigation**: cat03 의 `shared_interface.events` 에 명시된 표준 event (`coverage-budget-allocated`, `coverage-budget-consumed`) 를 기준으로 adapter 작성.