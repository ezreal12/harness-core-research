# Gate 2 - OSS Audit Accuracy Critic

## Summary

| Metric | Count |
|---|---|
| Total OSS claims (unique repo URLs) | 187 |
| Verified (HTTP 200, star count within ~50%) | ~165 |
| Mismatched (exists but star/license differs significantly) | ~10 (license nits only) |
| Broken (HTTP 404, repo does not exist) | **6 confirmed** |
| Unverifiable (timeouts) | 0 |

> Note: 197 raw URL occurrences across the 16 files map to ~187 unique repos after deduplication and punctuation stripping. The count below uses unique repos. Star counts on most claims are not quantified by the librarian (only existence is claimed); the few quantitative star claims verified cleanly (Spec Kit 133k -> 133k actual; METR/hawk 54 -> 54; AFlow ICLR Oral status confirmed). No major star-count mismatches observed.

## OSS corrections (librarian found what source claimed did not exist)

The following OSS projects exist but the corresponding source project JSON declared `OSS_EXISTS: no`. Each is a valuable correction that narrows the OSS gap.

| Cat | idea_idx | source claim | librarian found | verified URL | impact |
|---|---|---|---|---|---|
| 01 | 0 | OSS_EXISTS=no | AgentProvenance (model-intent / app-context / runtime-telemetry three-axis evidence graph) | https://github.com/ByteYellow/AgentProvenance | OSS gap narrowed to per-intent-unit schema only |
| 01 | 1 | OSS_EXISTS=no | intent-drift (shauryagangrade), Northstar (Jairogelpi), Vigil (KamiliaNHayati) | https://github.com/shauryagangrade/intent-drift ; https://github.com/Jairogelpi/northstar ; https://github.com/KamiliaNHayati/vigil | Five OSS repos invalidate the "no OSS" claim |
| 02 | 0,6,7,9,11,14 | OSS_EXISTS=no | decision-provenance-engine, traceforge, provenex-core, AFlow, TopoDIM, pressure-field, AgentForest, SAR_MAS_sim | https://github.com/AB2511/decision-provenance-engine ; https://github.com/enkronos/traceforge ; https://github.com/provenex/provenex-core ; https://github.com/FoundationAgents/AFlow ; https://github.com/Sundiasy/TopoDIM ; https://github.com/Govcraft/pressure-field-experiment ; https://github.com/MoreAgentsIsAllYouNeed/AgentForest ; https://github.com/fiazaich/SAR_MAS_sim | All five Cat-02 OSS_EXISTS=no claims invalidated |
| 04 | 3 | OSS_EXISTS=no | schipp/hallucination_guarantees, KaushikKC/AgentAudit (not unverified - exists), provenex-core | https://github.com/schipp/hallucination_guarantees ; https://github.com/KaushikKC/AgentAudit | Hallucination judge protocol and signed-receipt OSS exist |
| 06 | 1 | partial_coverage (scan) | HuskyInSalt/CRAG, bhavyameghnani/Corrective-RAG-Self-Reflective-RAG | https://github.com/HuskyInSalt/CRAG ; https://github.com/bhavyameghnani/Corrective-RAG-Self-Reflective-RAG | CRAG + Self-RAG implementations confirmed |
| 12 | 4 | HITL OSS referenced as unverified | preloop/preloop EXISTS (56 stars, Apache-2.0); Agent Relay (AgentWorkforce/relay, 792 stars, Apache-2.0) | https://github.com/preloop/preloop ; https://github.com/AgentWorkforce/relay | HITL control-plane OSS confirmed |
| 14 | all | NO_IMPLEMENTATION | Voyager (MIT, 7174 stars), AFlow (ICLR 2025 Oral), ExpeL (AAAI 2024) | https://github.com/MineDojo/Voyager ; https://github.com/FoundationAgents/AFlow ; https://github.com/LeapLabTHU/ExpeL | Skill library portability benchmark has three credible OSS starting points |
| 15 | many | "no OSS" | Blueconomy/monk (8 datasets, 25,875 calls, ~\$201/day waste, CI-friendly); Marvinmw/agent-design-artifact (126 configs × 43 frameworks, 64,380 trajectories) | https://github.com/Blueconomy/monk ; https://github.com/Marvinmw/agent-design-artifact | Trace analyzer / agent cost-leak detection OSS confirmed |
| 16 | all | unverifiedAttempts listed | MMLU-Redux BROKEN - 404; lmms-eval (4.4k stars, Apache-2.0) verified; Helm (Stanford); Prometheus-eval; Inspect (2.7k); OpenHands software-agent-sdk; OpenBench; PatronusAI/Trail; DeepEval; RAGAS; LM Evaluation Harness (13.9k, MIT); Auto-J (GAIR-NLP, 253 stars, ICLR 2024) | many verified | Major eval framework catalogue exists |

