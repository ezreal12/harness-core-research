const fs = require('fs');
const path = '<REPO_ROOT>\\research\\trend-research\\_scores_v2.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

console.log('Total projects:', data.length);

let formulaErrors = [];
let tierMismatches = [];
let rvuiRangeErrors = [];
let erangeErrors = [];

function expectedTier(t) {
    if (t >= 85) return 'S';
    if (t >= 70) return 'A';
    if (t >= 55) return 'B';
    if (t >= 40) return 'C';
    return 'D';
}

for (const p of data) {
    const { RV, UI, F, E, total, tier, cat, idea_idx, idea_name } = p;
    // Range checks
    if (RV < 1 || RV > 5) rvuiRangeErrors.push({cat, idea_idx, RV, field: 'RV'});
    if (UI < 1 || UI > 5) rvuiRangeErrors.push({cat, idea_idx, UI, field: 'UI'});
    if (F < 1 || F > 5) rvuiRangeErrors.push({cat, idea_idx, F, field: 'F'});
    if (E < 0 || E > 5) erangeErrors.push({cat, idea_idx, E, field: 'E'});

    // Formula check
    const expected = (0.45 * RV + 0.30 * UI + 0.15 * F + 0.10 * E) * 20;
    const expectedRounded = Math.round(expected * 100) / 100;
    if (Math.abs(total - expectedRounded) > 0.01) {
        formulaErrors.push({cat, idea_idx, idea_name, RV, UI, F, E, total, expected: expectedRounded, diff: total - expectedRounded});
    }

    // Tier check
    const expectedT = expectedTier(total);
    if (tier !== expectedT) {
        tierMismatches.push({cat, idea_idx, idea_name, total, listed: tier, expected: expectedT});
    }
}

// Tier distribution
const tierDist = {};
for (const p of data) {
    tierDist[p.tier] = (tierDist[p.tier] || 0) + 1;
}
console.log('\n=== Tier distribution ===');
for (const t of ['S','A','B','C','D']) {
    console.log(`  ${t}: ${tierDist[t] || 0}`);
}

// Category breakdown
const catDist = {};
for (const p of data) {
    if (!catDist[p.cat]) catDist[p.cat] = {S:0,A:0,B:0,C:0,D:0,total:0};
    catDist[p.cat][p.tier] = (catDist[p.cat][p.tier] || 0) + 1;
    catDist[p.cat].total++;
}
console.log('\n=== Per-category ===');
for (const cat of Object.keys(catDist).sort()) {
    console.log(`  Cat ${cat}: total=${catDist[cat].total}  S=${catDist[cat].S}  A=${catDist[cat].A}  B=${catDist[cat].B}  C=${catDist[cat].C}  D=${catDist[cat].D}`);
}

console.log('\n=== Issues ===');
console.log('Formula errors:', formulaErrors.length);
console.log('Tier mismatches:', tierMismatches.length);
console.log('RV/UI/F range errors:', rvuiRangeErrors.length);
console.log('E range errors:', erangeErrors.length);

if (formulaErrors.length > 0) {
    console.log('\nFormula errors (first 5):');
    for (const e of formulaErrors.slice(0, 5)) {
        console.log(`  ${e.cat}#${e.idea_idx} ${e.idea_name}: total=${e.total} expected=${e.expected} diff=${e.diff.toFixed(2)}`);
    }
}
if (tierMismatches.length > 0) {
    console.log('\nTier mismatches (first 5):');
    for (const e of tierMismatches.slice(0, 5)) {
        console.log(`  ${e.cat}#${e.idea_idx} ${e.idea_name}: total=${e.total} listed=${e.listed} expected=${e.expected}`);
    }
}
if (rvuiRangeErrors.length > 0 || erangeErrors.length > 0) {
    console.log('\nRange errors:');
    for (const e of rvuiRangeErrors.slice(0, 5)) console.log('  ' + JSON.stringify(e));
    for (const e of erangeErrors.slice(0, 5)) console.log('  ' + JSON.stringify(e));
}

// Score range stats
const scores = data.map(p => p.total);
scores.sort((a, b) => a - b);
console.log('\n=== Score stats ===');
console.log('Min:', scores[0]);
console.log('Max:', scores[scores.length - 1]);
console.log('Mean:', (scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(2));
console.log('Median:', scores[Math.floor(scores.length / 2)]);

// Verdict
const pass = formulaErrors.length === 0 && tierMismatches.length === 0 && rvuiRangeErrors.length === 0 && erangeErrors.length === 0;
console.log('\n=== VERDICT ===');
console.log(pass ? 'PASS' : 'FAIL');