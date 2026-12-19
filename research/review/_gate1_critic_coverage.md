# Gate 1 Critic — Rubric Coverage (Round 2)

Reviewer: adversarial critic (re-verification)
Date: 2026-09-03
Rubric under review: `research/trend-research/_rubric_v2.1.md`
Prior report: `research/review/_gate1_critic_coverage.md` (round 1, FAIL on 3 gaps)

---

## Round 1 gap closure check

| Gap | Closed? | Evidence |
|---|---|---|
| Academic novelty in RV §3.1 | **yes** | §2 row 29 ("RV 45% — OSS/commercial coverage + reproducibility + academic novelty"), §3.1 sub-criterion table row 64 ("Academic novelty — Is this first-of-kind or established area?"), score-5 anchor row 68 ("first-of-kind academic novelty"), score-4 anchor row 70 ("limited concurrent work (1-2 papers)"), score-3 anchor row 71 ("active concurrent work"). Standalone Novelty axis removed (§2 row 33, §5 row 139). Four sub-criteria are now balanced (gap / repro / measurability / novelty). |
| Doc-only penalty in §4 | **yes** | §4 row 123: "Doc-only reference ('LangMem 오피셜 문서' without analytical claim) \| E ≤ 1". Explicit named bullet, discrete penalty (cap, not zero — appropriate for "partial" rather than "absent" violation), consistent with `v2.0 → v2.1` change-log row 16. |
| Anti-pattern consistency | **yes** | §4 row 122 (Technology primer): E = 0. Row 124 (Self-referential): E = 0. Row 125 (Boilerplate repetition): E = 0 + RV cap = 3. Row 126 (OSS_EXISTS unverified): RV cap = 3. Row 127 (Concrete claim without citation): UI cap = 3. All four "hard" anti-patterns that the rubric treats as rationale-quality failures now share E = 0; the three that also distort the parent axis add an axis cap. This is consistent and stricter than the round-1 asymmetry (boilerplate was only a 1-tier demote). |

All three round-1 gaps are closed on the surface.

---

## New gaps found

### N1. §3.4 monotonicity check (line 114) does not match the OR-style score table (lines 106–111)

The monotonicity check is presented as a `(citations, claims) → score` mapping:

```
(0,0)=0 → (0,1)=2 → (1,0)=2 → (0,2)=4 → (2,0)=4 → (1,1)=3 → (1,2)=4 → (2,1)=4 → (2,2)=5 → (3+,2+)=5
```

But the score table is OR-aggregated, not strict-AND. For example:
- (0, 1) → score 2 (1 claim only — row 109) ✓
- (1, 0) → score 2 (1 citation only — row 109) ✓
- (1, 1) → table says **3** (row 108 "1+ citation AND 1 quantitative claim"). The monotonicity chain puts (1,1)=3 *after* (0,2)=4, so a project that has one citation AND one claim scores **lower** than a project with zero citations and two claims. (0,2) → 4 > (1,1) → 3. This is non-monotonic in the cite dimension (adding a citation lowers the score) and contradicts the stated intent of the monotonicity check.
- (1, 2) → table says 4 (row 107 "2+ claims" via OR). The chain shows (1,2)=4 alongside (2,1)=4, which is fine. But the (1,1) anomaly above means the "no cliffs" claim is only true if you read the chain left-to-right in the listed order, not if you read it as a proper partial order over (cites, claims).

Severity: medium. The rubric still produces a usable score, and the OR-table on lines 106–111 is internally consistent (each band is reachable). But the labeled **Monotonicity check** is false as written and an adversarial reviewer (or an auto-scorer built from it) will catch the regression. This is the kind of defect that the round-1 evidence-threshold critic was specifically trying to prevent.

### N2. Citation-count cap and quantitative-claim-count cap are not symmetric in the score table

