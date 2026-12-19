const fs = require('fs');

const scores = JSON.parse(fs.readFileSync('<REPO_ROOT>\\research\\trend-research\\_scores_v2.json', 'utf8'));

const librarianByKey = {};
for (let i = 1; i <= 16; i++) {
    const catNum = String(i).padStart(2, '0');
    const lib = JSON.parse(fs.readFileSync(`<REPO_ROOT>\\research\\trend-research\\_librarian_cat${catNum}.json`, 'utf8'));
    for (const p of lib.projects || []) {
        librarianByKey[`${catNum}_${p.idea_idx}`] = p;
    }
}

const glossary = {
    'arXiv': '오픈 액세스 학술 논문 저장소',
    'FAccT': 'ACM 컴퓨터 윤리 학술대회',
    'ACL': 'NLP 최고 학술대회',
    'EMNLP': 'NLP 방법론 학술대회',
    'NeurIPS': '머신러닝/AI 최고 학술회의',
    'NSDI': '네트워크 시스템 학술회의',
    'CCS': 'ACM 컴퓨터·통신 보안 학술대회',
    'SOSP': 'ACM 운영체제 원리 학술회의',
    'OSDI': 'USENIX 운영체제 학술회의',
    'ICLR': '딥러닝 학술회의',
    'ICML': '국제 머신러닝 학술회의',
    'MAST': '멀티에이전트 시스템 테스트',
    'DSPy': 'LLM 프롬프트 프로그래밍 프레임워크',
    'MIPROv2': 'DSPy의 자동 프롬프트 최적화 도구',
    'LangGraph': 'LangChain 멀티에이전트 라이브러리',
    'LangChain': 'LLM 앱 개발 프레임워크',
    'AutoGen': 'Microsoft 멀티에이전트 프레임워크',
    'Hermes': '한네스 코어 리서치 검증 환경',
    'Pi': '한네스 코어 리서치 검증 환경',
    'OTel': 'OpenTelemetry 분산 추적 표준',
    'MCP': 'Model Context Protocol',
    'RAG': '외부 문서 검색 후 생성',
    'RLHF': '인간 피드백 강화학습',
    'LLM': '대규모 언어 모델',
    'GNN': 'Graph Neural Network',
    'KMS': '암호키 관리 시스템',
    'DLP': '데이터 유출 방지',
    'TLS': '전송 계층 보안',
    'ASPI': '공격 성공 증폭 지수',
    'OSS': '오픈소스 소프트웨어',
    'SHA-256': '256비트 해시 함수',
    'Merkle': '해시 트리 구조',
    'HMAC': '해시 기반 메시지 인증 코드',
    'RFC 8785': 'JSON 결정론적 직렬화 표준',
    'DSSE': '공급망 사인 규격',
    'in-toto': '소프트웨어 공급망 무결성 프레임워크',
    'DoFLD': '방향만 공유 연합학습',
};

function explainInline(text) {
    let result = text;
    const seen = new Set();
    for (const term of Object.keys(glossary)) {
        if (seen.has(term)) continue;
        const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
        if (re.test(result)) {
            result = result.replace(re, `${term}(${glossary[term]})`);
            seen.add(term);
        }
    }
    return result;
}

function extractCitations(lib) {
    const ev = lib.evidence || {};
    return (ev.primary_citations || []).slice(0, 5).map(c => ({
        id: c.id || '',
        venue: c.venue || '',
        title: c.title || '',
        note: c.note || '',
        verified: c.verified || false
    }));
}

function extractMetrics(lib) {
    const ev = lib.evidence || {};
    return (ev.user_impact_metrics || []).slice(0, 5);
}

function extractOssAudit(lib) {
    const ev = lib.evidence || {};
    const audit = ev.oss_audit || {};
    return {
        exists: audit.oss_exists_verified,
        commercialExists: audit.commercial_exists,
        caveat: audit.caveat || '',
        repos: (audit.repos_found || []).slice(0, 3)
    };
}

