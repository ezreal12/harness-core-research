const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const cardRegex = /<div class="project-card tier-([SABCD])">/g;
const cards = [];
let m;
while ((m = cardRegex.exec(html)) !== null) {
    cards.push({ start: m.index, tier: m[1] });
}
const boundaries = cards.map(c => c.start).concat([html.length]);

function extractField(text, label) {
    const idx = text.indexOf('<div class="field-label">' + label + '</div>');
    if (idx < 0) return null;
    const sub = text.slice(idx);
    const start = sub.indexOf('<div class="field-value">');
    if (start < 0) return null;
    const valStart = start + '<div class="field-value">'.length;
    const valEnd = sub.indexOf('</div>', valStart);
    if (valEnd < 0) return null;
    return sub.slice(valStart, valEnd).replace(/<[^>]+>/g, '').trim();
}

const out = [];
for (let i = 0; i < cards.length; i++) {
    const start = cards[i].start;
    const end = i + 1 < cards.length ? cards[i + 1].start : html.length;
    const chunk = html.slice(start, end);

    const tier = cards[i].tier;
    const rankMatch = chunk.match(/class="rank-badge">#(\d+)</);
    const titleMatch = chunk.match(/class="project-title">([^<]+)</);
    const categoryMatch = chunk.match(/Category:<\/strong>\s*([^<]+)</);
    const topicMatch = chunk.match(/Topic:<\/strong>\s*([^<]+)</);
    const summaryMatch = chunk.match(/한줄 요약:<\/strong>\s*([^<]+)</);
    const scoreMatch = chunk.match(/class="score-total">(\d+)</);

    const rv = (chunk.match(/ResearchValue: <strong>(\d)<\/strong>/) || [])[1];
    const ui = (chunk.match(/UserImpact: <strong>(\d)<\/strong>/) || [])[1];
    const f  = (chunk.match(/Feasibility: <strong>(\d)<\/strong>/) || [])[1];
    const n  = (chunk.match(/Novelty: <strong>(\d)<\/strong>/) || [])[1];

    out.push({
        idx: i,
        tier: tier,
        rank: rankMatch ? rankMatch[1] : null,
        title: titleMatch ? titleMatch[1] : null,
        category: categoryMatch ? categoryMatch[1].trim() : null,
        topic: topicMatch ? topicMatch[1].trim() : null,
        summary: summaryMatch ? summaryMatch[1] : null,
        breakdown: { rv: rv || null, ui: ui || null, f: f || null, n: n || null },
        score: scoreMatch ? scoreMatch[1] : null,
        rationale: extractField(chunk, '근거 (Rationale)'),
        scenario: extractField(chunk, '적용 시나리오'),
        metric: extractField(chunk, '측정 방법 (Metric)'),
        difficulty: extractField(chunk, '예상 난이도 (Difficulty)'),
        dependencies: extractField(chunk, '의존성 (Dependencies)'),
        sources: (chunk.match(/title="(https?:[^"]+)"/g) || []).map(s => s.slice(7, -1)),
        offset: start
    });
}

fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2));
console.log('Extracted', out.length, 'cards');

// Quality classification logic
function classify(r) {
    if (!r) return 'D';
    const t = r;
    const hasQuant = /\d+\s*%|\d+\s*배|\d+\s*회|\$\d+|\d+\s*point|\d+\s*-\d+%/i.test(t);
    const hasCitation = /(arXiv|ICLR|ACL|NeurIPS|EMNLP|NAACL|arxiv\.org|\d{4}\.\d{5})/.test(t);
    const hasOSSGap = /OSS.*부재|부재|없음|gap|missing/i.test(t);
    const hasUserImpact = /성공률|success rate|품질|quality|비용|cost|latency|지연|안전성|safety|정확도|accuracy|reduce|개선|저하/i.test(t);
    const hasBoilerplate = /DSPy\/MIPROv2.*LangGraph.*OpenAI Agents SDK|완전한 표준 부재|본 프로젝트 README|안전성.*비용.*품질.*동시.*보존|cross-harness 적용 가능성|partial 수준만 제공/i.test(t);

    let score = 0;
    if (hasQuant) score += 2;
    if (hasCitation) score += 2;
    if (hasOSSGap) score += 1;
    if (hasUserImpact) score += 2;
    if (hasBoilerplate) score -= 3;

    if (t.length < 50) return 'D';
    if (score >= 6) return 'A';
    if (score >= 3) return 'B';
    if (score >= 0) return 'C';
    return 'D';
}

let stats = { A: 0, B: 0, C: 0, D: 0 };
let byTier = {};
let boilerplate = {
    'DSPy/MIPROv2.*LangGraph.*OpenAI Agents SDK.*partial': 0,
    '완전한 표준 부재': 0,
    '본 프로젝트 README': 0,
    '안전성.*비용.*품질.*동시.*보존': 0,
    'cross-harness 적용 가능성': 0,
    'Pi/Hermes 두 baseline': 0
};

let examplesByGrade = { A: [], B: [], C: [], D: [] };

for (const c of out) {
    const g = classify(c.rationale);
    stats[g]++;
    if (!byTier[c.tier]) byTier[c.tier] = { A: 0, B: 0, C: 0, D: 0 };
    byTier[c.tier][g]++;
    if (examplesByGrade[g].length < 20) {
        examplesByGrade[g].push({
            rank: c.rank, title: c.title, tier: c.tier,
            rv: c.breakdown.rv, ui: c.breakdown.ui, f: c.breakdown.f, n: c.breakdown.n,
            score: c.score, rationale: (c.rationale || '').slice(0, 300)
        });
    }
    if (c.rationale) {
        for (const k of Object.keys(boilerplate)) {
            const re = new RegExp(k, 'i');
            if (re.test(c.rationale)) boilerplate[k]++;
        }
    }
}

fs.writeFileSync(process.argv[4], JSON.stringify({
    total: out.length,
    stats, byTier, boilerplate, examplesByGrade
}, null, 2));

console.log('Stats: A=' + stats.A + ' B=' + stats.B + ' C=' + stats.C + ' D=' + stats.D);
console.log('Boilerplate:');
for (const k of Object.keys(boilerplate)) console.log('  ' + k + ': ' + boilerplate[k]);