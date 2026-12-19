const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const cardRegex = /<div class="project-card tier-([SABCD])">/g;
const cards = [];
let m;
while ((m = cardRegex.exec(html)) !== null) { cards.push({ start: m.index, tier: m[1] }); }
console.log('Cards found:', cards.length);

const first = html.slice(cards[0].start, cards[1] ? cards[1].start : html.length);
console.log('First card size:', first.length);

const labels = first.match(/<div class="field-label">[^<]+<\/div>/g);
console.log('Labels found in first card:');
(labels || []).forEach(l => console.log('  ' + l));

console.log('---');
console.log('First 1500 chars of first card:');
console.log(first.slice(0, 1500));