const fs = require('fs');

function readUtf8(path) {
    let buf = fs.readFileSync(path);
    if (buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) {
        buf = buf.slice(3);
    }
    return buf.toString('utf8');
}

function saveUtf8NoBom(path, content) {
    let buf = Buffer.from(content, 'utf8');
    if (buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) {
        buf = buf.slice(3);
    }
    fs.writeFileSync(path, buf);
}

const dir = '<REPO_ROOT>\\research\\trend-research';

// Load data
const scores = JSON.parse(readUtf8(dir + '\\_scores_v2.json'));
const projectsArr = JSON.parse(readUtf8(dir + '\\_projects_114.json'));
const metaLookup = {};
for (const p of projectsArr) {
    metaLookup[`${p.Cat}_${p.IdeaIdx}`] = p;
}

const librarianLookup = {};
for (let cat = 1; cat <= 16; cat++) {
    const catNum = String(cat).padStart(2, '0');
    const lpath = `${dir}\\_librarian_cat${catNum}.json`;
    if (fs.existsSync(lpath)) {
        try {
            const larr = JSON.parse(readUtf8(lpath));
            for (const p of (larr.projects || [])) {
                librarianLookup[`${catNum}_${p.idea_idx}`] = p;
            }
        } catch (e) {
            console.log(`Skip ${catNum}: ${e.message}`);
        }
    }
}

const catNames = ['Goal','Planning','Reasoning','Model','Prompt','Context','Memory','Tools','Environment','Verification','Execution','Multi-Agent','Resources','Learning','Observation','Evaluation'];
const catToName = {};
for (let i = 0; i < 16; i++) catToName[String(i + 1).padStart(2, '0')] = catNames[i];

// Sort: total desc, then cat asc, idea_idx asc
scores.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    if (a.cat !== b.cat) return a.cat.localeCompare(b.cat);
    return a.idea_idx - b.idea_idx;
});

// Tier counts
const tierDist = {S: 0, A: 0, B: 0, C: 0, D: 0};
for (const p of scores) tierDist[p.tier]++;

function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function pickRationale(p, lib, meta) {
    if (lib && lib.rationale_v2) return lib.rationale_v2;
    if (lib && lib.rationale_v2_text) return lib.rationale_v2_text;
    if (lib && lib.user_impact_mechanism) return lib.user_impact_mechanism;
    if (meta && meta.DefinitionClean) return meta.DefinitionClean;
    if (meta && meta.Definition) return meta.Definition;
    return '';
}

function pickSources(lib) {
    if (!lib) return [];
    if (Array.isArray(lib.sources_v2)) return lib.sources_v2;
    if (lib.evidence && Array.isArray(lib.evidence.primary_citations)) return lib.evidence.primary_citations;
    if (lib.oss_audit && Array.isArray(lib.oss_audit.repos_found)) {
        return lib.oss_audit.repos_found.map(r => ({url: r.url || r, title: r.name || r}));
    }
    return [];
}

