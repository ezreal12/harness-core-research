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
    argumentSections: (text.match(/class="argument-details"/g) || []).length,
    argSteps: (text.match(/class="arg-step-num">/g) || []).length,
    evidenceDefBlocks: (text.match(/class="evidence-def"/g) || []).length,
    whatSections: (text.match(/class="what-section"/g) || []).length,
    synthesisBlocks: (text.match(/class="synthesis-block"/g) || []).length,
    processBlocks: (text.match(/class="process-block"/g) || []).length,
    conclusionBlocks: (text.match(/class="conclusion-block"/g) || []).length,
    w5h1hSections: (text.match(/class="w5h1h-details"/g) || []).length,
    fiveWhLabels: (text.match(/w-label">/g) || []).length,
    whyMattersBlocks: (text.match(/왜 중요한가\?/g) || []).length,
    scoreSections: (text.match(/class="score-details"/g) || []).length,
    sourceBtns: (text.match(/class="source-btn"/g) || []).length,
    glossaryRemoved: !text.includes('id="glossary"'),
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

console.log('=== Gate 8 Verification (근거 논증 5단계) ===');
console.log(JSON.stringify(checks, null, 2));

const pass = checks.bom && checks.mojibake === 0 && checks.boilerplate === 0 && checks.cards === 114 &&
             checks.korean >= 50000 && checks.glossaryRemoved &&
             checks.argumentSections === 114 && checks.argSteps === 114 * 5 &&
             checks.evidenceDefBlocks === 114 && checks.synthesisBlocks === 114 &&
             checks.processBlocks === 114 && checks.conclusionBlocks === 114 &&
             checks.w5h1hSections === 114 && checks.whyMattersBlocks === 114 && checks.scoreSections === 114 &&
             checks.fiveWhLabels === 114 * 6 && checks.sourceBtns >= 30;

console.log('\n=== Verdict ===');
console.log(`Encoding: ${checks.bom && checks.mojibake === 0 ? 'PASS' : 'FAIL'}`);
console.log(`Boilerplate: ${checks.boilerplate === 0 ? 'PASS' : 'FAIL'} (${checks.boilerplate})`);
console.log(`Cards: ${checks.cards === 114 ? 'PASS' : 'FAIL'} (${checks.cards})`);
console.log(`Korean (>= 50K): ${checks.korean >= 50000 ? 'PASS' : 'FAIL'} (${checks.korean})`);
console.log(`Glossary removed: ${checks.glossaryRemoved ? 'PASS' : 'FAIL'}`);
console.log(`Argument sections (114): ${checks.argumentSections === 114 ? 'PASS' : 'FAIL'} (${checks.argumentSections})`);
console.log(`Arg steps (5×114=570): ${checks.argSteps === 114 * 5 ? 'PASS' : 'FAIL'} (${checks.argSteps})`);
console.log(`Evidence def blocks (114): ${checks.evidenceDefBlocks === 114 ? 'PASS' : 'FAIL'} (${checks.evidenceDefBlocks})`);
console.log(`Synthesis blocks (114): ${checks.synthesisBlocks === 114 ? 'PASS' : 'FAIL'} (${checks.synthesisBlocks})`);
console.log(`Process blocks (114): ${checks.processBlocks === 114 ? 'PASS' : 'FAIL'} (${checks.processBlocks})`);
console.log(`Conclusion blocks (114): ${checks.conclusionBlocks === 114 ? 'PASS' : 'FAIL'} (${checks.conclusionBlocks})`);
console.log(`5W1H sections (114): ${checks.w5h1hSections === 114 ? 'PASS' : 'FAIL'} (${checks.w5h1hSections})`);
console.log(`5W1H labels (6×114=684): ${checks.fiveWhLabels === 114 * 6 ? 'PASS' : 'FAIL'} (${checks.fiveWhLabels})`);
console.log(`Why-matters (114): ${checks.whyMattersBlocks === 114 ? 'PASS' : 'FAIL'} (${checks.whyMattersBlocks})`);
console.log(`Score sections (114): ${checks.scoreSections === 114 ? 'PASS' : 'FAIL'} (${checks.scoreSections})`);
console.log(`Source buttons (>= 60): ${checks.sourceBtns >= 60 ? 'PASS' : 'FAIL'} (${checks.sourceBtns})`);
console.log(`\nKorean/English ratio: 1:${(checks.english / checks.korean).toFixed(2)}`);
console.log(`\nGATE 8: ${pass ? 'PASS' : 'FAIL'}`);