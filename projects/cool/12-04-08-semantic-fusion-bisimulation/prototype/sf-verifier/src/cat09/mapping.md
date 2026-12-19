# cat09 mapping.md — decentralized audit(cat09) 결합 지점: 감사 정형 증거로서의 평가 위치

> **지위**: scope.md §1.3(cat09 결합 지점 명시)·§3.3 ④(EU AI Act audit 정형 증거로서 평가 위치 측정)의 이행 문서다.
> 본 문서는 **결합 지점의 정의**이지 cat09의 구현이 아니다 — scope.md §2.3에 따라 의존 프로젝트의 본질을 흡수하지 않는다.
> 여기의 모든 매핑은 **평가이지 인증이 아니다**. 평가 수준·금지 표현 체계는 `docs/regulatory-mapping.md`(is_compliance_promise: false)를 따르며 본 문서는 재정의하지 않는다.

---

## §1. cat09가 소비하는 본 프로젝트 산출물

| 산출물 (SfOutputs) | 정의 위치 | cat09 감사 스텝에서의 입력 역할 |
|---|---|---|
| `global_envelope.final_chain_hash` + `envelope_sig` | math-spec.md F14 | **증거 수집(intake)**: 변조 증거성 확인의 anchor — 로그 1바이트 변경도 체인 해시 불일치로 드러남 |
| `global_proof_ref` (`"sf.global-envelope/v0#<final_chain_hash>"`) | math-spec.md §6 | **증거 색인**: 감사 케이스가 envelope를 참조하는 키 |
| `overall_verdict` / `local_pass` | math-spec.md §4.2 | **트리아지**: PASS / FAIL / INCONCLUSIVE / REJECT 4분기 — 각각 종결·사고 조사·인간 검토·증거 부적격 경로 |
| `bisimulation_witness` (`per_slice[*].first_divergence` 포함) | math-spec.md F9 | **불일치 조사**: 에이전트 주장과 재생 결과가 갈라진 첫 좌표(슬라이스·위치) |
| FAIL/REJECT 사유 코드 | math-spec.md §4.2·P7 (canonical enum은 implementation-guide.md 레지스트리) | **사고 분류**: 기계 판독 가능한 위반 유형 |
| `assumption_checks.{covering, s1, s3, isolation}` | math-spec.md §6 | **가정 검증**: 인증서 전제(S1/S3/커버링/격리)의 성립 여부 확인 |

---

## §2. EU AI Act 감사 정형 증거로서의 평가 위치

- **Art.12(기록 유지) 증거 체인에서 envelope가 서는 자리** — 3단계:
  1. **수집**: 에이전트 서명 이벤트(JSONL, math-spec.md D3)
  2. **봉인**: 해시 체인 + verifier 서명 (math-spec.md F14)
  3. **재검증**: 감사자 replay — 동일 입력 → 바이트 동일 `EnvelopeDoc` (math-spec.md §8)

  cat09는 이 중 **3단계 "재검증"의 실행 주체**가 될 수 있다고 평가한다. 즉 cat09 감사 노드가 원본 로그와 본 verifier만으로 envelope를 독립 재계산해 서명·체인을 대조한다.
- **Art.14(인간 감독) 관점**: `INCONCLUSIVE` 판정(math-spec.md §2.4 — 지평 미도달로 판단 유보, 절대 PASS로 승격되지 않음)은 cat09 감사 워크플로에서 **인간 검토 큐 트리거**로 쓰일 수 있다고 평가한다.
- 두 항목 모두 조항 원문 확인 필요 표기와 평가 수준([증거 제공 가능]/[부분])은 `docs/regulatory-mapping.md` §2를 따른다 — 중복 서술하지 않는다. 이 평가 위치는 **인증이 아니며**, 적합성 판정은 감사인 몫이다.

---

## §3. 결합 계약(안) — cat09 방향 인터페이스

```typescript
// 제안 상태(proposal) — cat09 측 합의 전까지 확정 아님
interface Cat09AuditInput {
  envelope_ref: string;    // = SfOutputs.global_proof_ref ("sf.global-envelope/v0#<final_chain_hash>")
  verdict: "PASS" | "FAIL" | "INCONCLUSIVE" | "REJECT";   // math-spec.md §4.2 판정 격자 그대로
  reason_codes: string[];  // math-spec.md §4.2·P7 사유 코드 (canonical enum: implementation-guide.md)
  replay_cmd: string;      // 감사자 재검증 명령 1줄 — 같은 입력에서 바이트 동일 EnvelopeDoc 재산출
}
```

- `envelope_ref`의 스키마 접두 `sf.global-envelope/v0`는 **cat13 placeholder**다. cat13 signed envelope 표준이 정립되면 adapter 교체로 대응한다(development-plan.md §8 리스크 6, scope.md §2.3 — cat13 표준 자체 구현 금지).
- `verdict`·`reason_codes`의 어휘는 math-spec.md §4.2 의미로만 사용한다(document-plan.md §4-5 판정 어휘 통일).

---

## §4. 미확정 사항 (확정으로 서술 금지)

1. **cat09 자체가 미구현**이므로 §3 계약은 제안 상태다. cat09 측 합의 후에만 확정된다.
2. `verdict = REJECT`(증거 부적격)의 처리 정책 — "증거 불충분 종결"인지 "그 자체가 사고"인지 — 는 cat09 측 결정 사항이다.
3. `replay_cmd` 실행 환경 요구(Node 버전·의존성)는 implementation-guide.md 확정 후 기재한다.
4. scope.md §3.3 ④의 "평가 위치가 **측정**되는지"의 측정 방법은 cat09 감사 시나리오가 확보된 뒤 정의한다 — 현재는 §1–§2의 정성 평가만 존재한다.

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성 (document-plan.md N10) |
