// _build_concepts_v7.js
// 노베이스 개발자용  /  114개 프로젝트의 핵심 개념/작동원리 HTML 빌더 (v7)
// 입력: _scores_v2.json + _concepts_descriptions/cat01..cat16.json
// 출력: llm-agent-efficiency-accuracy-mindmap-concepts.html
const fs = require('fs');

const SCORES_PATH = '<REPO_ROOT>\\research\\trend-research\\_scores_v2.json';
const DESC_DIR = '<REPO_ROOT>\\research\\trend-research\\_concepts_descriptions';
const OUT_PATH = '<REPO_ROOT>\\research\\llm-agent-efficiency-accuracy-mindmap-concepts.html';

// === UTF-8 명시 읽기 (cp949/EUC-KR 자동 감지 회피) ===
const scores = JSON.parse(fs.readFileSync(SCORES_PATH, 'utf8'));

const descByKey = {};   // "01_4_16" -> description entry
const catMeta = {};     // "01" -> { category_title_ko, category_title_en }
for (let i = 1; i <= 16; i++) {
    const catNum = String(i).padStart(2, '0');
    const path = `${DESC_DIR}\\cat${catNum}.json`;
    if (!fs.existsSync(path)) continue;
    const cat = JSON.parse(fs.readFileSync(path, 'utf8'));
    catMeta[catNum] = {
        title_ko: cat.category_title_ko || `카테고리 ${catNum}`,
        title_en: cat.category_title_en || '',
        category: cat.category || catNum
    };
    for (const p of (cat.projects || [])) {
        const k = `${p.cat}_${p.topic_n}_${p.idea_idx}`;
        descByKey[k] = p;
    }
}

// === HTML 이스케이프 (한글 보존, & < > " 만 처리) ===
function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// === tier 라벨 ===
function tierLabel(t) {
    return ({
        S: 'Tier S  /  최우선',
        A: 'Tier A  /  유망',
        B: 'Tier B  /  후보',
        C: 'Tier C  /  검토',
        D: 'Tier D  /  관찰'
    })[t] || `Tier ${t}`;
}

// === scores 기준 정렬 (전체) 후 카테고리별 그룹화 ===
const sortedAll = scores.slice().sort((a, b) => b.total - a.total);

// score -> description 매칭 (있는 것만)
const mergedAll = sortedAll.map(p => {
    const key = `${p.cat}_${p.topic_n}_${p.idea_idx}`;
    return { score: p, desc: descByKey[key] || null, key };
});

// 16 카테고리 순서대로 그룹화
const byCat = {};
for (let i = 1; i <= 16; i++) {
    const catNum = String(i).padStart(2, '0');
    byCat[catNum] = mergedAll
        .filter(m => m.score.cat === catNum)
        .sort((a, b) => b.score.total - a.score.total);
}

// === 카테고리 헤더 (TOC + 섹션) ===
const catOrder = [];
for (let i = 1; i <= 16; i++) catOrder.push(String(i).padStart(2, '0'));

const totalCards = mergedAll.filter(m => m.desc).length;
const missingCount = mergedAll.length - totalCards;

// === 필터 UI 데이터 ===
const tierCounts = { S: 0, A: 0, B: 0, C: 0, D: 0 };
for (const m of mergedAll) {
    if (m.desc && tierCounts[m.score.tier] !== undefined) tierCounts[m.score.tier]++;
}

// === 헬퍼: 정의 리스트 (용어 + 설명) 렌더링 ===
function buildDefList(items, termClass, defClass) {
    if (!items || items.length === 0) return '';
    return items.map(it => `
                <dt class="${termClass}">${esc(it.term || '')}</dt>
                <dd class="${defClass}">${esc(it.ko_explanation || '')}</dd>`).join('');
}

