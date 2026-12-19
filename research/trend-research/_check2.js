const fs = require('fs');
const text = fs.readFileSync('<REPO_ROOT>/research/llm-agent-efficiency-accuracy-mindmap-ranking.html', 'utf8');
const matches = [...text.matchAll(/<article class="project-card/g)];
console.log('Total cards:', matches.length);

// Tier distribution
const tiers = {S: 0, A: 0, B: 0, C: 0, D: 0};
for (const m of matches) {
    const cardText = text.slice(m.index, m.index + 200);
    const tierMatch = cardText.match(/tier-([SABCD])/);
    if (tierMatch) tiers[tierMatch[1]]++;
}
console.log('Tier distribution:', tiers);

// Why-matters coverage
const whyCount = (text.match(/왜 중요한가/g) || []).length;
console.log('why-matters count:', whyCount);

// Parenthetical count
const parenCount = (text.match(/\([\uAC00-\uD7AF][^)]*\)/g) || []).length;
console.log('Korean parentheticals:', parenCount);

// Source buttons count
const srcCount = (text.match(/source-btn/g) || []).length;
console.log('Source buttons:', srcCount);

// Last card
const lastIdx = matches[matches.length - 1].index;
console.log('=== Last card ===');
console.log(text.slice(lastIdx, lastIdx + 1500));