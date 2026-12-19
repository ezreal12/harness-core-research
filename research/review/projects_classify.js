const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');

// Parse subtopic-detail blocks
const subPattern = /<div class="subtopic-detail">([\s\S]*?)<\/div>/g;
const subs = [];
let m;
while ((m = subPattern.exec(html)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, '').trim();
    if (text.length > 10) subs.push(text);
}
console.log('Total subtopic blocks:', subs.length);

// Classify each subtopic
function classify(s) {
    if (s.length < 30) return 'X'; // too short
    const hasQuant = /\d+\s*%|\d+\s*배|\d+\s*회|\d+\s*-\d+%|\d+\s*ms|\d+\s*token/i.test(s);
    const hasCitation = /(arXiv|ICLR|ACL|NeurIPS|EMNLP|NAACL|arxiv\.org|\d{4}\.\d{5})/i.test(s);
    const hasOSSGap = /OSS.*부재|부재|없음|missing|gap/i.test(s);
    const hasBoilerplate = /DSPy\/MIPROv2.*LangGraph.*OpenAI Agents SDK|완전한 표준 부재|본 프로젝트 README|안전성.*비용.*품질.*동시.*보존|cross-harness 적용 가능성|partial 수준만 제공/i.test(s);

    if (hasBoilerplate && s.length < 250) return 'D'; // pure boilerplate
    if (hasBoilerplate) return 'C';
    if (hasQuant && hasCitation) return 'A';
    if (hasCitation || hasOSSGap) return 'B';
    return 'D';
}

const stats = { A: 0, B: 0, C: 0, D: 0, X: 0 };
const examplesByGrade = { A: [], B: [], C: [], D: [], X: [] };

for (const s of subs) {
    const g = classify(s);
    stats[g]++;
    if (examplesByGrade[g].length < 10) {
        examplesByGrade[g].push(s.slice(0, 250));
    }
}

console.log('Subtopic quality:');
for (const k of Object.keys(stats)) console.log('  ' + k + ': ' + stats[k]);

fs.writeFileSync(process.argv[3], JSON.stringify({ stats, examplesByGrade, total: subs.length }, null, 2));