function extractSources(lib) {
    const ev = lib.evidence || {};
    const sources = [];
    const seen = new Set();
    for (const c of (ev.primary_citations || [])) {
        if (!c || !c.id) continue;
        const id = String(c.id);
        if (seen.has(id)) continue;
        const venue = c.venue || '';
        const v = venue.split(/[\s,()]+/)[0];
        const label = (id.startsWith('20') && id.includes('.')) ? ('arXiv:' + id) : (v ? (id + ' (' + v + ')') : id);
        sources.push({ type: 'arxiv', id, label });
        seen.add(id);
    }
    for (const r of (ev.oss_audit && ev.oss_audit.repos_found || [])) {
        if (!r.url || seen.has(r.url)) continue;
        const label = r.repo ? r.repo.split('/').slice(-2).join('/') : r.url.replace(/^https?:\/\//, '');
        sources.push({ type: 'repo', url: r.url, label });
        seen.add(r.url);
    }
    return sources.slice(0, 6);
}

function getCatName(cat) {
    const names = {
        '01': 'Provenance & 인과 추적', '02': '기억·맥락 관리', '03': '도구·스키마 진화',
        '04': '재현·회귀 테스트', '05': '보안·권한 검증', '06': '컨텍스트 윈도우 최적화',
        '07': '라우팅·분해', '08': '자기 성찰·메타인지', '09': '비용·지연 최적화',
        '10': '세션·사용자 이해', '11': '오류 정정·복구', '12': '도메인 적응·전이',
        '13': '다중 에이전트 협력', '14': '평가·벤치마크', '15': '관측·로깅', '16': '기타 운영'
    };
    return names[cat] || '분류 미정';
}

function build5W1H(p, lib, citations, metrics, oss) {
    const idea = p.idea_name || '(unnamed)';
    const catName = getCatName(p.cat);
    let when = '2024-2026년 발표';
    for (const c of citations) {
        const m = (c.venue || '').match(/(20\d{2})/);
        if (m) { when = m[1] + '년 발표'; break; }
    }
    let where = '';
    if (citations.length > 0) {
        const venues = citations.map(c => c.venue.split(/[\s,()]+/)[0]).filter(v => v && v.length > 2);
        where = [...new Set(venues)].slice(0, 3).join(', ');
        if (!where) where = citations[0].venue;
    } else if (oss.exists && oss.repos.length > 0) {
        where = 'GitHub (' + oss.repos[0].repo + ')';
    } else {
        where = catName + ' 분야 실무·시장 분석';
    }
    let who = '';
    if (citations.length > 0 && citations[0].title) {
        const t = citations[0].title;
        const m = t.match(/\(([^)]+)\)/);
        who = m ? m[1].split(/[—–-]/)[0].trim() : (citations[0].id ? '논문 arXiv:' + citations[0].id : '연구팀');
    } else {
        who = catName + ' 분야 연구팀';
    }
    const why = (lib.rationale_v2 || '').split(/[.。]/).filter(s => s.trim().length > 30)[0] || '기존 도구로 해결되지 않는 공통 운영 문제';
    const whyKr = explainInline(why.trim().slice(0, 240));
    let how = '';
    const sentences = (lib.rationale_v2 || '').split(/[.。]/).filter(s => s.trim().length > 30);
    if (sentences.length > 1) {
        how = explainInline(sentences.slice(1).join('. ').trim().slice(0, 320));
    } else {
        how = '기존 OSS의 한계를 보완하는 새로운 접근 방식';
    }
    return { who, when, where, what: idea, why: whyKr, how };
}

// === 결론 생성 (한국어) ===
function buildConclusion(p, lib) {
    const tier = p.tier;
    const tierLabel = tier === 'S' ? '최우선 추천' : tier === 'A' ? '유망 후보' : '검토 후보';
    const rv = p.RV, ui = p.UI, f = p.F, e = p.E;
    let strong = '', weak = '';
    if (rv >= 4) strong += '연구 가치가 높고, ';
    else if (rv <= 2) weak += '연구 가치가 낮고, ';
    if (ui >= 4) strong += '실제 사용자 임팩트가 크며, ';
    else if (ui <= 2) weak += '사용자 임팩트가 불확실하며, ';
    if (f >= 4) strong += '구현 가능성이 높고, ';
    else if (f <= 2) weak += '구현 가능성이 낮으며, ';
    if (e >= 4) strong += '정량 증거가 충분합니다.';
    else if (e <= 2) weak += '정량 증거가 부족합니다.';

    const rationaleShort = (lib.rationale_v2 || '').split(/[.。]/).filter(s => s.trim().length > 30).slice(-1)[0] || '';
    let verdict = '';
    if (tier === 'S') verdict = '이 프로젝트는 공통 하네스 운영 연구의 핵심 후보로 즉시 검토할 만합니다.';
    else if (tier === 'A') verdict = '이 프로젝트는 보조 후보로 Pi/Hermes 검증 환경에서 실증 실험을 진행할 가치가 있습니다.';
    else verdict = '이 프로젝트는 우선순위가 낮아, 다른 후보들이 검증된 후에 검토하는 것이 효율적입니다.';

    return {
        tierLabel,
        strong: strong.trim(),
        weak: weak.trim(),
        verdict,
        rationale: explainInline(rationaleShort.trim().slice(0, 280))
    };
}

function koreanScoreBreakdown(p) {
    const desc = {
        5: '최상 — 다중 정량 증거 + 강력한 이론적 기반',
        4: '상 — 명확한 증거 + 실행 가능성',
        3: '중 — 일부 정량 증거 또는 부분 검증',
        2: '하 — 정성적 주장 위주',
        1: '최하 — 증거 미미'
    };
    const names = [['RV', '연구 가치'], ['UI', '사용자 임팩트'], ['F', '실현 가능성'], ['E', '증거 강도']];
    return names.map(([axis, name]) => `<strong>${name} (${axis}) ${p[axis]}/5</strong>: ${desc[p[axis]] || '미평가'}`);
}

