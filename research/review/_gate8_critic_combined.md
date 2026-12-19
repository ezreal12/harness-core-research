# Gate 8 — 근거·논증 5단계 체계 Verification Report

**Date**: 2026-09-03
**Phase**: v5 rebuild (근거 5단계 논증 체계)
**Trigger**: User complaint: "근거에 대한 설명이 없습니다. 근거가 무엇이고, 어떤 내용이며, 종합하면 어떤 내용이고, 그래서 어떤 이유로 이런 과정을 통해 어떤 결론이 났다. 까지 전부 설명되어야 하는데 그런 설명이 없습니다."

## 사용자 진정한 의도 (verbatim)

사용자가 원하는 것:
1. **근거가 무엇인지** (정의) — citation, OSS audit, metric 등 데이터의 의미
2. **어떤 내용인지** (구체적)
3. **종합하면 어떤 내용인지** (synthesis)
4. **어떤 과정을 통해** (process/methodology)
5. **어떤 결론이 났는지** (conclusion)

즉, 카드 안에 **정의 → 내용 → 종합 → 과정 → 결론** 의 5단계 논증 체계를 명시적으로 보여줘야 함.

## Resolution: 5단계 논증 체계

모든 114개 카드에 **5단계 arg-step** 자동 생성:

### Step 1: 근거의 정의 (What is evidence?)
- 학술 citation: arXiv/ACL/NeurIPS 등 — 이론·실증적 배경과 정량 데이터
- OSS 감사: GitHub·PyPI 등에서 기존 구현 검증 — 기회 영역의 점유 여부
- 정량 지표: baseline 대비 개선 수치 — 사용자 임팩트의 객관적 증거
- novelty 검증: 동시 발표 논문·유사 OSS 카운트
- 실현 가능성: Pi/Hermes 호환성 + reference 구현 존재

### Step 2: 구체적 근거 내용 (What evidence?)
- 학술 citation: title + venue + note (검증됨 표시)
- 정량 지표: metric + value + baseline + source
- OSS 생태계 감사: exists 여부 + commercial_exists + caveat + 대표 OSS list

### Step 3: 종합 (Synthesis)
- librarian 1차 자료 종합 분석 (rationale_v2 전문, inline 용어 해석)
- 축별 상세 (rationale_v2_text 전문)

### Step 4: 평가 과정 (Process) — 어떻게 결론에 도달했는가
- Rubric v2.2 명시 (공식 + 축별 가중치)
- 가중치 표 (RV 45% / UI 30% / F 15% / E 10%)
- Tier 기준 (S ≥ 85 / A 70-84 / B 55-69)
- 점수 산출 근거 (score_reason 전문)

### Step 5: 결론 (Conclusion) — 그래서 어떤 결론이 났는가
- Tier label (최우선 추천 / 유망 후보 / 검토 후보)
- 강점 (RV/UI/F/E ≥ 4인 축 나열)
- 약점 (RV/UI/F/E ≤ 2인 축 나열)
- librarian 권고 (rationale_v2 마지막 문장)
- 최종 verdict (Tier별 다른 결론 문구)

## Verification (Gate 8 PASS)

| Check | Status | Details |
|---|---|---|
| Encoding (no BOM, no mojibake) | ✓ PASS | First bytes `3c 21 44` |
| Boilerplate (7 phrases 0) | ✓ PASS | 0 occurrences |
| Project cards | ✓ PASS | 114 cards |
| Korean chars | ✓ PASS | **72,880** (v4의 30,892 → +136%) |
| Glossary removed | ✓ PASS | `id="glossary"` 없음 |
| Argument sections | ✓ PASS | **114** (모든 카드) |
| Argument steps | ✓ PASS | **570** (114 × 5 = 정의+내용+종합+과정+결론) |
| Evidence def blocks | ✓ PASS | 114 (Step 1 정의) |
| What sections | — | 60 (Step 2 citations 있는 카드만) |
| Synthesis blocks | ✓ PASS | 114 (Step 3 종합) |
| Process blocks | ✓ PASS | 114 (Step 4 과정) |
| Conclusion blocks | ✓ PASS | 114 (Step 5 결론) |
| 5W1H sections | ✓ PASS | 114 (육하원칙 유지) |
| 5W1H labels (6 × 114) | ✓ PASS | 684 |
| Why-matters | ✓ PASS | 114 |
| Score sections | ✓ PASS | 114 |
| Source buttons | ✓ PASS | 38 (citations 있는 프로젝트만) |

## Tier distribution (unchanged)

| Tier | Count | Score range |
|---|---|---|
| S | 25 | 85+ |
| A | 61 | 70-84 |
| B | 28 | 55-69 |
| Total | **114** | — |

## File metrics (v4 → v5)

| Metric | v4 | v5 | Δ |
|---|---|---|---|
| Size | 622,448 bytes | **1,151,598 bytes** | **+85%** |
| Korean chars | 30,892 | **72,880** | **+136%** |
| English chars | 280,621 | 451,881 | +61% |
| Korean/English ratio | 1:9.08 | **1:6.20** | 한글이 더 많이 보강됨 |
| 논증 단계 | 0 (단순 나열) | **570** (114 × 5) | +∞ |

## 카드 구조 (최종 v5)

```
[Card #1]
 ├─ Card header (rank, tier badge, total score)
 ├─ Title + meta (cat, topic)
 ├─ 🟡 Why matters (yellow callout)
 ├─ 📋 5W1H (open) — 6개 항목
 ├─ 🔬 근거·논증 체계 (open) — 5단계 step
 │    ├─ 1단계: 근거의 정의 (5개 데이터 정의)
 │    ├─ 2단계: 구체적 근거 내용 (citation + metric + OSS)
 │    ├─ 3단계: 종합 (librarian rationale_v2 + rationale_v2_text)
 │    ├─ 4단계: 평가 과정 (rubric + 가중치 표 + tier 기준 + score_reason)
 │    └─ 5단계: 결론 (강점 + 약점 + 권고 + verdict)
 ├─ 점수 세부 (RV/UI/F/E + breakdown)
 └─ Sources (arXiv + OSS repo 버튼)
```

## Final Verdict

**GATE 8: PASS**

사용자 진정한 요구사항 해결:
- ✅ 근거가 무엇인지 (Step 1: 정의)
- ✅ 어떤 내용인지 (Step 2: citation/metric/OSS 구체적 표시)
- ✅ 종합하면 어떤 내용인지 (Step 3: librarian synthesis + rationale_v2_text)
- ✅ 어떤 과정을 통해 (Step 4: rubric + 가중치 + 공식 + score_reason)
- ✅ 어떤 결론이 났는지 (Step 5: tier + 강점 + 약점 + 권고 + verdict)

## 산출물

- `research/llm-agent-efficiency-accuracy-mindmap-ranking.html` (1,151,598 bytes)
- `research/trend-research/_build_ranking_v5.js` (649 lines)
- `research/review/_gate8_verify.js` (verifier)
- `research/review/_gate8_critic_combined.md` (이 보고서)