// === 카드 HTML 빌더 ===
function buildCard(rank, m, catKo, catEn) {
    const p = m.score;
    const d = m.desc;
    const tierClass = `tier-${p.tier}`;
    const tierLbl = tierLabel(p.tier);

    if (!d) {
        // desc 누락시 최소 카드 (안전망)
        return `
    <article class="project-card ${tierClass}" data-cat="${p.cat}" data-tier="${p.tier}" data-name="${esc(p.idea_name || '')}" id="card-${p.cat}-${p.topic_n}-${p.idea_idx}">
        <div class="card-header">
            <span class="rank">#${rank}</span>
            <span class="tier-badge ${tierClass}">${esc(tierLbl)}</span>
            <span class="total-score">${p.total.toFixed(1)}</span>
        </div>
        <h3 class="project-title">${esc(p.idea_name || '(unnamed)')}</h3>
        <div class="meta">
            <span class="meta-tag meta-cat">${esc(catKo)}</span>
            <span class="meta-tag meta-topic">주제 ${p.topic_n}</span>
        </div>
        <p style="color:var(--text-muted);font-size:0.9rem;">⚠️ 이 프로젝트의 개념 설명은 아직 준비되지 않았습니다. (cat=${p.cat}, topic=${p.topic_n}, idea=${p.idea_idx})</p>
    </article>`;
    }

    const kwHtml = (d.tech_keywords || [])
        .map(k => `<span class="keyword-tag">${esc(k)}</span>`)
        .join('');

    // 핵심 개념 (Key Concepts)
    const conceptDl = buildDefList(d.key_concepts || [], 'concept-term', 'concept-def');

    // 등장 용어 (Terminology)
    const termDl = buildDefList(d.terminology || [], 'term-word', 'term-def');

    return `
    <article class="project-card ${tierClass}" data-cat="${p.cat}" data-tier="${p.tier}" data-name="${esc(d.name || p.idea_name || '')}" id="card-${p.cat}-${p.topic_n}-${p.idea_idx}">
        <div class="card-header">
            <span class="rank">#${rank}</span>
            <span class="tier-badge ${tierClass}">${esc(tierLbl)}</span>
            <span class="total-score">${p.total.toFixed(1)}</span>
        </div>
        <h3 class="project-title">${esc(d.name || p.idea_name || '(unnamed)')}</h3>
        <div class="meta">
            <span class="meta-tag meta-cat">${esc(catKo)}${catEn ? ' · ' + esc(catEn) : ''}</span>
            <span class="meta-tag meta-topic">주제 ${p.topic_n}</span>
            <span class="meta-tag meta-rv" title="연구 가치">RV ${p.RV}/5</span>
            <span class="meta-tag meta-ui" title="사용자 임팩트">UI ${p.UI}/5</span>
            <span class="meta-tag meta-f" title="실현 가능성">F ${p.F}/5</span>
            <span class="meta-tag meta-e" title="증거 강도">E ${p.E}/5</span>
        </div>

        ${d.one_liner ? `<div class="one-liner">💡 ${esc(d.one_liner)}</div>` : ''}

        ${conceptDl ? `<div class="concept-block">
            <div class="block-label">핵심 개념 (Key Concepts)</div>
            <dl class="concept-list">${conceptDl}
            </dl>
        </div>` : ''}

        ${d.how_it_works ? `<div class="how-it-works-block">
            <div class="block-label">⚙️ 작동 원리 (How It Works)</div>
            <div class="block-body">${esc(d.how_it_works)}</div>
        </div>` : ''}

        ${d.principle ? `<div class="principle-block">
            <div class="block-label">📐 원리 / 배경 (Principle)</div>
            <div class="block-body">${esc(d.principle)}</div>
        </div>` : ''}

        ${termDl ? `<div class="terminology-block">
            <div class="block-label">📚 등장 용어 (Terminology)</div>
            <dl class="terminology-list">${termDl}
            </dl>
        </div>` : ''}

        ${kwHtml ? `<div class="tech-keywords-block">
            <div class="block-label">🔖 관련 기술 키워드</div>
            <div class="keyword-cloud">${kwHtml}</div>
        </div>` : ''}

        ${d.related_projects ? `<div class="related-projects-block">
            <div class="block-label">🔗 관련 프로젝트 (Related Projects)</div>
            <div class="block-body">${esc(d.related_projects)}</div>
        </div>` : ''}

        ${p.score_reason ? `<details class="score-details">
            <summary>📐 왜 이 점수인가? (심화 독자용  /  RV ${p.RV} · UI ${p.UI} · F ${p.F} · E ${p.E})</summary>
            <div class="score-reason-body">${esc(p.score_reason)}</div>
        </details>` : ''}
    </article>`;
}

