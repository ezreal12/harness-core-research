const fs = require('fs');
const libs = [];
for (let i = 1; i <= 16; i++) {
    const n = String(i).padStart(2, '0');
    const x = JSON.parse(fs.readFileSync(`<REPO_ROOT>\\research\\trend-research\\_librarian_cat${n}.json`, 'utf8'));
    for (const p of x.projects || []) libs.push({ idx: p.idea_idx, n: ((p.evidence && p.evidence.primary_citations) || []).length });
}
const counts = libs.map(l => l.n);
const total = counts.reduce((a, b) => a + b, 0);
console.log(`projects=${libs.length}, min=${Math.min(...counts)}, max=${Math.max(...counts)}, sum=${total}, avg=${(total / libs.length).toFixed(2)}`);
const buckets = { 0: 0, 1: 0, 2: 0, 3: 0, '4+': 0 };
for (const c of counts) {
    if (c === 0) buckets[0]++;
    else if (c === 1) buckets[1]++;
    else if (c === 2) buckets[2]++;
    else if (c === 3) buckets[3]++;
    else buckets['4+']++;
}
console.log('buckets:', JSON.stringify(buckets));