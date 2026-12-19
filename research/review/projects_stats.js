const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');

const boilerplate = [
    { name: 'DSPy/MIPROv2.*LangGraph.*OpenAI Agents SDK.*partial', pat: /DSPy\/MIPROv2.*LangGraph.*OpenAI Agents SDK.*partial/ },
    { name: '완전한 표준 부재', pat: /완전한 표준 부재/ },
    { name: '본 프로젝트 README', pat: /본 프로젝트 README/ },
    { name: '안전성.*비용.*품질.*동시.*보존', pat: /안전성.*비용.*품질.*동시.*보존/ },
    { name: 'cross-harness 적용 가능성', pat: /cross-harness 적용 가능성/ },
    { name: 'Pi/Hermes 두 baseline', pat: /Pi\/Hermes 두 baseline/ },
    { name: 'OSS 검증 결과', pat: /OSS 검증 결과/ },
    { name: '트렌드 요약', pat: /트렌드 요약/ },
    { name: 'MCP란', pat: /MCP란/ },
    { name: 'Func Calling', pat: /Func Calling/ },
    { name: 'LangMem', pat: /LangMem/ }
];

const counts = {};
for (const b of boilerplate) {
    const m = html.match(new RegExp(b.pat.source, b.pat.flags + 'g'));
    counts[b.name] = m ? m.length : 0;
}
console.log('Boilerplate counts in projects.html:');
for (const k of Object.keys(counts)) console.log('  ' + k + ': ' + counts[k]);

// Total <details> blocks
const details = (html.match(/<details>/g) || []).length;
console.log('Total <details> blocks:', details);

// Total subtopic-detail blocks
const subtopics = (html.match(/<div class="subtopic-detail">/g) || []).length;
console.log('Total subtopic-detail blocks:', subtopics);

// Total category-group
const cat = (html.match(/<li class="category-group">/g) || []).length;
console.log('Total category-group:', cat);