// === 카테고리 섹션 빌더 ===
const sectionsHtml = catOrder.map((catNum, idx) => {
    const list = byCat[catNum] || [];
    const meta = catMeta[catNum] || { title_ko: `카테고리 ${catNum}`, title_en: '' };
    const realCards = list.filter(m => m.desc);
    if (realCards.length === 0) return '';

    // 카테고리 내 순위는 1부터
    const cards = list.map((m, i) => buildCard(i + 1, m, meta.title_ko, meta.title_en)).join('\n');

    return `
    <section class="cat-section" id="cat-${catNum}" data-cat="${catNum}">
        <header class="cat-header">
            <span class="cat-num">${catNum}</span>
            <h2 class="cat-title">${esc(meta.title_ko)}${meta.title_en ? ' <span class="cat-en"> /  ' + esc(meta.title_en) + '</span>' : ''}</h2>
            <span class="cat-count">${realCards.length}개 프로젝트</span>
        </header>
        ${cards}
    </section>`;
}).join('\n');

// === TOC ===
const tocHtml = catOrder.map(catNum => {
    const meta = catMeta[catNum];
    const cnt = (byCat[catNum] || []).filter(m => m.desc).length;
    if (cnt === 0) return '';
    return `<a href="#cat-${catNum}" class="toc-link" data-toc-cat="${catNum}">
        <span class="toc-num">${catNum}</span>
        <span class="toc-name">${esc(meta.title_ko)}</span>
        <span class="toc-count">${cnt}</span>
    </a>`;
}).join('\n');

