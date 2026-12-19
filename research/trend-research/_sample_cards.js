const fs = require('fs');
const text = fs.readFileSync('<REPO_ROOT>/research/llm-agent-efficiency-accuracy-mindmap-ranking.html', 'utf8');
// Find a few cards
const cards = [...text.matchAll(/<article class="project-card tier-([SABCD])"\s+id="card-(\d+)">([\s\S]*?)<\/article>/g)];

console.log('Total:', cards.length);
// Sample S, A, B cards
const samples = {S: null, A: null, B: null};
for (const m of cards) {
    const tier = m[1], idx = m[2];
    if (samples[tier] === null) samples[tier] = {idx, content: m[3].slice(0, 800)};
}
for (const [tier, sample] of Object.entries(samples)) {
    if (sample) {
        console.log(`=== Tier ${tier} card #${sample.idx} ===`);
        console.log(sample.content);
        console.log();
    }
}