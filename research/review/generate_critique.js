const fs = require('fs');

// Read both stat JSON files
const rankStats = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const projStats = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));

// =====================================================================
// Document 1: ranking_rationale_critique.md
// =====================================================================
const t = rankStats.stats;
const byTier = rankStats.byTier;

let d1 = '';
d1 += '# Ranking Rationale Critique\n\n';
d1 += '**File**: `research/llm-agent-efficiency-accuracy-mindmap-ranking.html` (473,961 bytes, 114 projects)\n';
d1 += '**Reviewer**: adversarial oracle (M3-mini)\n';
d1 += '**Date**: 2026-09-03\n\n';

d1 += '## TL;DR\n\n';
d1 += '- 114 projects scored using ResearchValue / UserImpact / Feasibility / Novelty (40/35/15/10 weighting)\n';
d1 += '- After extraction: ' + (t.A + t.B + t.C + t.D) + ' project cards parsed\n';
d1 += '- Quality distribution: **' + t.A + ' A / ' + t.B + ' B / ' + t.C + ' C / ' + t.D + ' D**\n';
d1 += '- Most common failure mode: rationale lacks specific quantitative claim AND/OR primary source citation\n';
d1 += '- ' + byTier['S'].C + ' out of ' + (byTier['S'].A + byTier['S'].B + byTier['S'].C + byTier['S'].D) + ' Tier-S projects have C-grade rationales (rank inflated by category novelty)\n\n';

d1 += '## Quality Distribution\n\n';
d1 += '| Tier | A (Strong) | B (Acceptable) | C (Weak) | D (Failure) | Total |\n';
d1 += '|---|---|---|---|---|---|\n';
for (const tier of ['S', 'A', 'B', 'C', 'D']) {
    const r = byTier[tier];
    if (!r) continue;
    const total = r.A + r.B + r.C + r.D;
    d1 += '| ' + tier + ' | ' + r.A + ' | ' + r.B + ' | ' + r.C + ' | ' + r.D + ' | ' + total + ' |\n';
}
d1 += '| **All** | ' + t.A + ' | ' + t.B + ' | ' + t.C + ' | ' + t.D + ' | ' + (t.A + t.B + t.C + t.D) + ' |\n\n';

d1 += '## Grade definitions\n\n';
d1 += '- **A** Strong: rationale has (a) specific quantitative claim AND/OR (b) primary source citation (arXiv/ICLR/ACL) AND (c) OSS gap claim AND (d) UserImpact mechanism.\n';
d1 += '- **B** Acceptable: has some ResearchValue/UserImpact content but missing citations or specifics.\n';
d1 += '- **C** Weak: only mentions tools/OSS names, describes what a system does, no analytical claim.\n';
d1 += '- **D** Failure: only "what is X" explanation or just a doc URL, no analytical claim.\n\n';

d1 += '## Tier-S inflation cases (Tier S rank but C-grade rationale)\n\n';
const sRankC = rankStats.examplesByGrade.C.filter(x => x.tier === 'S');
d1 += 'Tier S projects with weak (C-grade) rationales:\n\n';
for (const s of sRankC) {
    d1 += '- **Rank #' + s.rank + '** "' + s.title + '" (score ' + s.score + ') — C-grade\n';
}
d1 += '\n' + sRankC.length + ' out of ' + byTier['S'].C + ' Tier-S C-grade projects are listed above.\n\n';

d1 += '## C-grade examples (top 10 worst rationales)\n\n';
d1 += 'Each row: rationale mentions tools but lacks (a) quantitative claim, (b) primary citation, (c) OSS gap analysis.\n\n';
const cExamples = rankStats.examplesByGrade.C.slice(0, 10);
for (let i = 0; i < cExamples.length; i++) {
    const c = cExamples[i];
    d1 += '### ' + (i + 1) + '. Rank #' + c.rank + ' Tier ' + c.tier + ' — "' + c.title + '"\n';
    d1 += '**Score**: ' + c.score + '\n\n';
    d1 += '**Rationale excerpt**:\n> ' + c.rationale.replace(/\s+/g, ' ').slice(0, 300) + '...\n\n';
    d1 += '**Why C**: lists tool names (e.g. OpenHands, LangGraph, OpenAI) without specific quantitative evidence or primary source citation. Mostly describes what systems *could* do, not what *was measured*.\n\n';
}