// === CSS (v6 호환 + 개념 문서 신규 클래스) ===
const css = `
:root {
    --tier-s-bg: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    --tier-a-bg: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
    --tier-b-bg: linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%);
    --tier-c-bg: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    --tier-d-bg: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
    --bg-page: #f7f8fc;
    --bg-card: #ffffff;
    --text-primary: #1a202c;
    --text-secondary: #4a5568;
    --text-muted: #718096;
    --border: #e2e8f0;
    --accent: #5b6cff;
    --accent-light: #eef2ff;
    --concept-bg: linear-gradient(135deg, #ecfeff 0%, #cffafe 100%);
    --concept-border: #06b6d4;
    --concept-text: #155e75;
    --how-bg: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
    --how-border: #16a34a;
    --how-text: #14532d;
    --principle-bg: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    --principle-border: #d97706;
    --principle-text: #78350f;
    --term-bg: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
    --term-border: #7c3aed;
    --term-text: #4c1d95;
    --related-bg: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%);
    --related-border: #db2777;
    --related-text: #831843;
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
    --shadow-md: 0 4px 12px rgba(0,0,0,0.08);
    --shadow-lg: 0 10px 30px rgba(0,0,0,0.12);
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans KR", "Malgun Gothic", sans-serif;
    font-size: 16px;
    line-height: 1.7;
    color: var(--text-primary);
    background: var(--bg-page);
    background-image: radial-gradient(at 0% 0%, rgba(91,108,255,0.08) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(255,165,0,0.05) 0px, transparent 50%);
    min-height: 100vh;
}
header.page-header {
    background: linear-gradient(135deg, #5b6cff 0%, #8b5cf6 50%, #6366f1 100%);
    color: white;
    padding: 56px 24px 44px;
    text-align: center;
    box-shadow: var(--shadow-lg);
    position: relative;
    overflow: hidden;
}
header.page-header::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 30%, rgba(255,255,255,0.08) 0px, transparent 50%);
    pointer-events: none;
}
header.page-header h1 { font-size: clamp(1.7rem, 3.8vw, 2.5rem); font-weight: 700; margin-bottom: 12px; letter-spacing: -0.02em; position: relative; }
header.page-header p.subtitle { font-size: clamp(0.95rem, 2vw, 1.1rem); opacity: 0.95; max-width: 780px; margin: 0 auto 12px; position: relative; }
header.page-header p.note { font-size: 0.88rem; opacity: 0.85; max-width: 720px; margin: 0 auto 20px; position: relative; background: rgba(255,255,255,0.1); padding: 10px 16px; border-radius: 8px; }
header.page-header p.note a { color: #fde68a; text-decoration: underline; }
.tier-chips { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; margin-top: 18px; position: relative; }
.tier-chip { background: rgba(255,255,255,0.18); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.3); padding: 9px 20px; border-radius: 999px; font-weight: 600; font-size: 0.95rem; }
.tier-chip .count { margin-left: 6px; background: rgba(255,255,255,0.25); padding: 2px 10px; border-radius: 999px; font-size: 0.85rem; }
main { max-width: 1200px; margin: 0 auto; padding: 32px 20px 60px; }

/* ===== 필터 패널 ===== */
.filter-panel {
    background: var(--bg-card);
    border-radius: 16px;
    padding: 22px;
    margin-bottom: 28px;
    box-shadow: var(--shadow-sm);
    border: 1px solid var(--border);
}
.filter-row { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; margin-bottom: 14px; }
.filter-row:last-child { margin-bottom: 0; }
.filter-label { font-weight: 700; color: var(--text-secondary); font-size: 0.9rem; min-width: 80px; }
.filter-btn {
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: white;
    color: var(--text-secondary);
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s;
}
.filter-btn:hover { border-color: var(--accent); color: var(--accent); }
.filter-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
.filter-btn .badge { margin-left: 5px; opacity: 0.8; font-size: 0.8rem; }
#search-input {
    flex: 1;
    min-width: 220px;
    padding: 8px 14px;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 0.95rem;
    font-family: inherit;
}
#search-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-light); }
.filter-stats { font-size: 0.85rem; color: var(--text-muted); margin-left: auto; }

/* ===== TOC ===== */
.toc {
    background: var(--bg-card);
    border-radius: 16px;
    padding: 22px;
    margin-bottom: 28px;
    box-shadow: var(--shadow-sm);
    border: 1px solid var(--border);
}
.toc h2 { font-size: 1.05rem; margin-bottom: 14px; color: var(--text-primary); }
.toc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
.toc-link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    background: linear-gradient(135deg, #fafbff, #f7f8fc);
    border: 1px solid var(--border);
    border-radius: 10px;
    text-decoration: none;
    color: var(--text-primary);
    transition: all 0.15s;
    font-size: 0.9rem;
}
.toc-link:hover { border-color: var(--accent); transform: translateY(-1px); box-shadow: var(--shadow-sm); }
.toc-num { display: inline-block; min-width: 32px; text-align: center; padding: 3px 0; background: var(--accent); color: white; border-radius: 6px; font-weight: 700; font-size: 0.78rem; }
.toc-name { flex: 1; font-weight: 500; }
.toc-count { background: var(--accent-light); color: var(--accent); padding: 2px 8px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; }

/* ===== 카테고리 섹션 ===== */
.cat-section { margin-bottom: 40px; }
.cat-header {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px 22px;
    background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
    color: white;
    border-radius: 14px 14px 0 0;
    margin-bottom: 0;
    box-shadow: var(--shadow-md);
}
.cat-num {
    background: rgba(255,255,255,0.18);
    padding: 6px 14px;
    border-radius: 8px;
    font-weight: 700;
    font-size: 1rem;
}
.cat-title { font-size: 1.4rem; font-weight: 700; flex: 1; margin: 0; }
.cat-en { font-size: 0.95rem; font-weight: 400; opacity: 0.75; }
.cat-count { background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 999px; font-size: 0.85rem; font-weight: 600; }

/* ===== 카드 (v6 호환) ===== */
.project-card {
    background: var(--bg-card);
    border-radius: 0 0 16px 16px;
    padding: 28px;
    margin-bottom: 24px;
    box-shadow: var(--shadow-sm);
    border: 1px solid var(--border);
    border-top: none;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    position: relative;
    overflow: hidden;
}
.project-card:first-of-type { border-top: 1px solid var(--border); border-radius: 0 0 16px 16px; }
.cat-section > .project-card:last-of-type { margin-bottom: 0; }
.project-card::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: var(--tier-a-bg); }
.project-card.tier-S::before { background: var(--tier-s-bg); }
.project-card.tier-A::before { background: var(--tier-a-bg); }
.project-card.tier-B::before { background: var(--tier-b-bg); }
.project-card.tier-C::before { background: var(--tier-c-bg); }
.project-card.tier-D::before { background: var(--tier-d-bg); }
.project-card.hidden-by-filter { display: none; }
.project-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }

.card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.rank { font-size: 1.4rem; font-weight: 700; color: var(--text-muted); min-width: 50px; }
.tier-badge { padding: 5px 14px; border-radius: 999px; color: white; font-size: 0.82rem; font-weight: 600; }
.tier-badge.tier-S { background: var(--tier-s-bg); color: #2a1a00; }
.tier-badge.tier-A { background: var(--tier-a-bg); }
.tier-badge.tier-B { background: var(--tier-b-bg); }
.tier-badge.tier-C { background: var(--tier-c-bg); }
.tier-badge.tier-D { background: var(--tier-d-bg); }
.total-score { margin-left: auto; font-size: 1.5rem; font-weight: 700; color: var(--accent); font-variant-numeric: tabular-nums; }
.project-title { font-size: 1.35rem; font-weight: 700; color: var(--text-primary); margin-bottom: 10px; letter-spacing: -0.01em; line-height: 1.4; }
.meta { display: flex; gap: 8px; margin-bottom: 18px; flex-wrap: wrap; }
.meta-tag { padding: 4px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 500; }
.meta-tag.meta-cat { background: var(--accent-light); color: #4338ca; }
.meta-tag.meta-topic { background: #fef3c7; color: #92400e; }
.meta-tag.meta-rv { background: #ecfeff; color: #0e7490; }
.meta-tag.meta-ui { background: #f0fdf4; color: #15803d; }
.meta-tag.meta-f { background: #fef2f2; color: #b91c1c; }
.meta-tag.meta-e { background: #f5f3ff; color: #6b21a8; }

/* ===== 공통 블록 라벨 ===== */
.one-liner {
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    border-left: 4px solid #f59e0b;
    padding: 16px 20px;
    border-radius: 10px;
    margin-bottom: 18px;
    font-size: 1.05rem;
    font-weight: 600;
    color: #78350f;
    line-height: 1.5;
}
.block-label {
    font-weight: 700;
    font-size: 0.95rem;
    margin-bottom: 10px;
    letter-spacing: -0.01em;
}
.block-body {
    font-size: 0.95rem;
    line-height: 1.8;
    white-space: pre-wrap;
}

/* ===== 핵심 개념 블록 (시안/청록) ===== */
.concept-block {
    background: var(--concept-bg);
    border-left: 4px solid var(--concept-border);
    padding: 16px 20px;
    border-radius: 10px;
    margin-bottom: 16px;
    color: var(--concept-text);
}
.concept-block .block-label { color: var(--concept-text); }
.concept-list {
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: minmax(140px, max-content) 1fr;
    gap: 8px 16px;
    align-items: baseline;
}
.concept-term {
    font-weight: 700;
    color: var(--concept-text);
    font-size: 0.92rem;
    background: rgba(255,255,255,0.55);
    padding: 4px 10px;
    border-radius: 6px;
    white-space: nowrap;
    line-height: 1.5;
}
.concept-def {
    margin: 0;
    font-size: 0.93rem;
    line-height: 1.7;
    color: #134e4a;
}

/* ===== 작동 원리 블록 (녹색) ===== */
.how-it-works-block {
    background: var(--how-bg);
    border-left: 4px solid var(--how-border);
    padding: 16px 20px;
    border-radius: 10px;
    margin-bottom: 16px;
    color: var(--how-text);
}
.how-it-works-block .block-label { color: var(--how-text); }
.how-it-works-block .block-body { color: #14532d; }

/* ===== 원리/배경 블록 (주황/노랑) ===== */
.principle-block {
    background: var(--principle-bg);
    border-left: 4px solid var(--principle-border);
    padding: 16px 20px;
    border-radius: 10px;
    margin-bottom: 16px;
    color: var(--principle-text);
}
.principle-block .block-label { color: var(--principle-text); }
.principle-block .block-body { color: #78350f; }

/* ===== 등장 용어 블록 (보라) ===== */
.terminology-block {
    background: var(--term-bg);
    border-left: 4px solid var(--term-border);
    padding: 16px 20px;
    border-radius: 10px;
    margin-bottom: 16px;
    color: var(--term-text);
}
.terminology-block .block-label { color: var(--term-text); }
.terminology-list {
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: minmax(140px, max-content) 1fr;
    gap: 8px 16px;
    align-items: baseline;
}
.term-word {
    font-weight: 700;
    color: var(--term-text);
    font-size: 0.92rem;
    background: rgba(255,255,255,0.55);
    padding: 4px 10px;
    border-radius: 6px;
    white-space: nowrap;
    line-height: 1.5;
}
.term-def {
    margin: 0;
    font-size: 0.93rem;
    line-height: 1.7;
    color: #4c1d95;
}

/* ===== 관련 기술 키워드 ===== */
.tech-keywords-block {
    margin-bottom: 16px;
    padding: 16px 20px;
    background: linear-gradient(135deg, #fafbff, #f7f8fc);
    border-radius: 10px;
    border: 1px solid var(--border);
}
.tech-keywords-block .block-label { color: var(--accent); }
.keyword-cloud { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 4px; }
.keyword-tag {
    display: inline-block;
    padding: 5px 12px;
    background: linear-gradient(135deg, #ede9fe, #ddd6fe);
    color: #5b21b6;
    border-radius: 999px;
    font-size: 0.82rem;
    font-weight: 600;
    border: 1px solid #c4b5fd;
}

/* ===== 관련 프로젝트 블록 (핑크) ===== */
.related-projects-block {
    background: var(--related-bg);
    border-left: 4px solid var(--related-border);
    padding: 16px 20px;
    border-radius: 10px;
    margin-bottom: 16px;
    color: var(--related-text);
}
.related-projects-block .block-label { color: var(--related-text); }
.related-projects-block .block-body { color: #831843; }

/* ===== 점수 상세 (고급용, collapsed) ===== */
.score-details {
    margin-bottom: 0;
    margin-top: 8px;
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
}
.score-details > summary {
    padding: 10px 16px;
    background: linear-gradient(135deg, #f9fafb, #f3f4f6);
    cursor: pointer;
    font-weight: 600;
    color: var(--text-secondary);
    user-select: none;
    font-size: 0.88rem;
}
.score-details > summary:hover { background: linear-gradient(135deg, #eef2ff, #dbeafe); color: var(--accent); }
.score-reason-body {
    padding: 14px 18px;
    background: white;
    font-size: 0.88rem;
    color: var(--text-secondary);
    line-height: 1.7;
    white-space: pre-wrap;
    border-top: 1px solid var(--border);
    font-family: "SF Mono", Consolas, "Courier New", monospace;
}

/* ===== 푸터 ===== */
footer { text-align: center; padding: 30px 20px; color: var(--text-muted); font-size: 0.88rem; border-top: 1px solid var(--border); margin-top: 40px; }
footer code { background: var(--accent-light); padding: 2px 6px; border-radius: 4px; font-size: 0.85rem; color: var(--accent); }

.cat-section.hidden-by-filter { display: none; }

@media (max-width: 768px) {
    header.page-header { padding: 40px 18px 30px; }
    .project-card { padding: 20px; }
    .filter-row { flex-direction: column; align-items: flex-start; }
    .toc-grid { grid-template-columns: 1fr; }
    .cat-title { font-size: 1.15rem; }
    .cat-en { display: block; font-size: 0.85rem; margin-top: 4px; }
    .concept-list, .terminology-list { grid-template-columns: 1fr; }
}
`;

