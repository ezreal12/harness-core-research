# regulatory-mapping.md — 규제 통제 항목 ↔ SF Verifier 산출물 **평가** 매핑

```yaml
document: regulatory-mapping
status: evaluation-output        # 평가 출력이지 인증·약속이 아님
is_compliance_promise: false
```

> **지위**: scope.md §2.2 "regulatory mapping은 *평가*이지 *인증*이 아니다" 원칙과 scope.md §3.1 ⑤, development-plan.md §8 리스크 7, math-spec.md §11-9(배제 목록: compliance 약속)의 이행 문서다.
> 본 문서는 **본 verifier의 산출물이 어느 규제 통제 항목의 감사 증거로 쓰일 수 있는지에 대한 자체 평가**만을 담는다. **본 문서의 어떤 문장도 규제 "준수(compliance)"에 대한 약속·보증·인증으로 해석될 수 없다.** 적합성 판정은 규제 기관·notified body·독립 감사인의 몫이다.
> 산출물 필드의 정의는 development-plan.md §2.2(SfOutputs)와 math-spec.md §6에만 존재하며, 본 문서는 참조만 한다(document-plan.md §1 단일 출처 규칙).

---

## §1. 평가 방법론

### 1.1 매핑 단위와 평가 수준

매핑 단위는 "규제 통제 항목 ↔ verifier 산출물(SfOutputs 필드)"이며, 각 매핑에 다음 3단 평가 수준을 부여한다:

| 평가 수준 | 의미 |
|---|---|
| **[증거 제공 가능]** | 산출물이 해당 통제의 감사 증거로 **직접 제출 가능**하다고 자체 평가함 |
| **[부분]** | 산출물이 해당 통제의 **보조 증거**가 될 수 있으나, 통제 충족에는 verifier 밖의 절차·조직 통제가 필요함 |
| **[해당 없음]** | 산출물과 통제 항목 사이에 유의미한 대응이 없음 |

### 1.2 평가의 한계 (전 매핑 공통)

1. **법률 자문이 아니다.** 규제 원문의 해석·적용은 감사인과 법률 전문가의 몫이다.
2. **조항 번호는 일반적으로 알려진 구조 수준으로만 기재**했다. 조문 원문은 본 프로젝트가 확보·대조하지 않았으므로, 인용이 필요한 지점마다 "조항 원문 확인 필요"를 표기한다. 원문 인용은 확보 후 개정판에서만 한다.
3. **Claim A 범위**: 인증서는 기록된 실행 1건에 대한 사후 판정이다(math-spec.md §10). 시스템 전체·미래 전체에 대한 보장(Claim B)을 시사하는 매핑은 존재하지 않는다(math-spec.md §11-8).
4. `SfOutputs.regulatory_map: ["EU-AI-Act", "SOC2", "ISO-42001"]` 필드는 **평가 라벨이지 수학 객체가 아니다**(math-spec.md §6). 이 필드의 소비자는 반드시 본 문서의 평가 수준과 함께 읽어야 한다.

### 1.3 표 읽는 법

