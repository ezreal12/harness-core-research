const fs = require('fs');
const path = require('path');

console.log('=== Gate 5 — Final Verification ===\n');

const checks = [];

// 1. Ranking HTML exists and is valid
const htmlPath = '<REPO_ROOT>\\research\\llm-agent-efficiency-accuracy-mindmap-ranking.html';
if (fs.existsSync(htmlPath)) {
    const buf = fs.readFileSync(htmlPath);
    const text = buf.toString('utf8');
    checks.push({
        name: 'HTML file exists',
        pass: true,
        size: buf.length
    });

    // Encoding
    const hasBom = buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
    let mojibake = 0;
    for (let i = 0; i < buf.length - 5; i++) {
        if (buf[i] === 0x3F && buf[i+1] === 0xEC) mojibake++;
    }
    checks.push({ name: 'UTF-8 no BOM', pass: !hasBom });
    checks.push({ name: 'No mojibake', pass: mojibake === 0, count: mojibake });

    // Card count
    const cards = (text.match(/class="project-card/g) || []).length;
    checks.push({ name: 'Project cards', pass: cards === 114, count: cards });

    // Boilerplate check
    const phrases = [
        'MCP란?', 'Func Calling이란?', '본 프로젝트 README',
        '완전한 표준 부재',
        'DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공',
        'cross-harness 적용 가능성',
        'Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지'
    ];
    const bpTotal = phrases.reduce((sum, p) => sum + ((text.match(new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length), 0);
    checks.push({ name: 'Boilerplate 0', pass: bpTotal === 0, count: bpTotal });
} else {
    checks.push({ name: 'HTML file exists', pass: false });
}

// 2. Backup v1 archived
const backupPath = '<REPO_ROOT>\\research\\_html_snapshot_2026-09-03\\llm-agent-efficiency-accuracy-mindmap-ranking.html.backup-v1';
if (fs.existsSync(backupPath)) {
    const b = fs.readFileSync(backupPath);
    checks.push({ name: 'v1 backup archived', pass: true, size: b.length });
} else {
    checks.push({ name: 'v1 backup archived', pass: false });
}

// 3. Rubric v2.2 exists
const rubricPath = '<REPO_ROOT>\\research\\trend-research\\_rubric_v2.2.md';
if (fs.existsSync(rubricPath)) {
    const r = fs.readFileSync(rubricPath, 'utf8');
    checks.push({ name: 'Rubric v2.2 exists', pass: true, hasFormula: r.includes('0.45*RV') });
} else {
    checks.push({ name: 'Rubric v2.2 exists', pass: false });
}

// 4. Scores v2 file exists and is valid JSON with 114 projects
const scoresPath = '<REPO_ROOT>\\research\\trend-research\\_scores_v2.json';
if (fs.existsSync(scoresPath)) {
    const s = JSON.parse(fs.readFileSync(scoresPath, 'utf8'));
    checks.push({ name: 'Scores v2 valid (114 projects)', pass: Array.isArray(s) && s.length === 114, count: s.length });

    // Verify formula correctness
    let formulaErrors = 0;
    for (const p of s) {
        const expected = Math.round((0.45 * p.RV + 0.30 * p.UI + 0.15 * p.F + 0.10 * p.E) * 20 * 100) / 100;
        if (Math.abs(p.total - expected) > 0.01) formulaErrors++;
    }
    checks.push({ name: 'Formula correctness', pass: formulaErrors === 0, errors: formulaErrors });

    // Tier distribution
    const tierDist = {};
    for (const p of s) tierDist[p.tier] = (tierDist[p.tier] || 0) + 1;
    console.log('\nTier distribution:', JSON.stringify(tierDist));
} else {
    checks.push({ name: 'Scores v2 file', pass: false });
}

// 5. All 16 librarian JSON files
const librarianDir = '<REPO_ROOT>\\research\\trend-research';
let librarianCount = 0;
for (let i = 1; i <= 16; i++) {
    const catNum = String(i).padStart(2, '0');
    if (fs.existsSync(`${librarianDir}\\_librarian_cat${catNum}.json`)) librarianCount++;
}
checks.push({ name: 'Librarian files (16 cats)', pass: librarianCount === 16, count: librarianCount });

// 6. All 16 cat score files
let scoreCatCount = 0;
for (let i = 1; i <= 16; i++) {
    const catNum = String(i).padStart(2, '0');
    if (fs.existsSync(`${librarianDir}\\_scores_v2_cat${catNum}.json`)) scoreCatCount++;
}
checks.push({ name: 'Cat score files (16 cats)', pass: scoreCatCount === 16, count: scoreCatCount });

// 7. Gate reports
const gateReports = [
    '_gate0_baseline_report.md',
    '_gate1_critic_combined_round3.md',
    '_gate2_critic_evidence.md',
    '_gate2_critic_oss_audit.md',
    '_gate2_critic_rationale_boilerplate.md',
    '_gate2_critic_userimpact_measurability.md',
    '_gate3_critic_impl_bug.md',
    '_gate3_critic_tier_inflation.md',
    '_gate3_verify_report.txt',
    '_gate4_critic_combined.md'
];
const reviewDir = '<REPO_ROOT>\\research\\review';
let reportsFound = 0;
for (const r of gateReports) {
    if (fs.existsSync(`${reviewDir}\\${r}`)) reportsFound++;
}
checks.push({ name: 'Gate reports (10 files)', pass: reportsFound === gateReports.length, count: reportsFound });

// 8. Baseline snapshot
const snapshotDir = `${librarianDir}\\_baseline_snapshot_2026-09-03`;
const snapshotFiles = fs.existsSync(snapshotDir) ? fs.readdirSync(snapshotDir).length : 0;
checks.push({ name: 'Baseline snapshot', pass: snapshotFiles >= 33, count: snapshotFiles });

// Output
console.log('\n=== Verification results ===\n');
let passCount = 0;
for (const c of checks) {
    const status = c.pass ? '✓ PASS' : '✗ FAIL';
    console.log(`${status}  ${c.name}` + (c.count !== undefined ? ` (${c.count})` : '') + (c.size !== undefined ? ` (${c.size} bytes)` : ''));
    if (c.pass) passCount++;
}

console.log(`\n${passCount}/${checks.length} checks passed`);

const allPass = checks.every(c => c.pass);
console.log(`\n${allPass ? '=== GATE 5: PASS ===' : '=== GATE 5: FAIL ==='}`);