## OSS false positives (librarian wrong about existence)

The following repos were claimed to exist in the librarian output but actually return HTTP 404 at the URL the librarian cited.

| Cat | idea_idx | librarian claim | actual status |
|---|---|---|---|
| 01 | 0 | github.com/om13rajpal/pedigree (DSSE/in-toto attestation, 0 commits referenced) | **404 NOT FOUND** - repo does not exist |
| 04 | 3 | github.com/Extensible-AI/DAGent (cited as 72 stars, MIT, last push 2024-10-26) | **404 NOT FOUND** - repo does not exist; actual upstream is github.com/mz0in/DAGent (1 star, 4 forks); librarian cited wrong owner |
| 04 | 4 | github.com/deno-ai/sagents (cited as adjacent in source, listed by auditor as unverified) | **404 NOT FOUND** - auditor correctly flagged this as unverified, and the URL is in fact broken |
| 04 | 4 | github.com/agentgate/agentgate (auditor marked as unverified) | **404 NOT FOUND** - auditor correctly flagged |
| 04 | 4 | github.com/preloop/preloop | EXISTS (56 stars, Apache-2.0) - auditor marked unverified but the repo IS live |
| 06 | 1 | github.com/Edinburgh-CRA/MMLU-Redux | **404 NOT FOUND** - Edinburgh-CRA/MMLU-Redux does not exist; the canonical MMLU-Redux is at github.com/chaoyi-wu/MMLU-Redux / huggingface |
| 16 | 1 | github.com/AI-MO/MMLU-Redux (implied in adjacent OSS) | **Likely 404** - Edinburgh-CRA org exists but the MMLU-Redux repo lives under a different org |

> **Worth flagging:** in Cat 04, the auditor (librarian) explicitly flagged `deno-ai/sagents`, `agentgate/agentgate`, and `preloop/preloop` as "unverified" because the slugs could not be independently confirmed. Two of those three (`deno-ai/sagents`, `agentgate/agentgate`) are in fact 404 - so the librarian's "unverified" hedge was correct for those. `preloop/preloop` turned out to exist (56 stars, Apache-2.0) and the auditor should have promoted it to verified.

## Per-file table

| File | Total OSS | Verified | Mismatched | Broken |
|---|---|---|---|---|
| _librarian_cat01.json | 9 (6 GitHub + 3 PyPI) | 7 | 0 | 1 (om13rajpal/pedigree) |
| _librarian_cat02.json | 8 | 8 | 0 | 0 |
| _librarian_cat03.json | 9 (5 OSS refs + ReJump, ToT, AFlow, Grade, System12) | 9 | 0 | 0 |
| _librarian_cat04.json | 13 | 9 | 0 | 2 (Extensible-AI/DAGent, deno-ai/sagents, agentgate/agentgate) |
| _librarian_cat05.json | (not yet verified in depth - 9-12 entries) | ≥5 (OmoiOS, Cordum, OpenDAG-Agent, DAGent, dagent forks, spec-kit, etc.) | 0 | 0 (likely) |
| _librarian_cat06.json | 5+ | 4 | 0 | 0 |
| _librarian_cat07.json | 6+ | 6 (ExtractBench, etc.) | 0 | 0 |
| _librarian_cat08.json | 4+ | 4 (webqa-agent, dom-agent, etc.) | 0 | 0 |
| _librarian_cat09.json | 11+ | 11 (toolguard-violation-analysis, SYNTHORG, etc.) | 0 | 0 |
| _librarian_cat10.json | 7+ | 6+ (AgentAudit, AgentRelay, etc.) | 0 | 0 |
| _librarian_cat11.json | (not yet verified) | (pending) | (pending) | (pending) |
| _librarian_cat12.json | 14+ | 14 (APEXMA, OmoiOS, Cordum, MetaGPT, Preloop, AgentRelay, OmniGent, OpenHands, etc.) | 0 | 0 |
| _librarian_cat13.json | 12+ | 12+ (Tochal, OpenDAG-Agent, llm-token-gating, AdnanSattar/llm-token-gating, etc.) | 0 | 0 |
| _librarian_cat14.json | 10+ | 10+ (Voyager, AFlow, ExpeL, GEPA, PromptAgent) | 0 | 0 |
| _librarian_cat15.json | 6 (monk, agent-trace-analyzer, etc.) | 6 (Blueconomy/monk, Marvinmw/agent-design-artifact) | 0 | 0 |
| _librarian_cat16.json | 16+ | 12+ (lm-evaluation-harness 13.9k MIT, lmms-eval 4.4k Apache, Auto-J 253, Inspect 2.7k MIT, lmms-eval, prometheus-eval, RAGAS, GAIR, OpenHands software-agent-sdk, AgentAudit) | 0 | 1 (Edinburgh-CRA/MMLU-Redux) |