// === HTML ===
const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>LLM Agent 프로젝트 114선  /  개념과 작동원리 (v7)</title>
<style>${css}</style>
</head>
<body>
<header class="page-header">
    <h1>LLM Agent 프로젝트 114선  /  개념과 작동원리</h1>
    <p class="subtitle">각 프로젝트의 <strong>핵심 개념</strong>, <strong>작동원리</strong>, <strong>관련 이론·수학·알고리즘</strong>, <strong>등장하는 기술 용어</strong> 를 초보자 눈높이에서 풀어 설명합니다. 카테고리·Tier·이름으로 필터링하세요.</p>
    <p class="note">📌 이 문서는 <a href="llm-agent-efficiency-accuracy-mindmap-projects-novice.html">「LLM Agent 프로젝트 114선  /  입문자 가이드」</a>의 보완판입니다. 입문자 가이드가 <em>"이 프로젝트가 무엇인지 / 왜 필요한지"</em>를 다룬다면, 이 문서는 <em>"어떤 개념으로 구성되고 어떻게 동작하며 어떤 이론 위에 서 있는가"</em>를 다룹니다. 먼저 입문자 가이드를 읽고, 더 깊이 이해하고 싶을 때 이 문서로 오세요.</p>
    <div class="tier-chips">
        <span class="tier-chip">Tier S (85+) <span class="count">${tierCounts.S}</span></span>
        <span class="tier-chip">Tier A (70-84) <span class="count">${tierCounts.A}</span></span>
        <span class="tier-chip">Tier B (55-69) <span class="count">${tierCounts.B}</span></span>
        <span class="tier-chip">Tier C (40-54) <span class="count">${tierCounts.C}</span></span>
        <span class="tier-chip">Tier D (&lt;40) <span class="count">${tierCounts.D}</span></span>
    </div>
