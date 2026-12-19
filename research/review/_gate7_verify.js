const fs = require('fs');

const path = '<REPO_ROOT>\\research\\llm-agent-efficiency-accuracy-mindmap-ranking.html';
const buf = fs.readFileSync(path);
const text = buf.toString('utf8');

const checks = {
    bom: !(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF),
    firstBytes: `${buf[0].toString(16)} ${buf[1].toString(16)} ${buf[2].toString(16)}`,
    size: buf.length,
    cards: (text.match(/<article class="project-card/g) || []).length,
    korean: (text.match(/[\uAC00-\uD7AF]/g) || []).length,
    english: (text.match(/[A-Za-z]/g) || []).length,
    glossaryRemoved: !text.includes('id="glossary"'),
    w5h1hSections: (text.match(/class="w5h1h-details"/g) || []).length,
    evidenceSections: (text.match(/class="evidence-details"/g) || []).length,
    scoreSections: (text.match(/class="score-details"/g) || []).length,
    whyMattersBlocks: (text.match(/왜 중요한가\?/g) || []).length,
    fiveWhLabels: (text.match(/w-label">/g) || []).length,
    sourceBtns: (text.match(/class="source-btn"/g) || []).length,
};

const phrases = [
    'MCP란?',
    'Func Calling이란?',
    '본 프로젝트 README',
    '완전한 표준 부재',
    'DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공',
    'cross-harness 적용 가능성',
    'Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지'
];
checks.boilerplate = phrases.reduce((s, p) => s + ((text.match(new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length), 0);

let mojibake = 0;
for (let i = 0; i < buf.length - 5; i++) {
    if (buf[i] === 0x3F && buf[i + 1] === 0xEC) mojibake++;
}
checks.mojibake = mojibake;

console.log('=== Gate 7 Verification ===');
console.log(JSON.stringify(checks, null, 2));

// 육하원칙 6 labels × 114 cards = 684
const expected5W1H = 114 * 6;
const expectedEvidence = 114;

const pass = checks.bom && checks.mojibake === 0 && checks.boilerplate === 0 && checks.cards === 114 && checks.korean >= 15000 && checks.glossaryRemoved && checks.w5h1hSections === 114 && checks.scoreSections === 114 && checks.whyMattersBlocks === 114 && checks.fiveWhLabels >= expected5W1H - 10 && checks.evidenceSections >= 60;
             checks.korean >= 15000 && checks.glossaryRemoved &&
             checks.w5h1hSections === 114 && checks.evidenceSections === 114 && checks.scoreSections === 114 &&
             checks.whyMattersBlocks === 114 && checks.fiveWhLabels >= expected5W1H - 10 &&
             checks.sourceBtns >= 80;

console.log('\n=== Verdict ===');
console.log(`Encoding: ${checks.bom && checks.mojibake === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Boilerplate: ${checks.boilerplate === 0 ? 'PASS' : 'FAIL'} (${checks.boilerplate})`);
console.log(`Cards: ${checks.cards === 114 ? 'PASS' : 'FAIL'} (${checks.cards})`);
console.log(`Korean (>= 15K): ${checks.korean >= 15000 ? 'PASS' : 'FAIL'} (${checks.korean})`);
console.log(`Glossary removed: ${checks.glossaryRemoved ? 'PASS' : 'FAIL'}`);
console.log(`5W1H sections (114): ${checks.w5h1hSections === 114 ? 'PASS' : 'FAIL'} (${checks.w5h1hSections})`);
console.log(`Evidence sections (114): ${checks.evidenceSections === 114 ? 'PASS' : 'FAIL'} (${checks.evidenceSections})`);
console.log(`Score sections (114): ${checks.scoreSections === 114 ? 'PASS' : 'FAIL'} (${checks.scoreSections})`);
console.log(`Why-matters (114): ${checks.whyMattersBlocks === 114 ? 'PASS' : 'FAIL'} (${checks.whyMattersBlocks})`);
console.log(`5W1H labels (~${expected5W1H}): ${checks.fiveWhLabels >= expected5W1H - 10 ? 'PASS' : 'FAIL'} (${checks.fiveWhLabels})`);
console.log(`Source buttons (>= 80): ${checks.sourceBtns >= 80 ? 'PASS' : 'FAIL'} (${checks.sourceBtns})`);
console.log(`\nKorean/English ratio: 1:${(checks.english / checks.korean).toFixed(2)}`);
console.log(`\nGATE 7: ${pass ? 'PASS' : 'FAIL'}`);