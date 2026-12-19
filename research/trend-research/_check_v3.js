const fs = require('fs');
const buf = fs.readFileSync('<REPO_ROOT>/research/llm-agent-efficiency-accuracy-mindmap-ranking.html');
const text = buf.toString('utf8');

console.log('=== First 600 chars ===');
console.log(text.slice(0, 600));
console.log();
console.log('=== First card ===');
const m = text.match(/<article class="project-card tier-S".*?<\/article>/s);
console.log(m ? m[0].slice(0, 1500) : 'NOT FOUND');
console.log();
console.log('=== Tier A card sample ===');
const m2 = text.match(/<article class="project-card tier-A".*?<\/article>/s);
console.log(m2 ? m2[0].slice(0, 1500) : 'NOT FOUND');
console.log();
console.log('=== Glossary first section ===');
const gm = text.match(/<section id="glossary".*?<\/section>/s);
console.log(gm ? gm[0].slice(0, 3000) : 'NOT FOUND');