- **통제 항목** 열: 규제의 구조 수준 명칭 (원문 대조 전 — §1.2-2).
- **대응 산출물** 열: development-plan.md §2.2 `SfOutputs`의 필드와 math-spec.md 기능(F#) 번호.
- **평가 수준** 열: §1.1의 3단. **[해당 없음] 행도 의도적으로 포함**한다 — 대응이 없는 곳에 대응이 없다고 적는 것까지가 평가다.
- **비고** 열: 평가의 한계·조건.

---

## §2. EU AI Act 매핑 (평가)

| 통제 항목 (구조 수준) | 대응 산출물 | 평가 수준 | 비고 |
|---|---|---|---|
| **Art.12** 기록 유지 (record-keeping / logging) — 조항 원문 확인 필요 | `global_envelope.final_chain_hash` + `envelope_sig` 해시 체인·서명 봉인 (math-spec.md F14) | **[증거 제공 가능]** | 이벤트 단위 자동 기록, 변조 증거성(tamper-evidence), 감사자 replay에 의한 바이트 동일 재검증 |
| **Art.14** 인간 감독 (human oversight) — 조항 원문 확인 필요 | 3치 판정의 `INCONCLUSIVE` (math-spec.md §2.4·F11) → 인간 검토 트리거로 사용 가능 | **[부분]** | verifier는 인간 감독 자체를 제공하지 않는다 — 에스컬레이션 **신호**만 산출 |
| **Art.15** 정확성·견고성·사이버보안 — 조항 원문 확인 필요 | `bisimulation_witness` (math-spec.md F9) + `assumption_checks` (F4–F6·F8) | **[부분]** | 기록된 실행 1건의 로컬-전역 일치·가정 준수의 사후 검증 |
| **Art.9** 위험 관리 — 조항 원문 확인 필요 | `failure_containment` (math-spec.md F12) + failure-cases.md의 `safety_weakening` 정량 지표 | **[부분]** | 장애 시 보장 약화의 측정치 제공 — 위험 관리 *체계*는 조직 몫 |
| **Art.10** 데이터·데이터 거버넌스 — 조항 원문 확인 필요 | (대응 산출물 없음) | **[해당 없음]** | verifier는 학습·훈련 데이터 품질을 다루지 않는다 — 과대 매핑 금지의 예시 행 |

> 위 각 행은 **평가**다. 어떤 행도 "해당 조항을 준수한다"는 진술이 아니며, 적합성 판정은 notified body·감사인의 몫이다. [해당 없음] 행을 유지하는 이유: 매핑이 전부 긍정이면 평가가 아니라 홍보다.

---

## §3. SOC2 매핑 (평가)

Trust Services Criteria 구조 수준 기준(원문 확인 필요):

| 통제 항목 | 대응 산출물 | 평가 수준 | 비고 |
|---|---|---|---|
| **CC4.1** 모니터링 활동 | 규칙 평가 결과 `safety{}`·`liveness{}`·`temporal{}` (math-spec.md F11) | **[부분]** | 창(window) 단위 사후 판정 — 상시 모니터링 체계는 별도 |
| **CC7.2** 이상 탐지 | `FAIL`/`REJECT` 사유 코드 (math-spec.md §4.2·P7 실패 경로 전수표) | **[부분]** | 탐지 결과의 기계 판독 가능 분류 제공 |
| **CC7.3** 사고 평가·대응 증거 | 실패 판정의 envelope 봉인 (math-spec.md F14 — FAIL/REJECT여도 발행) | **[증거 제공 가능]** | "인증서는 성공 증명이 아니라 판정의 봉인" 설계가 사고 증거 보존에 직접 대응 |
| **CC6.x** 논리·물리 접근 통제 | (대응 산출물 없음) | **[해당 없음]** | 에이전트 공개키 등록(TraceHeader)은 서명 검증용이지 접근 통제 체계가 아니다 |
| **PI1.x** 처리 무결성 | 결정론 재생 fold (math-spec.md F7) + bisimulation 검증 (F9) | **[부분]** | 처리 결과가 선언된 절차와 일치함의 사후 확인 |

---

## §4. ISO/IEC 42001 매핑 (평가)

조항·부속서 번호는 구조 수준 기재이며 원문 확인 필요:

| 통제 항목 | 대응 산출물 | 평가 수준 | 비고 |
|---|---|---|---|
| **8.2** AI 시스템 운영 통제 | 인증서 발행 파이프라인 G0–G14 (math-spec.md §4.1) | **[부분]** | 운영 산출물의 검증 절차 존재 근거 |
| **9.1** 모니터링·측정·분석·평가 | 정량 출력: `isolation_violations`, `time_lag_steps`, `surviving_slices_coherent`, `trace_bound` 등 (math-spec.md F8·F9·F12·F13) | **[부분]** | 측정치 제공 — 경영 시스템 수준 평가는 조직 몫 |
| **A.6**(부속서) 검증·타당성 확인 관련 통제 | 감사자 replay 계약 — 동일 입력 → 바이트 동일 `EnvelopeDoc` (math-spec.md F14·§8) | **[증거 제공 가능]** | 제3자가 독립 재검증 가능한 형태의 타당성 확인 증거 |

---

## §5. 사용 규칙 — 인용 시 금지/허용 표현

본 문서(또는 `regulatory_map` 필드)를 마케팅·계약·제안서에서 인용할 때:

**금지 표현** (compliance 약속으로 해석되는 표현 일절):
- "EU AI Act **준수**(compliant)" / "AI Act 인증"
- "SOC2 **인증됨**(certified)" / "SOC2 통과 보장"
- "ISO/IEC 42001 **적합**" / "적합성 보장"
- "규제 요건 충족 보장" / "감사 통과 보장" / "100% 안전 보장"

**허용 표현 예시** (평가 수준·한계를 유지하는 표현):
- "EU AI Act Art.12형 기록 유지 통제의 **감사 증거로 자체 평가됨** (is_compliance_promise: false)"
- "SOC2 CC7.3형 사고 대응 **증거 산출물을 제공하는 것으로 평가됨** — 적합성 판정은 감사인 몫"
- "ISO/IEC 42001 검증 통제에 대해 **독립 재검증 가능한 증거 형식을 제공**"

이 규칙은 development-plan.md §6.3(exit 63, 톤 가드 grep)과 rule 파일 `sf-bisim-no-compliance.md`로 자동 enforce된다.

---

## §6. 근거 산출물 색인

각 매핑이 가리키는 정의 위치와 envelope 필드 경로:

| 매핑 근거 | math-spec 기능 | 필드 경로 (SfOutputs / EnvelopeDoc) |
|---|---|---|
| 기록 유지·봉인 | F14 | `global_envelope.final_chain_hash`, `global_envelope.envelope_sig`, `global_proof_ref` |
| 인간 검토 트리거 | F11 (§2.4 3치 의미론) | `liveness{}.verdict = INCONCLUSIVE`, `temporal{}.verdict`, `overall_verdict` |
| 로컬-전역 일치 | F9 | `bisimulation_witness.stuttering_bisimilar`, `bisimulation_witness.per_slice[*].first_divergence` |
| 가정 준수 | F4–F6·F8 | `assumption_checks.{covering, s1, s3, isolation}` |
| 장애 격리·약화 측정 | F12 | `failure_containment.holds`, `failure_containment.liveness_degraded_rules` |
| 확률 상계 | F13 | `probabilistic_coherence.{epsilon_max, r, bound, trace_bound, assumptions}` |
| 종합 판정 | §4.2 | `overall_verdict`, `local_pass` |

---

## 말미 재확인

**본 문서는 처음부터 끝까지 평가(evaluation output)이지 인증·약속이 아니다.** 문서가 개정되더라도 머리의 `is_compliance_promise: false` 값은 불변이며(development-plan.md §6.1 exit 34 grep enforce), 이 값을 `true`로 바꾸는 변경은 scope.md §2.2 위반으로 거부된다.

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성 (document-plan.md N7) |