</header>

<main>

<section class="filter-panel" id="filter-panel">
    <div class="filter-row">
        <span class="filter-label">🔍 검색</span>
        <input type="text" id="search-input" placeholder="프로젝트 이름, 개념, 용어 입력...">
        <span class="filter-stats" id="filter-stats">${totalCards}개 표시 중</span>
    </div>
    <div class="filter-row">
        <span class="filter-label">📂 카테고리</span>
        <button class="filter-btn active" data-cat-filter="ALL">전체 <span class="badge">${Object.values(byCat).reduce((a, l) => a + l.filter(m => m.desc).length, 0)}</span></button>
        ${catOrder.map(cn => {
            const cnt = (byCat[cn] || []).filter(m => m.desc).length;
            if (cnt === 0) return '';
            return `<button class="filter-btn" data-cat-filter="${cn}">${cn} ${esc(catMeta[cn]?.title_ko || '')} <span class="badge">${cnt}</span></button>`;
        }).join('\n        ')}
    </div>
    <div class="filter-row">
        <span class="filter-label">⭐ Tier</span>
        <button class="filter-btn active" data-tier-filter="ALL">전체</button>
        <button class="filter-btn" data-tier-filter="S">S</button>
        <button class="filter-btn" data-tier-filter="A">A</button>
        <button class="filter-btn" data-tier-filter="B">B</button>
        <button class="filter-btn" data-tier-filter="C">C</button>
        <button class="filter-btn" data-tier-filter="D">D</button>
    </div>
