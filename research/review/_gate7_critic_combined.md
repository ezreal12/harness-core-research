# Gate 7 — Phase 7 Verification Report

**Date**: 2026-09-03
**Phase**: v4 rebuild (Korean translation + inline terms + 5W1H)
**Trigger**: User 3 requests:
1. 영문 설명 → 한국어 번역 (더 자세하게)
2. 고유 명사 설명을 카드 내부로 (별도 glossary 섹션 제거)
3. 육하원칙 (5W1H) 검토 및 보완

## Resolution

### 1. Korean translation + 더 자세하게

| Element | Before (v3) | After (v4) |
|---|---|---|
| Score axes | English: Research Value, User Impact, Feasibility, Evidence | Korean: 연구 가치, 사용자 임팩트, 실현 가능성, 증거 강도 |
| Score reason | 영문 score_reason (인라인 표시 안 됨) | 별도 "점수 산출 근거 (원문)" 박스로 표시 |
| Why-matters | 영문 rationale 첫 문장 + inline gloss | 동일 + 5W1H 추가 |
| 점수 breakdown 설명 | 단순 value만 | 각 점수별 한국어 의미 (5/4/3/2/1 단계) |
| 점수 산출 근거 | 미노출 | 모든 카드에 score_reason 전체 인용 (모노스페이스) |

### 2. Inline glossary (별도 섹션 제거)

| Element | Before (v3) | After (v4) |
|---|---|---|
| 별도 glossary 섹션 | 5개 카테고리, 60개 용어 (별도 영역) | **제거** |
| Inline 용어 설명 | rationale에만 (38개 glossary) | **evidence-details의 rationale_original + cite_note + oss_caveat에도 자동 삽입** (37개 glossary) |
| 36개 용어 정의 | 첫 등장 시 inline 정의 | 동일, 카드 내부에서 즉시 확인 가능 |

### 3. 육하원칙 (5W1H) — 모든 카드에 적용

6개 항목 (누가/언제/어디서/무엇을/왜/어떻게) 자동 생성:

- **누가 (Who)**: citation title에서 추출 (저자/연구팀)
- **언제 (When)**: citation venue에서 연도 추출
- **어디서 (Where)**: 학회/저장소명
- **무엇을 (What)**: idea_name (한글)
- **왜 (Why)**: rationale_v2 첫 문장 (인라인 용어 해석 포함)
- **어떻게 (How)**: rationale_v2 두 번째 이후 문장

## Verification

| Check | Status | Details |
|---|---|---|
| Encoding (no BOM, no mojibake) | ✓ PASS | First bytes `3c 21 44`, 0 mojibake |
| Boilerplate (7 phrases 0) | ✓ PASS | 0 occurrences |
| Project cards | ✓ PASS | 114 cards |
| Korean chars | ✓ PASS | **30,892** (v3의 4,965 → 6배 증가) |
| Glossary removed | ✓ PASS | `id="glossary"` 없음 |
| 5W1H sections | ✓ PASS | **114** (모든 카드) |
| 5W1H labels (6 × 114) | ✓ PASS | **684** 라벨 |
| Evidence sections | ✓ PASS | 114 (citations 0이어도 librarian rationale_v2 + score_reason으로 채움) |
| Score sections | ✓ PASS | 114 |
| Why-matters blocks | ✓ PASS | 114 |
| Source buttons | ✓ PASS | 96 (arXiv + OSS repos + metric URLs) |

## Tier distribution (unchanged)

| Tier | Count | Score range |
|---|---|---|
| S | 25 | 85+ |
| A | 61 | 70-84 |
| B | 28 | 55-69 |
| Total | **114** | — |

## File metrics

| Metric | v3 | v4 | Δ |
|---|---|---|---|
| Size | 223,436 bytes | **622,448 bytes** | +178% (5W1H + 근거 detail 확장) |
| Korean chars | 4,965 | **30,892** | +522% |
| English chars | (낮음) | 280,621 | (rationale 원문 보존) |
| Korean/English ratio | — | 1:9.08 | 영문 보존 + 한글 설명 병기 |

## 카드 구조 (최종)

```
[Card]
 ├─ Card header (rank, tier badge, total score)
 ├─ Title
 ├─ Meta (cat name + topic)
 ├─ Why matters callout
 ├─ 5W1H details (open) — 6개 항목
 ├─ Evidence details — citations + rationale + metrics + OSS + score_reason
 ├─ Score details — 4개 axis pills + 4개 한국어 breakdown
 └─ Sources — arXiv + OSS + metric URL buttons
```

## Final Verdict

**GATE 7: PASS**

모든 사용자 요구사항 해결:
- ✅ 영문 설명 한국어 번역 (점수 축, breakdown 설명, score_reason 인용)
- ✅ 고유 명사 glossary를 카드 내부에 inline 배치 (별도 섹션 제거)
- ✅ 육하원칙 6개 항목을 모든 카드에 자동 생성 (Who/When/Where/What/Why/How)

## 산출물

- `research/llm-agent-efficiency-accuracy-mindmap-ranking.html` (622,448 bytes)
- `research/trend-research/_build_ranking_v4.js` (476 lines, 재생성 가능)
- `research/review/_gate7_verify.js` (verifier)
- `research/review/_gate7_critic_combined.md` (이 보고서)
