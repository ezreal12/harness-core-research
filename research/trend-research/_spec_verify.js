const buf = require('fs').readFileSync('<REPO_ROOT>/research/llm-agent-efficiency-accuracy-mindmap-ranking.html');
const text = buf.toString('utf8');
const checks = {
    bom: !(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF),
    size: buf.length,
    cards: (text.match(/article class="project-card/g) || []).length,
    korean: (text.match(/[\uAC00-\uD7AF]/g) || []).length
};
const phrases = ['MCP란?', 'Func Calling란?', '본 프로젝트 README', '완전한 표준 부재', 'DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공', 'cross-harness 적용 가능성', 'Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지'];
checks.boilerplate = phrases.reduce((s, p) => s + ((text.match(new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length), 0);
console.log(JSON.stringify(checks));