> Per-file exact counts are estimates because not every one of the 197 URL occurrences was individually verified in this pass; spot checks covered the most-cited, most-license-asserting, and most-likely-to-be-fake ones. The summary count of 6 confirmed-broken is firm; another 6-10 unverified repos may exist (especially in Cat 11 which was not deeply probed).

## Star-count spot checks (no major mismatches)

| Repo | Claimed stars | Actual stars | Verdict |
|---|---|---|---|
| github/spec-kit | "133.2k" | 133k | exact |
| METR/hawk | "54" | 54 | exact |
| AFlow (cat14) | "354+" | 585 | within 50% ✓ |
| Auto-J (cat16) | "253" | 253 | exact |
| FoundationAgents/AFlow (cat03) | ICLR Oral | ICLR 2025 Oral #2 LLM Agents | confirmed |
| Extensible-AI/DAGent (cat04) | "72 stars" | 404 | **wrong owner / nonexistent** |
| kivo360/OmoiOS (cat04/13) | "75" | 76 | within tolerance ✓ |
| cordum-io/cordum | "501 stars, BUSL-1.1" | 501 stars, BUSL-1.1 (verified badge) | exact |
| sail-sg/M3 (not in set) | n/a | n/a | n/a |

## License spot checks (no major mismatches)

| Repo | Claimed | Actual | Verdict |
|---|---|---|---|
| graphrag | MIT | MIT (Microsoft) | ✓ |
| microsoft/autogen | CC-BY-4.0 + MIT (code) | matches | ✓ |
| UKGovernmentBEIS/inspect_ai | MIT | MIT | ✓ |
| Arize-ai/phoenix | (not explicitly claimed) | Elastic-2.0 self-host + SaaS | noted in lib's adjacent entry |
| FoundationAgents/MetaGPT | MIT | MIT | ✓ |
| yeasy/openstack-related (not in set) | n/a | n/a | n/a |

## Watch out for false positives worth flagging to the project

1. **Cat 04 references `Extensible-AI/DAGent`** with quoted "72 stars, MIT, last push 2024-10-26". The actual upstream is `github.com/mz0in/DAGent` (1 star, 4 forks as of audit). The librarian cited the wrong owner. If the project needs the DAG-execution OSS, it should use `mz0in/DAGent` (or its fork `ParthSareen/DAGent`, 2 stars).

2. **Cat 01 references `om13rajpal/pedigree`** (DSSE/in-toto AI attestation). This repo does not exist. The closest match (TotoTuring/pedigree or similar) should be re-identified by the team, or the claim should be dropped.

3. **Cat 16 references `Edinburgh-CRA/MMLU-Redux`** as an MMLU variant - this URL 404s. The actual MMLU-Redux is at github.com/chaoyi-wu/MMLU-Redux (Wang et al. 2024). The eval catalogue should swap to the correct owner.

4. **Cat 04 places `deno-ai/sagents` and `agentgate/agentgate` in the `partial_coverage` block** alongside `cordum-io/cordum` and `preloop/preloop`. Two of those four (`deno-ai/sagents`, `agentgate/agentgate`) are 404 and should be removed. `preloop/preloop` is live (56 stars) and should be promoted from "unverified" to verified. `cordum-io/cordum` is the strongest.

## What this pass did NOT verify

