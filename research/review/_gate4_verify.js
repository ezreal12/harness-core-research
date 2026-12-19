const fs = require('fs');

const path = '<REPO_ROOT>\\research\\llm-agent-efficiency-accuracy-mindmap-ranking.html';
const buf = fs.readFileSync(path);
const text = buf.toString('utf8');

// === Gate 4 Encoding checks ===
const checks = {
    bom: !(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF),
    firstBytes: `${buf[0].toString(16)} ${buf[1].toString(16)} ${buf[2].toString(16)}`,
    size: buf.length,
};

// === Gate 4 Boilerplate check ===
const boilerplatePhrases = [
    'MCP란?',
    'Func Calling이란?',
    '본 프로젝트 README',
    '완전한 표준 부재',
    'DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공',
    'cross-harness 적용 가능성',
    'Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지'
];
const boilerplateCounts = {};
for (const phrase of boilerplatePhrases) {
    const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    boilerplateCounts[phrase] = (text.match(re) || []).length;
}

// === Gate 4 Evidence density check ===
// Parse project cards
const cards = text.match(/<div class="project-card tier-([SABCD])">[\s\S]*?(?=<div class="project-card|<\/body>)/g) || [];
console.log(`Total project cards: ${cards.length}`);

// For each card, check evidence density
const densityIssues = [];
for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const titleMatch = card.match(/<span class="project-title">([^<]+)</);
    const breakdownMatch = card.match(/RV:\s*<strong>(\d+)\/5<\/strong>[^]*UI:\s*<strong>(\d+)\/5<\/strong>[^]*F:\s*<strong>(\d+)\/5<\/strong>[^]*E:\s*<strong>(\d+)\/5<\/strong>/);
    const rationaleMatch = card.match(/<div class="rationale">([\s\S]*?)<\/div>/);
    const sourcesMatch = card.match(/<a href="([^"]+)"[^>]*class="source-btn"/g) || [];

    const title = titleMatch ? titleMatch[1].trim() : '(unnamed)';
    const breakdown = breakdownMatch ? { RV: +breakdownMatch[1], UI: +breakdownMatch[2], F: +breakdownMatch[3], E: +breakdownMatch[4] } : null;
    const rationale = rationaleMatch ? rationaleMatch[1].replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ').trim() : '';
    const sources = sourcesMatch.length;

    // Evidence density criteria:
    // 1. Has at least one arXiv/ACL citation (or similar)
    // 2. Has quantitative claim (number, %, x)
    // 3. Source buttons >= 1
    const hasCitation = /(?:arXiv|\d{4}\.\d{4,5}|arxiv\.org|aclanthology)/i.test(rationale);
    const hasQuant = /\d+\s*[%×x]|\d+\s*(?:pp|ms|sec|hours?)|\$\d+/.test(rationale);
    const ratio = rationale.length > 0 ? sources / Math.max(1, rationale.length / 500) : 0;

    if (!hasQuant && breakdown && breakdown.RV >= 4) {
        densityIssues.push({ rank: i + 1, title, issue: 'no quantitative claim despite RV>=4', rv: breakdown.RV });
    }
    if (sources === 0 && rationale.length < 100) {
        densityIssues.push({ rank: i + 1, title, issue: 'no sources + thin rationale', rationale_len: rationale.length });
    }
}

// === Output ===
console.log('=== Gate 4 Encoding ===');
console.log(JSON.stringify(checks, null, 2));
console.log('\n=== Gate 4 Boilerplate counts ===');
console.log(JSON.stringify(boilerplateCounts, null, 2));
console.log(`Total boilerplate occurrences: ${Object.values(boilerplateCounts).reduce((a, b) => a + b, 0)}`);
console.log(`\n=== Gate 4 Evidence Density ===`);
console.log(`Total cards: ${cards.length}`);
console.log(`Density issues: ${densityIssues.length}`);
if (densityIssues.length > 0 && densityIssues.length <= 10) {
    console.log(JSON.stringify(densityIssues, null, 2));
}

let mojibake = 0;
for (let i = 0; i < buf.length - 5; i++) {
    if (buf[i] === 0x3F && buf[i + 1] === 0xEC) mojibake++;
}
console.log(`\n=== Mojibake check ===`);
console.log(`Count: ${mojibake}`);

const koCount = (text.match(/[\uAC00-\uD7AF]/g) || []).length;
console.log(`Korean chars: ${koCount}`);

// === Verdict ===
const encodingPass = checks.bom && mojibake === 0;
const boilerplatePass = Object.values(boilerplateCounts).every(v => v === 0);
const densityPass = densityIssues.length < cards.length * 0.1;  // <10% have issues

console.log('\n=== Verdict ===');
console.log(`Encoding: ${encodingPass ? 'PASS' : 'FAIL'}`);
console.log(`Boilerplate: ${boilerplatePass ? 'PASS' : 'FAIL'}`);
console.log(`Evidence density: ${densityPass ? 'PASS' : 'FAIL'} (${densityIssues.length}/${cards.length} = ${(densityIssues.length/cards.length*100).toFixed(1)}%)`);
console.log(encodingPass && boilerplatePass && densityPass ? '\nGATE 4: PASS' : '\nGATE 4: FAIL');

// Save report
const report = `# Gate 4 Critic Report

## Summary

| Check | Status |
|---|---|
| Encoding (no BOM, no mojibake) | ${encodingPass ? 'PASS' : 'FAIL'} |
| Boilerplate (7 phrases 0) | ${boilerplatePass ? 'PASS' : 'FAIL'} |
| Evidence density | ${densityPass ? 'PASS' : 'FAIL'} |

## Encoding

- File size: ${checks.size} bytes
- BOM: ${checks.bom ? 'no (PASS)' : 'YES (FAIL)'}
- First bytes: ${checks.firstBytes}
- Mojibake count: ${mojibake}
- Korean chars: ${koCount}

## Boilerplate

| Phrase | Count |
|---|---|
${Object.entries(boilerplateCounts).map(([p, c]) => `| "${p}" | ${c} |`).join('\n')}
| **Total** | **${Object.values(boilerplateCounts).reduce((a, b) => a + b, 0)}** |

## Evidence Density

- Total project cards: ${cards.length}
- Density issues: ${densityIssues.length}
- Issue rate: ${(densityIssues.length/cards.length*100).toFixed(2)}%

${densityIssues.length > 0 ? `### First 10 issues:\n\n${densityIssues.slice(0, 10).map(i => `- Rank #${i.rank} "${i.title}": ${i.issue}`).join('\n')}` : ''}

## Verdict

**${(encodingPass && boilerplatePass && densityPass) ? 'GATE 4: PASS' : 'GATE 4: FAIL'}**
`;

fs.writeFileSync('<REPO_ROOT>\\research\\review\\_gate4_critic_combined.md', report, 'utf8');
console.log('\nReport saved to _gate4_critic_combined.md');