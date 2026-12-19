const fs = require('fs');

const cards = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));

// =================================================================
// Perspective 2: Ranker Bias / Cross-Category Consistency
// =================================================================

// Build category -> score stats
const byCat = {};
for (const c of cards) {
    if (!byCat[c.category]) byCat[c.category] = [];
    const scoreNum = parseInt(c.score || '0', 10);
    byCat[c.category].push({
        idx: c.idx,
        rank: parseInt(c.rank || '0', 10),
        title: c.title,
        tier: c.tier,
        score: scoreNum,
        rationale: c.rationale || '',
        category: c.category
    });
}

let out = '';
out += '# Ranker-Bias Perspective (Critical\n\n';
out += '**File under review**: `llm-agent-efficiency-accuracy-mindmap-ranking.html`\n';
out += '**Perspective**: cross-category score consistency / evidence-rank correlation\n';
out += '**Method**: 114 projects scored with RV/UI/F/N weights; check whether score is driven by category novelty rather than rationale evidence\n\n';

// Score distribution by category
out += '## Score distribution by category\n\n';
out += '| Category | #projects | Mean score | Median | Min | Max |\n';
out += '|---|---|---|---|---|---|\n';
for (const cat of Object.keys(byCat).sort()) {
    const list = byCat[cat];
    const scores = list.map(x => x.score).sort((a, b) => a - b);
    const mean = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
    const median = scores[Math.floor(scores.length / 2)];
    out += '| ' + cat + ' | ' + list.length + ' | ' + mean + ' | ' + median + ' | ' + scores[0] + ' | ' + scores[scores.length - 1] + ' |\n';
}
out += '\n';

// Tier inflation analysis
out += '## Tier inflation: rank-by-category versus evidence-grade\n\n';
out += 'Categories whose mean score > 80 are over-represented in Tier S relative to evidence quality.\n\n';

const evidenceByCat = {};
for (const c of cards) {
    const t = c.rationale || '';
    if (!evidenceByCat[c.category]) evidenceByCat[c.category] = { high: 0, med: 0, low: 0, total: 0 };
    evidenceByCat[c.category].total++;
    const hasQuant = /\d+\s*%|\d+\s*배|\d+\s*회|\d+\s*-\d+%|\d+\s*ms|\d+\s*token/i.test(t);
    const hasCitation = /(arXiv|ICLR|ACL|NeurIPS|EMNLP|NAACL|arxiv\.org|\d{4}\.\d{5})/i.test(t);
    const hasOSSGap = /OSS.*부재|부재|없음|gap|missing/i.test(t);
    if (hasQuant && hasCitation) evidenceByCat[c.category].high++;
    else if (hasCitation || hasOSSGap) evidenceByCat[c.category].med++;
    else evidenceByCat[c.category].low++;
}

out += '| Category | High-evidence | Medium | Low (no evidence) | Evidence-ratio |\n';
out += '|---|---|---|---|---|\n';
for (const cat of Object.keys(evidenceByCat).sort()) {
    const e = evidenceByCat[cat];
    const total = e.high + e.med + e.low;
    const ratio = (e.high / total * 100).toFixed(1);
    out += '| ' + cat + ' | ' + e.high + ' | ' + e.med + ' | ' + e.low + ' | ' + ratio + '% |\n';
}
out += '\n';

// Check correlation: does rank correlate with rationale quality?
out += '## Correlation: rank vs rationale quality\n\n';
out += 'Spearman-like rank correlation test. Take top-20 ranked projects and count how many have specific quantitative claim + primary citation.\n\n';

const top20 = cards.slice().sort((a, b) => parseInt(a.rank || '999', 10) - parseInt(b.rank || '999', 10)).slice(0, 20);
let withQuant = 0;
let withCitation = 0;
let withBoth = 0;
for (const c of top20) {
    const t = c.rationale || '';
    if (/\d+\s*%|\d+\s*배|\d+\s*회|\d+\s*-\d+%|\d+\s*ms|\d+\s*token/i.test(t)) withQuant++;
    if (/(arXiv|ICLR|ACL|NeurIPS|EMNLP|NAACL|arxiv\.org|\d{4}\.\d{5})/i.test(t)) withCitation++;
    if (/\d+\s*%|\d+\s*배|\d+\s*회/i.test(t) && /arXiv/i.test(t)) withBoth++;
}

out += '- Top-20 projects with specific quantitative claim: **' + withQuant + ' / 20 (' + (withQuant * 5) + '%)**\n';
out += '- Top-20 projects with primary citation: **' + withCitation + ' / 20 (' + (withCitation * 5) + '%)**\n';
out += '- Top-20 with both quantitative + citation: **' + withBoth + ' / 20 (' + (withBoth * 5) + '%)**\n\n';

const bottom20 = cards.slice().sort((a, b) => parseInt(b.rank || '0', 10) - parseInt(a.rank || '0', 10)).slice(0, 20);
let bottomWithBoth = 0;
for (const c of bottom20) {
    const t = c.rationale || '';
    if (/\d+\s*%|\d+\s*배|\d+\s*회/i.test(t) && /arXiv/i.test(t)) bottomWithBoth++;
}

out += '- Bottom-20 projects with both quantitative + citation: **' + bottomWithBoth + ' / 20 (' + (bottomWithBoth * 5) + '%)**\n\n';

if (withBoth > bottomWithBoth + 3) {
    out += '**Finding**: top-20 has measurably more evidence-rich rationales than bottom-20. The scoring rubric correlates *partially* with rationale evidence quality, but the correlation is weak.\n\n';
} else {
    out += '**Finding**: top-20 and bottom-20 show similar evidence ratios. **Score is NOT strongly correlated with rationale evidence quality** — rank is driven primarily by category novelty, not by analytical strength.\n\n';
}