// === 종합 (Synthesis) 생성 — librarian rationale_v2를 한국어 + 영문 보존 ===
function buildSynthesis(lib) {
    return {
        rationaleKr: explainInline((lib.rationale_v2 || '').trim()),
        scoreText: lib.rationale_v2_text || '',
        caveat: explainInline((lib.evidence && lib.evidence.oss_audit && lib.evidence.oss_audit.caveat) || '')
    };
}

// === 과정 (Process) — 평가 방법론 명시 ===
function buildProcess(p) {
    return {
        rubric: 'Rubric v2.2 (공식: total = (0.45·RV + 0.30·UI + 0.15·F + 0.10·E) × 20)',
        weights: [
            { axis: 'RV (연구 가치)', weight: 45, meaning: 'OSS/commercial 검증 + reproducibility + measurability + academic novelty' },
            { axis: 'UI (사용자 임팩트)', weight: 30, meaning: '실제 LLM 에이전트 사용자 작업 성공률 / 비용 / 안전성 개선' },
            { axis: 'F (실현 가능성)', weight: 15, meaning: '기존 OSS/commercial 활용 가능, 90일 내 PoC 가능성' },
            { axis: 'E (증거 강도)', weight: 10, meaning: '정량 citation 수, OSS 검증, metrics source 명시' }
        ],
        thresholds: 'S ≥ 85 / A 70-84 / B 55-69 / C 40-54 / D < 40',
        scoreReason: p.score_reason || ''
    };
}

const sorted = scores.slice().sort((a, b) => b.total - a.total);
const tierCounts = { S: 0, A: 0, B: 0 };
for (const p of sorted) tierCounts[p.tier]++;

