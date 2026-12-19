const fs = require('fs');
const text = fs.readFileSync('<REPO_ROOT>/research/llm-agent-efficiency-accuracy-mindmap-ranking.html', 'utf8');
const phrases = [
    'MCP란?',
    'Func Calling이란?',
    '본 프로젝트 README',
    '완전한 표준 부재',
    'DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공',
    'cross-harness 적용 가능성',
    'Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지'
];
for (const p of phrases) {
    const re = new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const count = (text.match(re) || []).length;
    console.log(p + ': ' + count);
}