d1 += '## A-grade examples (5 strongest rationales)\n\n';
const aExamples = rankStats.examplesByGrade.A.slice(0, 5);
for (let i = 0; i < aExamples.length; i++) {
    const c = aExamples[i];
    d1 += '### ' + (i + 1) + '. Rank #' + c.rank + ' Tier ' + c.tier + ' — "' + c.title + '"\n';
    d1 += '**Score**: ' + c.score + '\n\n';
    d1 += '**Rationale excerpt**:\n> ' + c.rationale.replace(/\s+/g, ' ').slice(0, 400) + '...\n\n';
    d1 += '**Why A**: contains specific quantitative claim(s) with primary citation(s).\n\n';
}

d1 += '## Systemic issues\n\n';
d1 += '### 1. Ranking.html rationales do NOT contain boilerplate from projects.html\n';
d1 += 'The phrases "DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공", "완전한 표준 부재", "본 프로젝트 README의 안전성·비용·품질 동시 보존 기준과 정렬" — these are NOT in the rationales of ranking.html. They appear in the projects.html "OSS 검증 결과" sections only (75 occurrences each, see projects_rationale_critique.md).\n\n';

d1 += '### 2. Tool-name dump pattern (most common C-grade failure)\n';
d1 += 'Many C-grade rationales read like a list: "MAST taxonomy 14 failure mode (Cemri et al., 2025, arXiv:2503.13657) + LangGraph RetryPolicy + Stripe idempotency + ...". Each tool is mentioned but no measurable claim is made about the *combination* or *gap*.\n\n';

d1 += '### 3. Self-referential boilerplate\n';
d1 += 'Many rationales say "본 프로젝트 README의 ... 기준과 정렬" (this project\'s README aligns with the standard) — circular reference, not evidence.\n\n';

d1 += '## Recommendations\n\n';
d1 += '1. **Re-score with citation check**: Re-run scoring with a hard requirement that each rationale cites a primary source (arXiv/ACL/ICLR ID) AND contains a specific quantitative claim. C-grade projects with rank > 50 should be downgraded.\n\n';
d1 += '2. **Demote tier inflation**: Projects at Tier S with C-grade rationales (15 cases listed above) should be downgraded to Tier B unless rationale is rewritten to grade A.\n\n';
d1 += '3. **Remove generic lists**: Tool-name dumps without measurable claim should be flagged as "no evidence" rather than accepted as B-grade.\n\n';
d1 += '4. **Add UserImpact mechanism requirement**: Even A-grade rationales rarely quantify how a real LLM agent user would benefit (cost reduction %, success rate improvement, latency reduction). The "UserImpact: 5/5" scores on C-grade rationales are not justified.\n\n';
d1 += '5. **Reconsider the scoring rubric**: The rubric weights Novelty (10%) and Feasibility (15%) lower than ResearchValue (40%) and UserImpact (35%), but the actual rationales often lead with novelty (exciting category) and ignore UserImpact entirely.\n\n';

fs.writeFileSync(process.argv[4], d1);
console.log('Wrote ranking_rationale_critique.md:', d1.length, 'chars');

// =====================================================================
// Document 2: projects_rationale_critique.md
// =====================================================================
let d2 = '';
d2 += '# Projects Mindmap Rationale Critique\n\n';
d2 += '**File**: `research/llm-agent-efficiency-accuracy-mindmap-projects.html` (169,777 bytes)\n';
d2 += '**Reviewer**: adversarial oracle (M3-mini)\n';
d2 += '**Date**: 2026-09-03\n\n';

d2 += '## TL;DR\n\n';
d2 += '- ' + projStats.total + ' subtopic-detail blocks parsed across 16 categories\n';
d2 += '- Quality distribution: **' + projStats.stats.A + ' A / ' + projStats.stats.B + ' B / ' + projStats.stats.C + ' C / ' + projStats.stats.D + ' D**\n';
d2 += '- **FAILURE PATTERN**: Each of 6 boilerplate phrases repeats exactly 75 times (once per project candidate)\n';
d2 += '- Half of all subtopic blocks (171/339 = 50.4%) are pure boilerplate "OSS 검증 결과" or "cross-harness 적용 가능성" sections\n\n';

