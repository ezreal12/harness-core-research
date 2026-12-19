// Verify HTML well-formedness using simple parser
const fs = require('fs');
const text = fs.readFileSync('<REPO_ROOT>/research/llm-agent-efficiency-accuracy-mindmap-ranking.html', 'utf8');

// Count opening/closing tags for key elements
function countOpenClose(tag) {
    const open = (text.match(new RegExp('<' + tag + '\\b[^>]*>', 'g')) || []).length;
    const close = (text.match(new RegExp('</' + tag + '>', 'g')) || []).length;
    return { open, close, balanced: open === close };
}

for (const tag of ['html', 'head', 'body', 'main', 'article', 'section', 'details', 'div', 'span', 'p', 'h1', 'h2', 'h3', 'dl', 'dt', 'dd']) {
    console.log(tag, countOpenClose(tag));
}

// Check for unclosed article
const lastArticleEnd = text.lastIndexOf('</article>');
const lastArticleStart = text.lastIndexOf('<article');
console.log('Last article start/end distance:', lastArticleEnd - lastArticleStart);

// Check tier badges vs tier colors
const tierS = (text.match(/tier-S-/g) || []).length;
const tierA = (text.match(/tier-A-/g) || []).length;
const tierB = (text.match(/tier-B-/g) || []).length;
console.log('tier-S- count:', tierS, '(should be 25)');
console.log('tier-A- count:', tierA, '(should be 61)');
console.log('tier-B- count:', tierB, '(should be 28)');

// Glossary check
const glossarySection = text.indexOf('id="glossary"');
console.log('Glossary at:', glossarySection);
const detailsOpen = (text.match(/<details open>/g) || []).length;
console.log('Details open:', detailsOpen);

// Why matters count
const whyCount = (text.match(/왜 중요한가/g) || []).length;
console.log('왜 중요한가 count:', whyCount);