const fs = require('fs');
const path = '<REPO_ROOT>\\research\\trend-research\\_scores_v2.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

let changes = 0;
let tierChanges = 0;

function expectedTier(t) {
    if (t >= 85) return 'S';
    if (t >= 70) return 'A';
    if (t >= 55) return 'B';
    if (t >= 40) return 'C';
    return 'D';
}

for (const p of data) {
    const { RV, UI, F, E } = p;
    const computed = Math.round((0.45 * RV + 0.30 * UI + 0.15 * F + 0.10 * E) * 20 * 100) / 100;
    const computedTier = expectedTier(computed);

    if (Math.abs(p.total - computed) > 0.01) {
        const oldTier = p.tier;
        p.total = computed;
        p.tier = computedTier;
        changes++;
        if (oldTier !== computedTier) tierChanges++;
        ["        console.log(`Fixed ${p.cat}#${p.idea_idx} ${p.idea_name}: ${oldTotal}->${computed} (tier ${oldTier}->${computedTier})`);"]
    }
}

const json = JSON.stringify(data, null, 2);
const buf = Buffer.from(json, 'utf8');
// Remove BOM if any, then write
fs.writeFileSync(path, buf);
console.log(`\nWrote ${buf.length} bytes (UTF-8 no BOM)`);
console.log(`Total changes: ${changes}, tier changes: ${tierChanges}`);

// New tier distribution
const tierDist = {};
for (const p of data) tierDist[p.tier] = (tierDist[p.tier] || 0) + 1;
console.log('\n=== New tier distribution ===');
for (const t of ['S','A','B','C','D']) console.log(`  ${t}: ${tierDist[t] || 0}`);