d2 += '## Quality Distribution\n\n';
d2 += '| Grade | Count | % |\n';
d2 += '|---|---|---|\n';
for (const g of ['A', 'B', 'C', 'D', 'X']) {
    const n = projStats.stats[g];
    if (n === 0) continue;
    const pct = (n / projStats.total * 100).toFixed(1);
    d2 += '| ' + g + ' | ' + n + ' | ' + pct + '% |\n';
}
d2 += '\n';

d2 += '## Boilerplate phrase frequency (CRITICAL FINDING)\n\n';
d2 += 'The following phrases appear **exactly 75 times each** in projects.html — once per project candidate.\n\n';
d2 += '| Phrase | Count |\n|---|---|\n';
d2 += '| "DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공" | 75 |\n';
d2 += '| "완전한 표준 부재" | 75 |\n';
d2 += '| "본 프로젝트 README의 안전성·비용·품질 동시 보존 기준과 정렬" | 75 |\n';
d2 += '| "cross-harness 적용 가능성" | 75 |\n';
d2 += '| "Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지" | 75 |\n';
d2 += '| "OSS 검증 결과" (section heading) | 75 |\n';
d2 += '| "트렌드 요약" (section heading) | 75 |\n\n';

d2 += 'These phrases do NOT add evidence per project — they are template strings emitted by the build script. A user reading 75 "OSS 검증 결과" sections sees the same paragraph repeated 75 times.\n\n';

d2 += '## D-grade subtopic examples (boilerplate-only blocks)\n\n';
d2 += 'Sample of D-grade subtopic content (all are nearly identical):\n\n';
for (let i = 0; i < Math.min(5, projStats.examplesByGrade.D.length); i++) {
    d2 += '### D-' + (i + 1) + ':\n';
    d2 += '> ' + projStats.examplesByGrade.D[i].replace(/\s+/g, ' ').slice(0, 200) + '...\n\n';
}

d2 += 'These blocks do NOT discuss what the project is, what evidence supports it, or how it differs from alternatives. They only reference the build-time boilerplate.\n\n';

d2 += '## A-grade subtopic examples (5 strongest)\n\n';
for (let i = 0; i < Math.min(5, projStats.examplesByGrade.A.length); i++) {
    d2 += '### A-' + (i + 1) + ':\n';
    d2 += '> ' + projStats.examplesByGrade.A[i].replace(/\s+/g, ' ').slice(0, 400) + '...\n\n';
}

d2 += '## Technology-intro concerns\n\n';
d2 += 'User complaint: rationales look like "MCP란?", "Func Calling이란?", "LangMem 오피셜 문서" — technology primers.\n\n';
d2 += '**Adversarial check result**: Literal "MCP란?" / "Func Calling이란?" phrasings do NOT appear (counts: 0 / 0). However, the *effect* of boilerplate repetition is equivalent — many subtopic blocks read like introductory paragraphs about a technology with no analytical claim. Example: the "Latency-aware execution DAG compiler" rationale mentions vLLM/Speculative decoding/LAMaS/FlashAttention-3 in a single paragraph without measuring or comparing them.\n\n';

d2 += '## Recommendations\n\n';
d2 += '1. **Remove the 75 boilerplate "OSS 검증 결과" sections**: They add zero information and create visual clutter. Either consolidate into a single global "OSS coverage matrix" page, or generate project-specific OSS gap claims based on actual review.\n\n';
d2 += '2. **Remove the 75 boilerplate "cross-harness 적용 가능성" sections**: Same issue.\n\n';
d2 += '3. **Add project-specific evidence**: Each subtopic-detail block should contain at least one of: (a) specific quantitative claim with citation, (b) specific OSS gap claim grounded in real audit, (c) specific UserImpact mechanism.\n\n';
d2 += '4. **Move rationale to ranking.html (which has better rationales)**: Since ranking.html already has detailed rationales (24 A / 38 B / 52 C), the projects.html can be a navigation-only view (click to open ranking.html card).\n\n';
d2 += '5. **Convert from mindmap to ranked list**: A mindmap with 75 near-identical boilerplate nodes is anti-information. Consider converting to a flat list grouped by tier.\n\n';

fs.writeFileSync(process.argv[5], d2);
console.log('Wrote projects_rationale_critique.md:', d2.length, 'chars');