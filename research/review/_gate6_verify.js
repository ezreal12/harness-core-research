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
    glossarySections: (text.match(/<details class="glossary-section/g) || []).length,
    whyMattersBlocks: (text.match(/왜 중요한가\?/g) || []).length,
    scoreDetails: (text.match(/<details class="score-details/g) || []).length,
    sourceBtns: (text.match(/class="source-btn"/g) || []).length,
    inlineExplanations: (text.match(/\([\uAC00-\uD7AF\s\w·]+\)/g) || []).length,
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

console.log('=== Gate 6 Verification ===');
console.log(JSON.stringify(checks, null, 2));

const pass = checks.bom && checks.mojibake === 0 && checks.boilerplate === 0 && checks.cards === 114 && checks.korean >= 4000 && checks.glossarySections >= 3 && checks.whyMattersBlocks === 114 && checks.sourceBtns >= 80 && checks.inlineExplanations >= 80;
console.log('\n=== Verdict ===');
console.log(`Encoding: ${checks.bom && checks.mojibake === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Boilerplate: ${checks.boilerplate === 0 ? 'PASS' : 'FAIL'} (${checks.boilerplate})`);
console.log(`Cards: ${checks.cards === 114 ? 'PASS' : 'FAIL'} (${checks.cards})`);
console.log(`Korean: ${checks.korean >= 4000 ? 'PASS' : 'FAIL'} (${checks.korean})`);
console.log(`Glossary sections: ${checks.glossarySections >= 3 ? 'PASS' : 'FAIL'} (${checks.glossarySections})`);
console.log(`Why-matters blocks: ${checks.whyMattersBlocks === 114 ? 'PASS' : 'FAIL'} (${checks.whyMattersBlocks})`);
console.log(`Source buttons: ${checks.sourceBtns >= 100 ? 'PASS' : 'FAIL'} (${checks.sourceBtns})`);
console.log(`Inline explanations: ${checks.inlineExplanations}`);
console.log(`\nGATE 6: ${pass ? 'PASS' : 'FAIL'}`);