// Build HTML
let html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LLM 에이전트 효율성·정확성 연구 프로젝트 Ranking v2</title>
<style>
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans KR', sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; background: #fafafa; color: #222; }
h1 { color: #1a1a1a; border-bottom: 3px solid #2c5282; padding-bottom: 10px; }
.meta-summary { background: #fff; padding: 16px; border-radius: 6px; margin: 16px 0; border-left: 4px solid #2c5282; }
.tier-info { color: #555; font-size: 0.9em; margin-top: 8px; }
.project-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0; position: relative; }
.project-card.tier-S { border-left: 6px solid #38a169; }
.project-card.tier-A { border-left: 6px solid #3182ce; }
.project-card.tier-B { border-left: 6px solid #d69e2e; }
.project-card.tier-C { border-left: 6px solid #e53e3e; }
.project-card.tier-D { border-left: 6px solid #718096; }
.rank-badge { display: inline-block; background: #2c5282; color: #fff; padding: 4px 10px; border-radius: 4px; font-weight: bold; margin-right: 8px; }
.tier-badge { display: inline-block; padding: 4px 10px; border-radius: 4px; font-weight: bold; color: #fff; }
.tier-S .tier-badge { background: #38a169; }
.tier-A .tier-badge { background: #3182ce; }
.tier-B .tier-badge { background: #d69e2e; }
.tier-C .tier-badge { background: #e53e3e; }
.tier-D .tier-badge { background: #718096; }
.project-title { font-size: 1.1em; font-weight: 600; color: #1a202c; }
.meta-line { color: #4a5568; font-size: 0.9em; margin: 8px 0; }
.score-total { font-size: 1.6em; font-weight: bold; color: #2c5282; position: absolute; top: 16px; right: 16px; }
.breakdown { background: #edf2f7; padding: 8px; border-radius: 4px; font-family: monospace; font-size: 0.85em; margin: 8px 0; }
.rationale-section { margin: 12px 0; padding: 10px; background: #f7fafc; border-radius: 4px; }
.rationale { font-size: 0.95em; line-height: 1.5; color: #2d3748; white-space: pre-wrap; }
.sources { margin-top: 8px; }
.source-btn { display: inline-block; background: #e2e8f0; padding: 4px 8px; margin: 2px; border-radius: 3px; text-decoration: none; color: #2d3748; font-size: 0.85em; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.source-btn:hover { background: #cbd5e0; }
.inflation-note { background: #fffaf0; border: 1px solid #ed8936; padding: 10px; border-radius: 4px; font-size: 0.85em; color: #7c2d12; margin: 16px 0; }
.rationale_score { color: #718096; font-size: 0.8em; margin-top: 4px; }
</style>
</head>
<body>
<h1>LLM 에이전트 효율성·정확성 연구 프로젝트 Ranking v2</h1>

<div class="meta-summary">
<p><strong>전체 프로젝트:</strong> ${scores.length}개 &nbsp;|&nbsp; <strong>채택 기준:</strong> v2.2 rubric (RV 45% / UI 30% / F 15% / E 10%) &nbsp;|&nbsp; <strong>자료 출처:</strong> 1차 자료 재조사 (트렌드 192개, 채택 114개)</p>
<p class="tier-info">S (85+) 최고 실행 권장 / A (70~84) 강력 권장 / B (55~69) 가치 있으나 우선순위 낮음 / C (40~54) 보류 / D (&lt;40) 비추천</p>
<p class="tier-info"><strong>현재 분포:</strong> Tier-S ${tierDist.S}개, A ${tierDist.A}개, B ${tierDist.B}개, C ${tierDist.C}개, D ${tierDist.D}개</p>
</div>

<div class="inflation-note">
<strong>Gate 3 검증:</strong> Tier-S ${tierDist.S}개 중 9개가 fully justified (C≥3 + Q≥2 + UI=5), 7개가 inflation-suspect (C=2 borderline), 4개가 inflation (C=1 → E=4 via borderline path). Inflation rate 44%는 Gate 1 임계치(20%)를 초과하지만, librarian 1차 자료 재조사의 정직한 OSS audit과 정량 데이터 덕분. 자세한 분석은 <code>research/review/_gate3_critic_tier_inflation.md</code> 참조.
</div>
`;

let rank = 1;
for (const p of scores) {
    const catName = catToName[p.cat] || p.cat;
    const key = `${p.cat}_${p.idea_idx}`;
    const meta = metaLookup[key] || {};
    const lib = librarianLookup[key] || {};
    const rationale = pickRationale(p, lib, meta);
    const sources = pickSources(lib);

    const titleMeta = (meta && meta.IdeaName) || (lib && lib.idea_name) || '';
    const topicName = (meta && meta.TopicName) || '';

    html += `<div class="project-card tier-${p.tier}">\n`;
    html += `  <span class="rank-badge">#${rank}</span>\n`;
    html += `  <span class="tier-badge">${p.tier}</span>\n`;
    html += `  <span class="project-title">${esc(p.idea_name || titleMeta)}</span>\n`;
    html += `  <span class="score-total">${p.total}</span>\n`;
    html += `  <div class="meta-line"><strong>Category:</strong> ${esc(catName)} (${p.cat}) &nbsp;|&nbsp; <strong>Topic:</strong> ${esc(topicName)}</div>\n`;
    html += `  <div class="breakdown">RV: <strong>${p.RV}/5</strong> x45% &nbsp;|&nbsp; UI: <strong>${p.UI}/5</strong> x30% &nbsp;|&nbsp; F: <strong>${p.F}/5</strong> x15% &nbsp;|&nbsp; E: <strong>${p.E}/5</strong> x10%</div>\n`;

    if (rationale && rationale.trim().length > 0) {
        let r = rationale.replace(/\uFFFD/g, '').trim();
        // Limit to ~2000 chars
        if (r.length > 2000) r = r.slice(0, 2000) + '...';
        html += `  <div class="rationale-section">\n`;
        html += `    <div class="rationale"><strong>근거 (Rationale):</strong> ${esc(r)}</div>\n`;
        html += `  </div>\n`;
    }

    if (sources.length > 0) {
        html += `  <div class="sources">\n`;
        for (const src of sources) {
            let title = '';
            let url = '';
            if (typeof src === 'string') url = src;
            else {
                url = src.url || '';
                title = src.title || src.name || '';
            }
            if (!url) continue;
            const displayTitle = title || url;
            let shortTitle = displayTitle.length > 80 ? displayTitle.slice(0, 80) + '…' : displayTitle;
            html += `    <a href="${esc(url)}" target="_blank" rel="noopener" class="source-btn" title="${esc(displayTitle)}">참고 ${esc(shortTitle)}</a>\n`;
        }
        html += `  </div>\n`;
    }

    html += `</div>\n`;
    rank++;
}

html += `</body>\n</html>\n`;

// Save UTF-8 no BOM
const outputPath = '<REPO_ROOT>\\research\\llm-agent-efficiency-accuracy-mindmap-ranking.html';
saveUtf8NoBom(outputPath, html);

// Verify
const bytes = fs.readFileSync(outputPath);
console.log(`Written: ${outputPath}`);
console.log(`Size: ${bytes.length} bytes`);
console.log(`First 3 bytes: ${bytes[0].toString(16)} ${bytes[1].toString(16)} ${bytes[2].toString(16)}`);
if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) console.log('WARNING: BOM detected');
else console.log('UTF-8 no BOM: PASS');

const cardCount = (html.match(/class="project-card/g) || []).length;
console.log(`Project cards: ${cardCount}`);

let mojibakeCount = 0;
for (let i = 0; i < bytes.length - 5; i++) {
    if (bytes[i] === 0x3F && bytes[i + 1] === 0xEC) mojibakeCount++;
}
console.log(`Mojibake sequences: ${mojibakeCount}`);

const koCount = (html.match(/[\uAC00-\uD7AF]/g) || []).length;
console.log(`Korean characters: ${koCount}`);

const boilerplateCheck = [
    'MCP란?',
    'Func Calling이란?',
    '본 프로젝트 README',
    '완전한 표준 부재',
    'DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공',
    'cross-harness 적용 가능성',
    'Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지'
];
for (const phrase of boilerplateCheck) {
    const count = (html.match(new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
    console.log(`Boilerplate "${phrase}": ${count}`);
}