</section>

<nav class="toc">
    <h2>📑 목차  /  16개 카테고리</h2>
    <div class="toc-grid">
        ${tocHtml}
    </div>
</nav>

<div id="content">
${sectionsHtml}
</div>

</main>

<footer>
    <p>Generated 2026-09-04 · v7 (개념·작동원리) · ${totalCards}개 프로젝트 설명 · Rubric v2.2 점수 기반</p>
    <p>Plan: <code>.omo/plans/research-rerun-and-rerank.md</code></p>
    <p style="margin-top:8px;font-size:0.82rem;">${missingCount > 0 ? `⚠️ ${missingCount}개 프로젝트는 개념 설명 데이터가 없어 최소 카드로 표시됩니다.` : '✅ 모든 프로젝트에 개념 설명이 연결되었습니다.'}</p>
</footer>

<script>
(function () {
    'use strict';

    const cards = Array.from(document.querySelectorAll('.project-card'));
    const sections = Array.from(document.querySelectorAll('.cat-section'));
    const stats = document.getElementById('filter-stats');
    const searchInput = document.getElementById('search-input');

    let activeCat = 'ALL';
    let activeTier = 'ALL';
    let searchTerm = '';

    function applyFilters() {
        let visible = 0;
        const term = searchTerm.toLowerCase().trim();

        cards.forEach(card => {
            const cat = card.dataset.cat;
            const tier = card.dataset.tier;
            const name = (card.dataset.name || '').toLowerCase();
            const text = card.textContent.toLowerCase();

            const catOk = (activeCat === 'ALL') || (cat === activeCat);
            const tierOk = (activeTier === 'ALL') || (tier === activeTier);
            const searchOk = !term || name.includes(term) || text.includes(term);

            if (catOk && tierOk && searchOk) {
                card.classList.remove('hidden-by-filter');
                visible++;
            } else {
                card.classList.add('hidden-by-filter');
            }
        });

        // 빈 카테고리 섹션 숨김
        sections.forEach(sec => {
            const visibleCards = sec.querySelectorAll('.project-card:not(.hidden-by-filter)').length;
            if (visibleCards === 0) {
                sec.classList.add('hidden-by-filter');
            } else {
                sec.classList.remove('hidden-by-filter');
            }
        });

        stats.textContent = visible + '개 표시 중';
    }

    // 카테고리 필터
    document.querySelectorAll('[data-cat-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-cat-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCat = btn.dataset.catFilter;
            applyFilters();
        });
    });

    // Tier 필터
    document.querySelectorAll('[data-tier-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-tier-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTier = btn.dataset.tierFilter;
            applyFilters();
        });
    });

    // 검색
    searchInput.addEventListener('input', e => {
        searchTerm = e.target.value;
        applyFilters();
    });
})();
</script>

</body>
</html>`;

// === UTF-8 BOM 없이 쓰기 ===
fs.writeFileSync(OUT_PATH, html, { encoding: 'utf8' });

console.log(`Written: ${OUT_PATH}`);
console.log(`Size: ${Buffer.byteLength(html, 'utf8')} bytes`);
console.log(`Cards: ${totalCards} / ${scores.length} (matched / total scores)`);
console.log(`Categories: 16`);
console.log(`Missing descs: ${missingCount}`);
console.log(`Tier counts: S=${tierCounts.S} A=${tierCounts.A} B=${tierCounts.B} C=${tierCounts.C} D=${tierCounts.D}`);
console.log(`Korean chars: ${(html.match(/[\uAC00-\uD7AF]/g) || []).length}`);
console.log(`UTF-8 BOM check: ${html.charCodeAt(0) === 0xFEFF ? 'HAS BOM ⚠️' : 'No BOM ✅'}`);