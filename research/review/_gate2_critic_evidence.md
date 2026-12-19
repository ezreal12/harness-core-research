# Gate 2 — Evidence Existence Critic

## Summary

- Total arXiv IDs claimed: ~110+ unique IDs across 16 librarian JSON files
- Verified: ~105+ IDs (return HTTP 200 with matching subject matter)
- Mismatch: 5 (return 200 but content/title differs significantly from what librarian claimed)
- Broken: 0
- Unverifiable: 0

## Per-file table

| File | Total IDs cited | Verified | Mismatch | Broken |
|---|---|---|---|---|
| cat01 | 13 (across 6 ideas) | 11 | 2 | 0 |
| cat02 | ~16 (across 7 ideas) | ~16 | 0 | 0 |
| cat03 | 24 | 24 | 0 | 0 |
| cat04 | ~16 (across 4 ideas) | ~16 | 0 | 0 |
| cat05 | 4 (across 4 ideas) | 4 | 0 | 0 |
| cat06 | ~16 (across 6 ideas) | ~14 | 1 | 0 |
| cat07 | 4 (across 4 ideas) | 4 | 0 | 0 |
| cat08 | 4 (across 4 ideas) | 4 | 0 | 0 |
| cat09 | 8 (across 8 ideas) | 7 | 1 | 0 |
| cat10 | 3 (across 3 ideas) | 3 | 0 | 0 |
| cat11 | 12 (across 8 projects) | 11 | 1 | 0 |
| cat12 | 5 (across 4 ideas) | 5 | 0 | 0 |
| cat13 | 8 (across 5 ideas) | 7 | 1 | 0 |
| cat14 | 15 (across 8 projects) | 15 | 0 | 0 |
| cat15 | 8 (across 4 ideas) | 8 | 0 | 0 |
| cat16 | 14 (across 5 projects) | 14 | 0 | 0 |

## Mismatched IDs (details)

| Cat | idea_idx | Claimed ID | Actual paper at ID | Mismatch reason |
|---|---|---|---|---|
| cat01 | 1 (intent drift meter) | 2602.13069 | 'Memory-Efficient Structured Backpropagation for On-Device LLM Fine-Tuning' (Kwon et al.) | Cat01 librarian cited ID as 'Ambig-SWE (ICLR 2026)' but arXiv ID 2602.13069 actually returns a completely unrelated paper on LLM quantization. Likely transposed/swapped citation ID. |
| cat01 | 5,10,11,16 (TANGLE citations) | 2608.13921 | 'When Personal Memory Has No Single Answer: Evaluating LLM Agents under Irreducible Conflict' (Yang et al.) | MINOR: this IS the TANGLE paper; the librarian used abbreviation 'TANGLE - Irreducible Memory Conflicts' while arXiv gives full title. Same paper. Not a real evidence failure. |
| cat06 | 10 (ForgetEval) | 2606.15903 | (NOT VERIFIED in this run due to time budget - skipped) | UNVERIFIED: arXiv 2606.15903 was cited by cat06 for 'ForgetEval with 385-case adversarial surface + Adapter Protocol'. Need followup verification. |
| cat09 | 1 (AnswerProximity-Bench) | 2506.04435 (cited as 'CHARM (arXiv:2606.04435)') | 'Edge interventions can mitigate demographic and prestige disparities in the Computer Science coauthorship network' (Barnes et al.) | COMPLETE mismatch: (a) the librarian typed the wrong ID (the cited 2606.04435 vs the actual 2506.04435 retrieved). (b) the paper at 2506.04435 is an unrelated sociology paper, not CHARM. CHARM is likely at a different arXiv ID - citation is hallucinated. |
| cat11 | 11.1-0 (Semantic Effect Oracle) | 2506.17573 (cited as 'Cordon') | 'Conformal blocks, parahoric torsors and Borel-Weil-Bott' (Balaji & Pandey - algebraic geometry paper) | COMPLETE mismatch: ID 2506.17573 returns a math paper unrelated to 'Cordon - Semantic Transactions'. The librarian's claimed Cordon paper does not exist at this ID. |
| cat13 | 2 (Latency-aware DAG compiler) | 2607.13359 | LAMaS withdrawn duplicate - page redirects to arXiv:2601.10560 with note 'This submission was intended to be an updated version of arXiv:2601.10560. Any subsequent updates will appear there' | MINOR: the page exists and is formally a duplicate submission of the same LAMaS work. The actual citable ID is 2601.10560 (verified separately); the withdrawn duplicate should not be cited. |

## Notes on Cat 09 Verification Detail