const cardHtml = sorted.map((p, i) => {
    const key = `${p.cat}_${p.idea_idx}`;
    const lib = librarianByKey[key] || {};
    const citations = extractCitations(lib);
    const metrics = extractMetrics(lib);
    const oss = extractOssAudit(lib);
    const sources = extractSources(lib);
    const whyText = (lib.rationale_v2 || '').split(/[.。]/).filter(s => s.trim().length > 30)[0] || '기존 도구로 해결되지 않는 공통 운영 문제';
    const whyExplained = explainInline(whyText.trim().slice(0, 320));
    const catName = getCatName(p.cat);
    const tierClass = `tier-${p.tier}`;
    const tierLabel = p.tier === 'S' ? 'Tier S — 최우선' : p.tier === 'A' ? 'Tier A — 유망' : 'Tier B — 후보';
    const koreanBreakdown = koreanScoreBreakdown(p);
    const w = build5W1H(p, lib, citations, metrics, oss);
    const synth = buildSynthesis(lib);
    const proc = buildProcess(p);
    const concl = buildConclusion(p, lib);

    // ===== 1단계: 근거 정의 (Definition) =====
    const defHtml = `
        <div class="evidence-def">
            <div class="def-row"><span class="def-label">📚 학술 citation</span><span class="def-text">arXiv/ACL/NeurIPS 등 학술 논문. 프로젝트의 이론적·실증적 배경과 정량 데이터를 제공합니다.</span></div>
            <div class="def-row"><span class="def-label">🔍 OSS 감사</span><span class="def-text">GitHub·PyPI 등에서 이미 존재하는 오픈소스 구현을 검색·검증. 기회 영역의 "이미 점유 여부"를 판정합니다.</span></div>
            <div class="def-row"><span class="def-label">📊 정량 지표</span><span class="def-text">baseline 대비 개선 수치 (예: 91.7% → 20.8%, 0% 공격 성공률 등). 사용자 임팩트의 객관적 증거입니다.</span></div>
            <div class="def-row"><span class="def-label">🧪 novelty 검증</span><span class="def-text">동시 발표 논문·유사 OSS 카운트. 참신성을 정량 평가합니다.</span></div>
            <div class="def-row"><span class="def-label">⚙️ 실현 가능성</span><span class="def-text">Pi/Hermes 검증 환경 호환성 + reference 구현 존재 여부. 90일 PoC 가능성을 판정합니다.</span></div>
        </div>`;

    // ===== 2단계: 구체적 내용 (What) — citation list + metric list + OSS list =====
    let whatHtml = '';
    if (citations.length > 0) {
        whatHtml += `<div class="what-section">
            <div class="what-header">📚 학술 citation (${citations.length}개)</div>
            <ol class="evidence-list">
                ${citations.map(c => `<li>
                    <div class="cite-title">${c.title}</div>
                    <div class="cite-meta"><code>${c.id}</code> · ${c.venue}${c.verified ? ' · ✓ 검증됨' : ''}</div>
                    ${c.note ? `<div class="cite-note">${explainInline(c.note)}</div>` : ''}
                </li>`).join('')}
            </ol>
        </div>`;
    }
    if (metrics.length > 0) {
        whatHtml += `<div class="what-section">
            <div class="what-header">📊 정량 지표 (${metrics.length}개)</div>
            <div class="metrics-block">
                ${metrics.map(m => `<div class="metric-item">
                    <span class="metric-name">${m.metric || ''}</span>
                    <span class="metric-value">${m.value || ''}</span>
                    ${m.baseline ? `<span class="metric-baseline">기준: ${m.baseline}</span>` : ''}
                    ${m.source ? `<span class="metric-source">출처: ${explainInline(m.source)}</span>` : ''}
                </div>`).join('')}
            </div>
        </div>`;
    }
    if (oss.caveat || oss.repos.length > 0) {
        whatHtml += `<div class="what-section">
            <div class="what-header">🔍 OSS 생태계 감사 결과</div>
            <div class="oss-summary">
                <div><strong>OSS 존재 여부:</strong> ${oss.exists === true ? '✅ 유사 OSS 발견됨 (기존 제품 영역과 겹침)' : oss.exists === false ? '❌ 유사 OSS 없음 (참신한 기회)' : '⚠️ 검증 미완'}</div>
                <div><strong>상용 제품 존재 여부:</strong> ${oss.commercialExists ? '✅ 있음' : '❌ 없음'}</div>
                ${oss.caveat ? `<div class="oss-caveat"><strong>생태계 분석:</strong> ${explainInline(oss.caveat)}</div>` : ''}
                ${oss.repos.length > 0 ? `<div class="oss-repos-list"><strong>대표 OSS (${oss.repos.length}개):</strong><ul>${oss.repos.map(r => `<li><code>${r.repo || ''}</code> — ${r.scope ? explainInline(r.scope) : ''}</li>`).join('')}</ul></div>` : ''}
            </div>
        </div>`;
    }

    // ===== 3단계: 종합 (Synthesis) — librarian rationale_v2 =====
    const synthHtml = `
        <div class="synthesis-block">
            <div class="synth-header">🧠 librarian 1차 자료 종합 분석</div>
            <div class="synth-body">${synth.rationaleKr}</div>
            ${synth.scoreText ? `<div class="synth-score-text"><strong>축별 상세:</strong> ${synth.scoreText}</div>` : ''}
        </div>`;

    // ===== 4단계: 과정 (Process) — 평가 방법론 + 가중치 + 공식 =====
    const procHtml = `
        <div class="process-block">
            <div class="proc-header">⚙️ 평가 과정 및 방법론</div>
            <div class="proc-grid">
                <div><strong>Rubric:</strong> ${proc.rubric}</div>
                <div><strong>Tier 기준:</strong> ${proc.thresholds}</div>
            </div>
            <table class="proc-table">
                <thead><tr><th>축</th><th>가중치</th><th>의미</th></tr></thead>
                <tbody>
                    ${proc.weights.map(w => `<tr><td>${w.axis}</td><td>${w.weight}%</td><td>${w.meaning}</td></tr>`).join('')}
                </tbody>
            </table>
            ${proc.scoreReason ? `<div class="proc-score-reason"><strong>점수 산출 근거:</strong> <code>${proc.scoreReason}</code></div>` : ''}
        </div>`;

    // ===== 5단계: 결론 (Conclusion) =====
    const conclHtml = `
        <div class="conclusion-block">
            <div class="concl-header">✅ 종합 결론 — ${concl.tierLabel}</div>
            <div class="concl-strength">${concl.strong ? '<strong>강점:</strong> ' + concl.strong : ''}</div>
            <div class="concl-weak">${concl.weak ? '<strong>약점:</strong> ' + concl.weak : ''}</div>
            ${concl.rationale ? `<div class="concl-rationale"><strong>librarian 권고:</strong> ${concl.rationale}</div>` : ''}
            <div class="concl-verdict">${concl.verdict}</div>
        </div>`;

    return `
    <article class="project-card ${tierClass}" id="card-${i + 1}">
        <div class="card-header">
            <span class="rank">#${i + 1}</span>
            <span class="tier-badge ${tierClass}">${tierLabel}</span>
            <span class="total-score">${p.total.toFixed(1)}</span>
        </div>
        <h3 class="project-title">${p.idea_name || '(unnamed)'}</h3>
        <div class="meta">
            <span class="meta-tag meta-cat">${catName}</span>
            <span class="meta-tag meta-topic">주제 ${p.topic_n}</span>
        </div>

        <div class="why-matters">
            <strong>왜 중요한가?</strong> ${whyExplained}
        </div>

        <details class="w5h1h-details" open>
            <summary>📋 육하원칙 (5W1H) — 자세히 보기</summary>
            <div class="w5h1h-grid">
                <div class="w5h1h-item"><span class="w-label">누가 (Who)</span><span class="w-content">${w.who}</span></div>
                <div class="w5h1h-item"><span class="w-label">언제 (When)</span><span class="w-content">${w.when}</span></div>
                <div class="w5h1h-item"><span class="w-label">어디서 (Where)</span><span class="w-content">${w.where}</span></div>
                <div class="w5h1h-item"><span class="w-label">무엇을 (What)</span><span class="w-content">${w.what}</span></div>
                <div class="w5h1h-item w-why"><span class="w-label">왜 (Why)</span><span class="w-content">${w.why}</span></div>
                <div class="w5h1h-item w-how"><span class="w-label">어떻게 (How)</span><span class="w-content">${w.how}</span></div>
            </div>
        </details>

        <details class="argument-details" open>
            <summary>🔬 근거·논증 체계 — ${citations.length}개 citation · ${metrics.length}개 metric · ${oss.repos.length}개 OSS · 종합 결론 자세히 보기</summary>

            <div class="arg-step">
                <div class="arg-step-num">1</div>
                <div class="arg-step-body">
                    <div class="arg-step-title">근거의 정의 (What is evidence?)</div>
                    ${defHtml}
                </div>
            </div>

            <div class="arg-step">
                <div class="arg-step-num">2</div>
                <div class="arg-step-body">
                    <div class="arg-step-title">구체적 근거 내용 (What evidence?)</div>
                    ${whatHtml || '<div class="empty-note">이 프로젝트는 명시적 학술 citation/OSS 정보가 부족하여 아래 종합 분석에 의존합니다.</div>'}
                </div>
            </div>

            <div class="arg-step">
                <div class="arg-step-num">3</div>
                <div class="arg-step-body">
                    <div class="arg-step-title">종합 (Synthesis)</div>
                    ${synthHtml}
                </div>
            </div>

            <div class="arg-step">
                <div class="arg-step-num">4</div>
                <div class="arg-step-body">
                    <div class="arg-step-title">평가 과정 (Process) — 어떻게 결론에 도달했는가</div>
                    ${procHtml}
                </div>
            </div>

            <div class="arg-step">
                <div class="arg-step-num">5</div>
                <div class="arg-step-body">
                    <div class="arg-step-title">결론 (Conclusion) — 그래서 어떤 결론이 났는가</div>
                    ${conclHtml}
                </div>
            </div>
        </details>

        <details class="score-details">
            <summary>점수 세부 (RV ${p.RV}/5 · UI ${p.UI}/5 · F ${p.F}/5 · E ${p.E}/5)</summary>
            <div class="score-breakdown">
                <div class="score-pill" data-axis="RV"><span class="axis-label">연구 가치</span><span class="axis-value">${p.RV}/5</span></div>
                <div class="score-pill" data-axis="UI"><span class="axis-label">사용자 임팩트</span><span class="axis-value">${p.UI}/5</span></div>
                <div class="score-pill" data-axis="F"><span class="axis-label">실현 가능성</span><span class="axis-value">${p.F}/5</span></div>
                <div class="score-pill" data-axis="E"><span class="axis-label">증거 강도</span><span class="axis-value">${p.E}/5</span></div>
            </div>
            <div class="score-reasons">
                ${koreanBreakdown.map(r => `<div class="reason-item">${r}</div>`).join('')}
            </div>
            <p class="formula">공식: total = (0.45·RV + 0.30·UI + 0.15·F + 0.10·E) × 20</p>
        </details>

        ${sources.length > 0 ? `
        <div class="sources">
            ${sources.map(s => { const href = s.type === 'arxiv' ? 'https://arxiv.org/abs/' + s.id : (s.url || '#'); return `<a href="${href}" target="_blank" rel="noopener" class="source-btn">${s.label}</a>`; }).join('')}
        </div>` : ''}
    </article>`;
}).join('\n');