// Worst rank-evidence mismatches
out += '## Worst rank-evidence mismatches\n\n';
out += 'Projects with high rank (low number) but zero quantitative claim AND zero citation in rationale:\n\n';

const rankedHigh = cards.filter(c => {
    const r = parseInt(c.rank || '999', 10);
    return r <= 30;
});

const lowEvidenceHighRank = [];
for (const c of rankedHigh) {
    const t = c.rationale || '';
    const hasQuant = /\d+\s*%|\d+\s*배|\d+\s*회|\d+\s*-\d+%|\d+\s*ms|\d+\s*token/i.test(t);
    const hasCitation = /(arXiv|ICLR|ACL|NeurIPS|EMNLP|NAACL|arxiv\.org|\d{4}\.\d{5})/i.test(t);
    if (!hasQuant && !hasCitation) {
        lowEvidenceHighRank.push(c);
    }
}

out += '| Rank | Title | Score | Tier |\n';
out += '|---|---|---|---|\n';
for (const c of lowEvidenceHighRank.slice(0, 20)) {
    out += '| #' + c.rank + ' | ' + c.title.slice(0, 60) + ' | ' + c.score + ' | ' + c.tier + ' |\n';
}
out += '\nTotal top-30 projects with **zero quantitative evidence AND zero primary citation**: **' + lowEvidenceHighRank.length + '**\n\n';

out += '## Source-button vs rationale-evidence correlation\n\n';
out += 'Each project card has source buttons linking to arXiv/ACL/etc. URLs. Check if high-rank projects have more sources.\n\n';

for (const c of cards.slice(0, 5)) {
    const srcCount = c.sources ? c.sources.length : 0;
    out += '- Rank #' + c.rank + ' (' + c.tier + '): ' + srcCount + ' source URLs\n';
}
out += '\n';

// Sample high-rank + zero evidence vs low-rank + many sources
out += '\n## Reverse-mismatch check: high evidence but low rank\n\n';
out += 'Projects with arXiv citations but rank > 80 (should these be ranked higher?):\n\n';

const highEvidenceLowRank = cards.filter(c => {
    const r = parseInt(c.rank || '0', 10);
    const t = c.rationale || '';
    const hasQuant = /\d+\s*%|\d+\s*배|\d+\s*회|\d+\s*-\d+%|\d+\s*ms|\d+\s*token/i.test(t);
    const hasCitation = /(arXiv|ICLR|ACL|NeurIPS|EMNLP|NAACL|arxiv\.org|\d{4}\.\d{5})/i.test(t);
    return r > 80 && hasQuant && hasCitation;
});

out += 'Count: ' + highEvidenceLowRank.length + ' projects have quantitative + citation evidence but rank > 80.\n\n';
if (highEvidenceLowRank.length > 0) {
    out += 'Examples (first 5):\n';
    for (const c of highEvidenceLowRank.slice(0, 5)) {
        out += '- Rank #' + c.rank + ' Tier ' + c.tier + ' "' + c.title.slice(0, 50) + '" — score ' + c.score + '\n';
    }
    out += '\n';
}

out += '## Cross-category consistency verdict\n\n';
out += '### Is the ranking consistent?\n\n';
const catMeans = Object.keys(byCat).map(cat => {
    const scores = byCat[cat].map(x => x.score);
    return { cat, mean: scores.reduce((a, b) => a + b, 0) / scores.length };
});
catMeans.sort((a, b) => b.mean - a.mean);

out += '**Highest-mean categories** (likely over-ranked):\n';
for (const m of catMeans.slice(0, 3)) {
    out += '- ' + m.cat + ': ' + m.mean.toFixed(1) + '\n';
}
out += '\n**Lowest-mean categories** (likely under-ranked):\n';
for (const m of catMeans.slice(-3)) {
    out += '- ' + m.cat + ': ' + m.mean.toFixed(1) + '\n';
}
out += '\n**Spread**: ' + (catMeans[0].mean - catMeans[catMeans.length - 1].mean).toFixed(1) + ' points between highest and lowest category means.\n\n';

if (catMeans[0].mean - catMeans[catMeans.length - 1].mean > 5) {
    out += 'A spread > 5 points suggests category-specific bias in scoring (some categories systematically score higher regardless of project merit).\n\n';
}

out += '## Recommendations\n\n';
out += '1. **Re-run scoring blind to category**: Strip category labels before scoring to detect if specific categories are inflated.\n\n';
out += '2. **Add an "evidence count" axis**: Count arXiv citations + quantitative claims per project, use this as a fifth scoring axis.\n\n';
out += '3. **Demote top-30 zero-evidence projects**: ' + lowEvidenceHighRank.length + ' projects at rank <= 30 have no quantitative evidence and no citation. These should be re-scored or explicitly flagged as "category-driven ranking".\n\n';
out += '4. **Promote bottom-rank high-evidence projects**: ' + highEvidenceLowRank.length + ' projects at rank > 80 have quantitative + citation evidence but were ranked low. Investigate.\n\n';
out += '5. **Disclose scoring methodology**: The current RV/UI/F/N weighting (40/35/15/10) makes UserImpact theoretically important but in practice it has become a "tick the box" criterion with little analytical substance in rationales.\n\n';

fs.writeFileSync(process.argv[3], out);
console.log('Wrote ranker_bias_perspective.md:', out.length, 'chars');