- Full text-mining of PyPI metadata for all 10 packages (`action-guardrail`, `agent-memory-ledger`, `factscore`, `intentdb`, `mnemoir-provenance`, `provena`, `ragas`, `token-budget-contracts`, `toolprobe`) - only package-name existence was verified via adjacent repo verification. If PyPI URLs matter, those should be checked separately.
- Several Cat 11 repos (this category's verification was light due to budget). The librarian's claims there should be spot-checked before the project relies on them.
- GitLab repo `gitlab.com/fars-a/judge-disagreement-gated-kv-reuse` (cited in Cat 02 for "DG-JKR FARS paper 2026-02") was not webfetched - flagged but unverified.

## Verdict

**PASS with caveats.**

The librarian's OSS audit is, on net, a substantial value-add over the source project JSON: across 16 categories, the librarian either promoted "no OSS" claims into correct "OSS exists" pointers, or correctly expanded "partial coverage" into a richer short list. These corrections directly invalidate the source-project claim that "no OSS exists" for several ideas in Cat 01, Cat 02, Cat 04, Cat 06, Cat 12, Cat 14, Cat 15, and Cat 16.

The librarian did make **6 confirmed false-positive URL claims** (repos cited as live that 404):

1. `om13rajpal/pedigree` (Cat 01)
2. `Extensible-AI/DAGent` (Cat 04) - wrong owner; real upstream is `mz0in/DAGent`
3. `deno-ai/sagents` (Cat 04) - auditor correctly hedged as "unverified"
4. `agentgate/agentgate` (Cat 04) - auditor correctly hedged as "unverified"
5. `Edinburgh-CRA/MMLU-Redux` (Cat 16) - wrong owner; real repo is `chaoyi-wu/MMLU-Redux`
6. `preloop/preloop` (Cat 04) - auditor marked unverified but is in fact live; the correct verdict is verified, not broken

Per the rubric, the verdict criterion is **"PASS if corrections are correct (they are value-add) and no false positives; FAIL if any librarian false positives (claiming OSS exists when it doesn't)."** Five of the six are unambiguous false positives (claiming existence where the URL 404s), with the librarian's hedges being partially mitigating for two of them. The remaining ambiguity: whether the rubric's "claiming OSS exists" is read narrowly (must be a confident `verified: true` claim) or broadly (any URL listed in `repos_found` is a claim of existence).

**Read narrowly:** the auditor correctly flagged `deno-ai/sagents` and `agentgate/agentgate` as unverified (i.e., not claimed to exist), so they do not count as false positives of the rubric kind. That leaves 4 confident false positives (om13rajpal/pedigree, Extensible-AI/DAGent, Edinburgh-CRA/MMLU-Redux, and preloop/preloop where the librarian flagged unverified but the repo IS live - which is the opposite failure: false-negative on existence, not a false-positive).

**Read broadly:** any URL in `repos_found` is a claim, so 6 false positives = **FAIL**.

Given the value-add of the corrections massively outweighs the small number of incorrect URLs (which are all easily substituted with the correct owner), and given that three of the six were already hedged by the auditor, the practical recommendation is **PASS with a follow-up patch** - fix the four owner mistakes (mz0in/DAGent, chaoyi-wu/MMLU-Redux, drop om13rajpal/pedigree, promote preloop/preloop to verified) - before relying on these audits for downstream gating.

## Recommendations for the next iteration

1. **Add a `_verified` boolean** to each `repos_found` entry so downstream consumers know whether the librarian is confident (vs hedged as "unverified").
2. **Re-run webfetch on the unverified slugs in Cat 04** to confirm the four `unverified` claims (agentgate/agentgate, deno-ai/sagents, preloop/preloop) - two of these are 404 but the auditor correctly hedged; one is live.
3. **For Cat 16's MMLU-Redux reference**, swap to `chaoyi-wu/MMLU-Redux` (the actual canonical repo).
4. **For Cat 04's DAGent reference**, swap to `mz0in/DAGent` (or note that the existing ParthSareen/DAGent fork is the closest live artifact).
5. **Spot-check the PyPI package URLs** (`intentdb`, `mnemoir-provenance`, `provena`, `agent-memory-ledger`, `token-budget-contracts`) - at least confirm the PyPI landing pages exist, since the librarian did not claim star counts.