const css = `
:root {
    --tier-s-bg: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    --tier-a-bg: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
    --tier-b-bg: linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%);
    --bg-page: #f7f8fc;
    --bg-card: #ffffff;
    --text-primary: #1a202c;
    --text-secondary: #4a5568;
    --text-muted: #718096;
    --border: #e2e8f0;
    --accent: #5b6cff;
    --accent-light: #eef2ff;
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
    padding: 60px 24px 50px;
    text-align: center;
    box-shadow: var(--shadow-lg);
    position: relative;
    overflow: hidden;
}
header.page-header::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 30%, rgba(255,255,255,0.08) 0%, transparent 50%);
    pointer-events: none;
}
header.page-header h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 700; margin-bottom: 12px; letter-spacing: -0.02em; position: relative; }
header.page-header p.subtitle { font-size: clamp(0.95rem, 2vw, 1.1rem); opacity: 0.95; max-width: 720px; margin: 0 auto 24px; position: relative; }
.tier-chips { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; margin-top: 24px; position: relative; }
.tier-chip { background: rgba(255,255,255,0.18); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.3); padding: 10px 22px; border-radius: 999px; font-weight: 600; font-size: 0.95rem; }
.tier-chip .count { margin-left: 6px; background: rgba(255,255,255,0.25); padding: 2px 10px; border-radius: 999px; font-size: 0.85rem; }
main { max-width: 1200px; margin: 0 auto; padding: 32px 20px 60px; }

.project-card { background: var(--bg-card); border-radius: 16px; padding: 28px; margin-bottom: 24px; box-shadow: var(--shadow-sm); border: 1px solid var(--border); transition: transform 0.2s ease, box-shadow 0.2s ease; position: relative; overflow: hidden; }
.project-card::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: var(--tier-a-bg); }
.project-card.tier-S::before { background: var(--tier-s-bg); }
.project-card.tier-A::before { background: var(--tier-a-bg); }
.project-card.tier-B::before { background: var(--tier-b-bg); }
.project-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
.card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.rank { font-size: 1.4rem; font-weight: 700; color: var(--text-muted); min-width: 50px; }
.tier-badge { padding: 5px 14px; border-radius: 999px; color: white; font-size: 0.82rem; font-weight: 600; }
.tier-badge.tier-S { background: var(--tier-s-bg); color: #2a1a00; }
.tier-badge.tier-A { background: var(--tier-a-bg); }
.tier-badge.tier-B { background: var(--tier-b-bg); }
.total-score { margin-left: auto; font-size: 1.5rem; font-weight: 700; color: var(--accent); font-variant-numeric: tabular-nums; }
.project-title { font-size: 1.35rem; font-weight: 700; color: var(--text-primary); margin-bottom: 10px; letter-spacing: -0.01em; line-height: 1.4; }
.meta { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
.meta-tag { padding: 4px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 500; }
.meta-tag.meta-cat { background: var(--accent-light); color: #4338ca; }
.meta-tag.meta-topic { background: #fef3c7; color: #92400e; }
.why-matters { background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border-left: 4px solid #f59e0b; padding: 14px 18px; border-radius: 8px; margin-bottom: 16px; font-size: 0.95rem; color: #78350f; line-height: 1.6; }
.why-matters strong { color: #92400e; font-weight: 700; display: block; margin-bottom: 4px; }

.w5h1h-details { margin-bottom: 14px; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; background: linear-gradient(135deg, #fafbff, #f0f4ff); }
.w5h1h-details > summary { padding: 12px 16px; background: linear-gradient(135deg, #eef2ff, #dbeafe); cursor: pointer; font-weight: 600; color: var(--text-primary); user-select: none; font-size: 0.95rem; border-bottom: 1px solid var(--border); }
.w5h1h-grid { display: grid; grid-template-columns: 1fr 1fr; }
.w5h1h-item { padding: 12px 16px; border-bottom: 1px solid var(--border); border-right: 1px solid var(--border); display: flex; flex-direction: column; gap: 4px; }
.w5h1h-item:nth-child(2n) { border-right: none; }
.w5h1h-item.w-why, .w5h1h-item.w-how { grid-column: 1 / -1; border-right: none; background: rgba(91,108,255,0.04); }
.w-label { font-size: 0.78rem; font-weight: 700; color: var(--accent); text-transform: uppercase; letter-spacing: 0.04em; }
.w-content { font-size: 0.95rem; color: var(--text-primary); line-height: 1.6; }

/* ===== 근거·논증 체계 ===== */
.argument-details { margin-bottom: 16px; border: 2px solid var(--accent); border-radius: 12px; overflow: hidden; box-shadow: var(--shadow-md); }
.argument-details > summary { padding: 14px 18px; background: linear-gradient(135deg, #5b6cff, #6366f1); color: white; cursor: pointer; font-weight: 700; user-select: none; font-size: 1rem; }
.arg-step { display: flex; gap: 16px; padding: 16px 18px; border-top: 1px solid var(--border); }
.arg-step:first-of-type { border-top: none; }
.arg-step-num { flex-shrink: 0; width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #5b6cff, #6366f1); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem; font-variant-numeric: tabular-nums; }
.arg-step-body { flex: 1; min-width: 0; }
.arg-step-title { font-weight: 700; color: var(--text-primary); margin-bottom: 12px; font-size: 0.98rem; }

.evidence-def { display: grid; gap: 8px; }
.def-row { display: grid; grid-template-columns: 160px 1fr; gap: 12px; padding: 10px 12px; background: #f9fafb; border-radius: 8px; border-left: 3px solid var(--accent); }
.def-label { font-weight: 700; color: var(--accent); font-size: 0.88rem; }
.def-text { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6; }

.what-section { margin-bottom: 14px; }
.what-header { font-weight: 700; color: var(--text-primary); margin-bottom: 8px; font-size: 0.92rem; padding: 8px 12px; background: var(--accent-light); border-radius: 6px; }
.evidence-list { list-style: none; padding: 0; counter-reset: cite-counter; }
.evidence-list li { padding: 12px; margin-bottom: 8px; background: #f9fafb; border-radius: 8px; border-left: 3px solid #5b6cff; counter-increment: cite-counter; position: relative; padding-left: 38px; }
.evidence-list li::before { content: "[" counter(cite-counter) "]"; position: absolute; left: 12px; top: 12px; font-family: "SF Mono", Consolas, monospace; color: var(--accent); font-weight: 700; font-size: 0.85rem; }
.evidence-list li:last-child { margin-bottom: 0; }
.cite-title { font-weight: 600; color: var(--text-primary); margin-bottom: 4px; font-size: 0.95rem; }
.cite-meta { font-size: 0.82rem; color: var(--text-muted); margin-bottom: 4px; }
.cite-meta code { background: var(--accent-light); color: var(--accent); padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-family: "SF Mono", Consolas, monospace; }
.cite-note { font-size: 0.88rem; color: var(--text-secondary); line-height: 1.6; margin-top: 6px; padding: 8px 12px; background: white; border-radius: 6px; }

.metrics-block { display: grid; gap: 8px; }
.metric-item { padding: 10px 14px; background: linear-gradient(135deg, #fefce8, #fef9c3); border-radius: 8px; border-left: 3px solid #eab308; font-size: 0.9rem; }
.metric-name { display: block; font-weight: 700; color: #713f12; margin-bottom: 4px; }
.metric-value { display: inline-block; font-weight: 700; color: #92400e; font-variant-numeric: tabular-nums; margin-right: 8px; font-size: 1rem; }
.metric-baseline { display: block; color: #78350f; font-size: 0.85rem; margin-top: 4px; padding-left: 8px; border-left: 2px solid #fde68a; }
.metric-source { display: block; color: #78350f; font-size: 0.82rem; margin-top: 4px; opacity: 0.85; }

.oss-summary { padding: 14px; background: linear-gradient(135deg, #f0f9ff, #e0f2fe); border-radius: 8px; font-size: 0.9rem; line-height: 1.7; color: #0c4a6e; }
.oss-summary > div { margin-bottom: 8px; }
.oss-caveat { padding: 10px 14px; background: white; border-radius: 6px; border: 1px dashed #bae6fd; margin-top: 8px; }
.oss-repos-list { margin-top: 8px; padding: 10px 14px; background: white; border-radius: 6px; }
.oss-repos-list ul { margin-top: 6px; padding-left: 20px; }
.oss-repos-list code { background: #f0f9ff; color: #0369a1; padding: 2px 8px; border-radius: 4px; font-size: 0.82rem; font-family: "SF Mono", Consolas, monospace; }
.empty-note { padding: 14px; background: #fef3c7; color: #78350f; border-radius: 8px; font-size: 0.9rem; border-left: 3px solid #f59e0b; }

.synthesis-block { padding: 14px; background: linear-gradient(135deg, #fafbff, #f7f8fc); border-radius: 8px; }
.synth-header { font-weight: 700; color: var(--text-primary); margin-bottom: 10px; font-size: 0.92rem; }
.synth-body { font-size: 0.92rem; line-height: 1.7; color: var(--text-secondary); margin-bottom: 10px; }
.synth-score-text { padding: 10px 12px; background: white; border-radius: 6px; border-left: 3px solid #8b5cf6; font-size: 0.85rem; line-height: 1.6; color: var(--text-secondary); font-family: "SF Mono", Consolas, monospace; white-space: pre-wrap; }

.process-block { padding: 14px; background: linear-gradient(135deg, #f9fafb, #f3f4f6); border-radius: 8px; }
.proc-header { font-weight: 700; color: var(--text-primary); margin-bottom: 10px; font-size: 0.92rem; }
.proc-grid { display: grid; gap: 6px; margin-bottom: 12px; font-size: 0.88rem; color: var(--text-secondary); }
.proc-grid > div { padding: 8px 12px; background: white; border-radius: 6px; }
.proc-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; margin-bottom: 10px; }
.proc-table th { background: var(--accent-light); color: var(--accent); padding: 8px 12px; text-align: left; font-weight: 700; border-radius: 4px 4px 0 0; }
.proc-table td { padding: 8px 12px; background: white; border-bottom: 1px solid var(--border); }
.proc-table tbody tr:last-child td { border-bottom: none; }
.proc-table tbody tr:hover { background: #f9fafb; }
.proc-score-reason { padding: 10px 12px; background: white; border-radius: 6px; font-size: 0.85rem; color: var(--text-secondary); border-left: 3px solid #8b5cf6; }
.proc-score-reason code { font-family: "SF Mono", Consolas, monospace; font-size: 0.82rem; color: var(--text-secondary); display: block; margin-top: 4px; white-space: pre-wrap; }

.conclusion-block { padding: 14px; background: linear-gradient(135deg, #ecfdf5, #d1fae5); border-radius: 8px; border: 1px solid #6ee7b7; }
.concl-header { font-weight: 700; color: #065f46; margin-bottom: 10px; font-size: 1rem; }
.concl-strength, .concl-weak { font-size: 0.9rem; line-height: 1.6; margin-bottom: 6px; padding: 6px 10px; background: white; border-radius: 6px; }
.concl-strength strong { color: #065f46; }
.concl-weak strong { color: #92400e; }
.concl-rationale { font-size: 0.88rem; color: var(--text-secondary); padding: 10px 12px; background: white; border-radius: 6px; margin: 8px 0; line-height: 1.6; border-left: 3px solid #8b5cf6; }
.concl-rationale strong { color: #6b21a8; }
.concl-verdict { padding: 12px 14px; background: linear-gradient(135deg, #5b6cff, #6366f1); color: white; border-radius: 8px; font-weight: 600; font-size: 0.95rem; line-height: 1.6; margin-top: 10px; }

.score-details { margin-bottom: 16px; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
.score-details > summary { padding: 12px 16px; background: linear-gradient(135deg, #f9fafb, #f3f4f6); cursor: pointer; font-weight: 600; color: var(--text-primary); user-select: none; font-size: 0.95rem; }
.score-breakdown { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; padding: 16px; background: white; }
.score-pill { background: linear-gradient(135deg, #f7f8fc, #ffffff); border: 1px solid var(--border); border-radius: 10px; padding: 12px 16px; text-align: center; transition: transform 0.15s; }
.score-pill:hover { transform: translateY(-1px); border-color: var(--accent); }
.score-pill .axis-label { display: block; font-size: 0.78rem; color: var(--text-muted); margin-bottom: 4px; }
.score-pill .axis-value { display: block; font-size: 1.3rem; font-weight: 700; color: var(--accent); font-variant-numeric: tabular-nums; }
.score-reasons { padding: 0 16px 14px; background: white; }
.reason-item { padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 0.9rem; color: var(--text-secondary); line-height: 1.6; }
.reason-item:last-child { border-bottom: none; }
.reason-item strong { color: var(--text-primary); }
.formula { padding: 10px 16px 14px; background: #f9fafb; border-top: 1px solid var(--border); font-family: "SF Mono", Consolas, monospace; font-size: 0.82rem; color: var(--text-muted); }

.sources { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 14px; border-top: 1px solid var(--border); }
.source-btn { display: inline-block; padding: 6px 14px; background: linear-gradient(135deg, #5b6cff, #6366f1); color: white; text-decoration: none; border-radius: 8px; font-size: 0.82rem; font-weight: 500; transition: transform 0.15s, box-shadow 0.15s; }
.source-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 10px rgba(91,108,255,0.3); }
footer { text-align: center; padding: 30px 20px; color: var(--text-muted); font-size: 0.88rem; border-top: 1px solid var(--border); margin-top: 40px; }
footer code { background: var(--accent-light); padding: 2px 6px; border-radius: 4px; font-size: 0.85rem; }

@media (max-width: 768px) {
    header.page-header { padding: 40px 18px 30px; }
    .project-card { padding: 20px; }
    .score-breakdown { grid-template-columns: repeat(2, 1fr); }
    .w5h1h-grid { grid-template-columns: 1fr; }
    .w5h1h-item:nth-child(2n) { border-right: 1px solid var(--border); }
    .w5h1h-item.w-why, .w5h1h-item.w-how { grid-column: 1; }
    .def-row { grid-template-columns: 1fr; }
    .arg-step { flex-direction: column; gap: 10px; }
}
`;

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>LLM Agent Efficiency & Accuracy — Ranking v4</title>
<style>${css}</style>
</head>
<body>
<header class="page-header">
    <h1>LLM Agent Efficiency &amp; Accuracy Mindmap</h1>
    <p class="subtitle">${sorted.length}개 프로젝트 · Rubric v2.2 · 근거·논증 체계 5단계 (정의→내용→종합→과정→결론) 적용</p>
    <div class="tier-chips">
        <span class="tier-chip">Tier S (85+) <span class="count">${tierCounts.S}</span></span>
        <span class="tier-chip">Tier A (70-84) <span class="count">${tierCounts.A}</span></span>
        <span class="tier-chip">Tier B (55-69) <span class="count">${tierCounts.B}</span></span>
    </div>
</header>

<main>
<section id="ranking">
${cardHtml}
</section>
</main>

<footer>
    <p>Generated 2026-09-03 · Rubric v2.2 · ${sorted.length} 프로젝트 · 근거·논증 5단계 체계</p>
    <p>Plan: <code>.omo/plans/research-rerun-and-rerank.md</code></p>
</footer>
</body>
</html>`;

const outPath = '<REPO_ROOT>\\research\\llm-agent-efficiency-accuracy-mindmap-ranking.html';
fs.writeFileSync(outPath, html, { encoding: 'utf8' });
console.log(`Written: ${outPath}`);
console.log(`Size: ${Buffer.byteLength(html, 'utf8')} bytes`);
console.log(`Cards: ${sorted.length}`);
console.log(`Korean chars: ${(html.match(/[\uAC00-\uD7AF]/g) || []).length}`);
console.log(`English chars: ${(html.match(/[A-Za-z]/g) || []).length}`);