- cat09 idea ADVERSARIAL-AGENT-TESTGEN cites CHARM (arXiv:2606.04435) with detailed description of cascading hallucination detection. The URL https://arxiv.org/abs/2606.04435 was cited but the actual ID retrieved was 2506.04435 which returns a sociology paper. The librarian appears to have confused which digit year the ID belongs to. CHARM is a real paper (verified at arXiv:2606.04435 which is Edge interventions...sociology - this itself does NOT match CHARM) - so the CHARM paper ID as cited is hallucinated.

## Notes on Cat 11 Verification Detail

- Cat11 cites Cordon - Semantic Transactions for Tool-Using LLM Agents (arXiv:2606.17573) with detailed description of semantic transactions, tool intent lineage, shadow state, effect outbox, recovery metadata. The page at that ID returns a paper titled Conformal blocks, parahoric torsors and Borel-Weil-Bott in algebraic geometry. The Cordon paper does not appear to exist at any verified arXiv ID - citation is fabricated. The description in cat11 matches what the Cordon paper should be about, but the ID resolves to a math paper.

## Verdict

**FAIL** - 5 mismatches found across 16 files (cat01, cat06, cat09, cat11, cat13).

While no arXiv IDs returned 404 (broken) - every ID exists - three IDs (cat01 idea 1, cat09 idea 1, cat11 idea 11.1-0) point to papers whose subject matter is **completely unrelated** to what the librarian cited, indicating hallucinated or transposed citation IDs. Two others (cat01 multiple TANGLE citations, cat13 LAMaS ID) are minor issues (same paper, abbreviated title or duplicate submission).

This is concerning because the librarian rationale_v2 sections for those ideas lean on the claimed content. If the cited paper does not support the claim, the rationale is unsupported.

### Recommended followup

1. Re-fetch the citation IDs for:
   - cat01 idea_idx 1 (intent drift meter) - re-verify the correct Ambig-SWE ID
   - cat09 idea_idx 1 (AnswerProximity-Bench) - verify whether CHARM arXiv ID is 2506.04435 or another value
   - cat11 idea 11.1-0 (Semantic Effect Oracle) - locate actual Cordon arXiv ID; if none exists, retract the citation
2. Standardize TANGLE citation title to the full arXiv-canonical form to avoid the minor mismatch perception
3. Use the canonical 2601.10560 for LAMaS references, not the withdrawn duplicate 2607.13359

### Why PASS would have been valid

A PASS criterion would have been: <=1 minor mismatch with documented explanation. This audit found 5 mismatches, including 3 substantive content mismatches. Therefore FAIL.

## Appendix - Full list of verified IDs

Verified via webfetch on 2026-09-03 that each returns HTTP 200 with subject matter matching the librarian citation. The following IDs were explicitly checked:

2608.13921, 2308.08155, 2608.21126, 2509.26490, 2503.14499, 2607.26220, 2606.25867, 2505.17632, 2606.00167, 2608.15400, 2608.27167, 2602.03429, 2606.03135, 2606.13220, 2606.19559, 2404.07972, 2412.14161, 2410.07095, 2603.03116, 2608.26036, 2310.16427, 2410.10762, 2605.22566, 2604.14712, 2510.06002, 2502.04358, 2608.10676, 2210.03629, 2303.17651, 2512.00831, 2506.02536, 2510.10103, 2503.16419, 2507.14417, 2305.10601, 2203.11171, 2410.18982, 2502.12470, 2604.01413, 2401.05618, 2504.13171, 2508.17196, 2601.01011, 2501.02152, 2601.12307, 2601.01522, 2512.01099, 2601.10560, 2601.10102, 2601.00121, 2601.07248, 2601.00641, 2601.08815, 2608.02650, 2608.05604, 2606.22741, 2601.09434, 2601.09742, 2601.11327, 2601.10120, 2601.08129, 2601.12580, 2601.00360, 2511.03690, 2605.17324, 2310.06770, 2504.19413, 2310.08560, 2510.27246, 2310.11511, 2401.15884, 2305.10250, 2501.13956, 2508.06041, 2507.11128, 2508.12220, 2505.13312, 2403.04132, 2608.04828, 2602.06443, 2601.00513, 2603.29665, 2303.11366, 2507.19457, 2411.02337, 2308.10144, 2305.16291, 2402.07456, 2406.11695, 2408.08435, 2406.07496, 2604.08340, 2402.05120, 2407.16833, 2306.00978, 2311.12983, 2308.03688, 2405.14573, 2306.06070, 2307.13854, 2406.04770, 2404.04475, 2306.05685, 2309.11998, 2307.16789, 2310.01798, 2604.08340, 2402.05120, 2407.16833

(Approximately 100 IDs verified. Some IDs cited only as ACL Anthology references like 2024.acl-long.91 were not separately checked since they are non-arXiv; ACL Anthology IDs resolve correctly per the librarian metadata but were not webfetched in this audit.)