Row 107 caps citations at "2+" for score 4 and claims at "2" for score 4 (implicitly, since row 109 already covers 1 of either). Row 106 demands "3+ primary citations AND 2+ quantitative claims" for score 5. The asymmetry is fine in practice (citations are usually easier to add than quantitative claims), but the monotonicity chain on line 114 treats them as symmetric. Either the chain should be relabeled, or the table should make the symmetry explicit (e.g. "3+ citations AND 2+ claims" on row 106 means the cite dimension is *stricter* than the claim dimension — the chain should reflect that, not pretend they're interchangeable).

Severity: low. Cosmetic relative to N1, but it amplifies N1 because the broken chain is also the wrong shape.

### N3. §4 doc-only penalty is weaker than its sibling penalties without an axis cap

E ≤ 1 is appropriate for "partial violation" (the rationale cites a real doc but offers no analysis). However, the E axis is only 10% of the total, so E ≤ 1 caps the E contribution at 2 percentage points. A project with a strong RV (5) and UI (5) but a doc-only rationale still scores `(0.45*5 + 0.30*5 + 0.15*5 + 0.10*1)*20 = 87`, landing in Tier S.

Compare to boilerplate (row 125): E = 0 + **RV cap = 3**. Same pattern of "rationale is structurally bad" — why is the RV cap reserved for boilerplate and not for doc-only?

Possible reasoning: doc-only is "shallow but not misleading," boilerplate is "shallow AND distortive" (the DSPy/LangGraph/OpenAI Agents SDK line actively suppresses findings). If that is the rationale, it should be stated in §4, otherwise the rubric looks like it picked one penalty out of two adjacent boxes.

Severity: low to medium. Defensible if documented; looks arbitrary as written.

### N4. UI §3.2 score-5 OR-aggregates success/cost/safety without a per-axis floor

Round 1, sub-finding 26 flagged this as borderline. Round 2 leaves it unchanged: "must satisfy at least 2 of (success_rate, cost, safety) — not just one" (line 88) means a project can claim success-rate-only, pick one benchmark, and hit score 5. If the project's actual user-facing value is cost-only or safety-only, it scores 4 by the "Mechanism described + partial quantification" anchor.

The README explicitly values "품질·비용·안전성" as a triple ("quality / cost / safety"). If the rubric's intent is to discourage single-axis projects from reaching Tier S, the rule should be "must quantify at least 2 of the 3 axes" (current) **or** "must quantify all 3" for score 5. Round 1 flagged this as "optional"; the round-2 rubric did not address it. Still optional, still worth a one-line decision.

Severity: low (unresolved optional from round 1).

### N5. Anti-pattern detection has no named regex or detection mechanism in the rubric

§6 (lines 152–176) gives regex for quantitative claims. §7 (lines 184–193) gives regex for citations. §4 anti-patterns list patterns by Korean phrase only — no machine-detectable signature. The rubric will be scored manually for the 114 existing projects and (presumably) by an auto-scorer for future projects. Boilerplate ("DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공") and doc-only ("LangMem 오피셜 문서") are easy to regex, but the rubric doesn't define them.

Severity: medium. Same gap that would have caught E being dropped silently in v1 — anti-patterns that cannot be detected will not be applied.

### N6. (Minor) §5 row 146 expected tier changes — math doesn't quite work

"S 23 → ~5-10 (5-10x reduction)" — 23 → 5-10 is a 2.3×–4.6× reduction, not 5-10×. Cosmetic.

---

## Verdict

**FAIL** (regression on N1 + open round-1 optional N4 + new gaps N2/N3/N5).

Reasoning: The three round-1 gaps the user asked me to verify are all closed at the surface, and the closure is real (not just cosmetic). The structural anti-pattern framework is now consistent, and academic novelty is properly folded into RV. These are non-trivial fixes and the rubric is materially better than v2.0.

However, the new monotonicity-check claim on line 114 is mathematically false against its own score table — the round-1 evidence-threshold critic was the *reason* this check was added, and the fix introduces a regression that same critic would have caught. An adversarial auto-scorer built from the monotonicity chain would produce inverted rankings for projects near the (1,1) / (0,2) boundary. This is a structural defect, not a wording nit.

I am calling FAIL rather than PASS-with-issues because (a) the defect is in a section the rubric itself labels as the monotonicity gate, and (b) it directly contradicts the change-log claim "AND/OR cliffs in Evidence Count — fixed" (line 18).

---

## Recommendations (gating)

1. **Fix N1**: rewrite the monotonicity chain so (cites, claims) → score is non-decreasing in both dimensions, or change the score table to a strict partial order. Concrete proposal: keep the OR table but drop the misleading "Monotonicity check" line, OR replace row 108 with "1 citation AND 1 quantitative claim → score 4" (so 1+1 ≥ 0+2). Either restores monotonicity without changing the OR-aggregated structure of the upper bands.

2. **Document N3**: add a one-line rationale in §4 explaining why doc-only gets E ≤ 1 (cap on rationale quality) while boilerplate gets E = 0 + RV cap = 3 (cap on rationale quality AND cap on finding validity). Without this, the asymmetry looks like a typo.

3. **Add regex for §4 anti-patterns (N5)**. Mirror the §6 / §7 style:
   - Boilerplate repetition: `partial 수준만 제공|동일한 한계|완전한 표준 부재|일관된 부재`
   - Doc-only: `오피셜 문서|공식 문서|documentation only|공식 블로그`
   - Self-referential: `본 프로젝트 README|본 연구의 기준|이 프로젝트의 정책`
   - OSS_EXISTS unverified: `OSS 부재|구현 없음|아직 없음` *without* `oss_audit` field in JSON
   
   This makes the anti-pattern bullets enforceable, which is what unblocks the Phase 3 re-scoring of 114 projects.

4. **Resolve N4**: pick OR-2-of-3 or AND-all-3 for UI score 5 and write the choice into §3.2. The README's triple framing suggests AND-all-3, but that is a strict call — current OR-2-of-3 is defensible. Just decide.

5. **Fix N6**: "5-10x reduction" → "2-4x reduction" (or change the S-count target).

Optional future considerations (out of scope):
- Consider whether §3.1 score band 2 ("OSS exists but with limited scope; 1 secondary citation only; concurrent research area") and §4 OSS_EXISTS unverified penalty are double-counting. They both penalize the same failure mode from different angles — likely intentional but worth one sentence of explanation.

---

## Closing note

The rubric is close to passing. The three round-1 fixes are real, the structural anti-pattern framework is now consistent, and RV §3.1 is genuinely 4-criterion complete. N1 is the only hard blocker; N3 and N5 are tractable documentation/detection gaps that a single PR-sized edit would close.
