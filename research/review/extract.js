const fs = require('fs');
const path = process.argv[2];
const html = fs.readFileSync(path, 'utf8');
// Split into project cards
const cardRegex = /<div class="project-card tier-([SABCD])">/g;
const cards = [];
let m;
while ((m = cardRegex.exec(html)) !== null) {
    cards.push({ start: m.index, tier: m[1] });
}
// For each card, find next card boundary or EOF
const boundaries = cards.map(c => c.start).concat(html.length);
// Extract relevant fields using regex
function extractField(text, label) {
    // field-grid contains label, value pairs
    const re = new RegExp(<div class="field-label"></div>\\s*<div class="field-value">([\\s\\S]*?)</div>, 'm');
    const m2 = text.match(re);
    if (!m2) return null;
    return m2[1].replace(/<[^>]+>/g, '').trim();
}
const out = [];
for (let i = 0; i < cards.length; i++) {
    const start = cards[i].start;
    const end = i + 1 < cards.length ? cards[i+1].start : html.length;
    const chunk = html.slice(start, end);
    // Extract rank
    const rankMatch = chunk.match(/class="rank-badge">#(\d+)</);
    const titleMatch = chunk.match(/class="project-title">([^<]+)</);
    const categoryMatch = chunk.match(/Category:<\/strong>\s*([^<]+)</);
    const topicMatch = chunk.match(/Topic:<\/strong>\s*([^<]+)</);
    const summaryMatch = chunk.match(/한줄 요약:<\/strong>\s*([^<]+)</);
    const breakdownMatch = chunk.match(/ResearchValue: <strong>(\d)\/5<\/strong>/);
    const breakdownMatches = {
        rv: (chunk.match(/ResearchValue: <strong>(\d)\/5<\/strong>/) || [])[1],
        ui: (chunk.match(/UserImpact: <strong>(\d)\/5<\/strong>/) || [])[1],
        f: (chunk.match(/Feasibility: <strong>(\d)\/5<\/strong>/) || [])[1],
        n: (chunk.match(/Novelty: <strong>(\d)\/5<\/strong>/) || [])[1]
    };
    const scoreMatch = chunk.match(/class="score-total">(\d+)</);
    out.push({
        idx: i,
        tier: cards[i].tier,
        rank: rankMatch ? rankMatch[1] : null,
        title: titleMatch ? titleMatch[1] : null,
        category: categoryMatch ? categoryMatch[1].trim() : null,
        topic: topicMatch ? topicMatch[1].trim() : null,
        summary: summaryMatch ? summaryMatch[1] : null,
        breakdown: breakdownMatches,
        score: scoreMatch ? scoreMatch[1] : null,
        rationale: extractField(chunk, '근거 \\(Rationale\\)'),
        scenario: extractField(chunk, '적용 시나리오'),
        metric: extractField(chunk, '측정 방법 \\(Metric\\)'),
        difficulty: extractField(chunk, '예상 난이도 \\(Difficulty\\)'),
        dependencies: extractField(chunk, '의존성 \\(Dependencies\\)'),
        sources: (chunk.match(/title="([^"]+)"/g) || []).map(s => s.slice(7, -1)),
        offset: start
    });
}
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2));
console.log('Extracted', out.length, 'cards');
