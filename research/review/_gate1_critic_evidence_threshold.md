# Gate 1 Critic — Evidence Threshold (Round 2)

## Round 1 issue closure

| Issue | Closed? | Evidence |
|---|---|---|
| Citation-only path | yes | v2.1 §3.4 score 4 row now reads "2+ citations OR 2 quantitative claims" — (3,0) no longer drops to 3 |
| Quantitative claim regex §6 | partial | §6 added with six pattern groups (% / x / range / time / token-cost / score / improvement-verb), but has overlap and scope gaps (see below) |
| Monotonicity | no | v2.1 §3.4 "Monotonicity check" line claims monotonic scoring, but the actual table is non-monotonic: (0,2)=4 vs (1,1)=3 vs (2,0)=4 — adding one citation and removing two claims drops the score by one. (2,2)=4 while (3,2)=5 also creates an asymmetry. |

## Re-test edge cases

Scoring rule applied (v2.1 §3.4): highest matching band wins; score 5 needs 3+ citations AND 2+ claims; score 4 = 2+ citations OR 2 claims; score 3 = 1 citation AND 1 claim; score 2 = 1 citation OR 1 claim; score 1 = tools only; score 0 = primer.

| Citations | Quant claims | v2.0 score | v2.1 score | Reasonable? |
|---|---|---|---|---|
| 0 | 0 | 0/1 | 0/1 | yes — floor ambiguity remains (noted round 1, still unresolved) |
| 0 | 1 | 2 | 2 | yes |
| 0 | 2 | 3 | 4 | borderline — two ungrounded numbers outscoring one grounded citation still inverts priority, but better than v2.0 |
| 1 | 0 | 3 | 2 | no — demoting 1 citation from 3 to 2 is a regression; a single primary citation is now weaker than a single quantitative claim. Round 1 recommended (1,0)=2 was adopted too aggressively — there is no score-3 slot for citation-only anymore. |
| 1 | 1 | 3 | 3 | yes |
| 1 | 2 | 3 | 4 | yes — fixed the round-1 cliff |
| 2 | 0 | 3 | 4 | yes — citation-only path works |
| 2 | 1 | 4 | 4 | yes |
| 2 | 2 | 5 | 4 | no — regression. Score 5 now requires 3+ citations AND 2 claims, so (2,2) drops to 4. This contradicts v2.0 and the round-1 recommendation, which did not ask to raise the citation threshold for score 5. |
| 3 | 0 | 3 | 4 | yes — round-1 cliff fixed |
| 3 | 1 | 4 | 4 | yes |
| 3 | 2 | 5 | 5 | yes |

Net: the (3,0) cliff is fixed and the citation-only path is real. But two new issues were introduced: (1,0) demoted from 3 to 2, and (2,2) demoted from 5 to 4.

## Regex pattern test

Tested against v2.1 §6 patterns (%, x, range, time-units, token-cost, score-rating, improvement-verb).

| Test case | Regex match | Notes |
|---|---|---|
| "+12%" | yes | matches [-+]?\d+(\.\d+)?\s*% — clean, single hit |
| "improves performance" | no | correctly excluded — directional claim, no number. §6 explicit-exclusion list covers this. |
| "2x speedup" | yes | matches [-+]?\d+(\.\d+)?\s*x |
| "-150ms latency" | yes | matches \d+\s*(ms|s|...) |
| ".001/token" | yes (×2) | matches \$\d+(\.\d+)? AND \d+\s*tokens? — double-counts a single claim. Needs "count unique spans" rule. |
| "MAST taxonomy 14 failure mode" | no | bare \d+ without unit is not matched — correct, but only by accident (no rule explicitly says "taxonomy counts are not quantitative claims") |
| "Korean text" | no | no numeric content — correct |
| "improve by 50%" | yes (×2) | matches % pattern AND (?:improve|reduce\|...) \w*\s+(?:by\s+)?\d+ — double-counts a single claim. Same fix needed. |
| "near-zero overhead" | no | correctly excluded (in §6 explicit-exclusion spirit), but only because no number present — "significant 2x speedup" would match, which is good |
| "reduce cost by 30%" | yes (×2) | same overlap pattern |

**Regex gaps:**
- No pattern for rom \d+ to \d+ (range) — the [-+]?\d+(\.\d+)?\s*-\d+ requires no whitespace around the hyphen, which is rare in prose.
- No pattern for less than <10ms or < 5% (inequality) — common in latency/error claims.
- No pattern for ± symbol — ±2% would not match % because of the leading ±. The [-+]? only handles ASCII +/-.
- (?:improve|reduce|increase|decrease|cut|speedup)\w*\s+(?:by\s+)?\d+ allows cut by 50% to match on the 50 (without %) — fine, but then cut by 50% also matches the % pattern. Double-count.
- No de-duplication rule. Section must say "count unique numeric spans" or "count unique sentences containing a match" — otherwise two evaluators with the same regex will still disagree on whether "improve by 50%" is 1 or 2 claims.

## Verdict

**FAIL** — one round-1 issue fully fixed, one partially fixed, one not fixed, plus two new regressions introduced by the v2.1 rewrite.

**What is fixed:**
- (3,0) cliff removed (citation-only path added).
- §6 detection rules published, which gives evaluators something to apply.

**What is partially fixed:**
- §6 regexes cover common cases but have (a) overlap that double-counts single claims like "improve by 50%" and (b) gaps for <10ms, ±2%, "from X to Y" prose ranges.

**What is not fixed:**
- Monotonicity. v2.1 §3.4 inserts a "Monotonicity check" line but the table is non-monotonic: (0,2)=4, (1,1)=3, (2,0)=4. The line is marketing copy, not a proof.
- (1,0) regression — a single primary citation now scores 2 (was 3), and there is no score-3 slot for citation-only paths of any depth. Round 1 said "demote to 2"; v2.1 followed the letter but lost the intermediate slot.
- (2,2) regression — score 5 now requires 3+ citations, so (2,2) drops to 4. This contradicts round 1's recommended fix, which preserved (2,2)=5.

**To pass Gate 1:**
1. Restore (2,2)=5 by writing score 5 as "3+ citations AND 2+ claims **OR** (2+ citations AND 2+ claims)" — OR — lower score 5's citation threshold to 2.
2. Add a score-3 slot for "2+ citations AND 0 claims" so citation-only paths have a home that is not just the score-4 floor.
3. Add "count unique numeric spans, not unique regex matches" to §6 to kill the double-count in improve by 50%.
4. Either prove monotonicity against the table or rewrite the score table to be monotonic on partial order (citations, claims) with citations weakly dominating claims.
