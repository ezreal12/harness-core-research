const fs = require('fs');
const path = '<REPO_ROOT>/research/trend-research';
const lookup = {};
for (let cat=1; cat<=16; cat++) {
  const cn = String(cat).padStart(2,'0');
  const f = path + '/_librarian_cat' + cn + '.json';
  if (!fs.existsSync(f)) continue;
  const obj = JSON.parse(fs.readFileSync(f,'utf8'));
  for (const p of (obj.projects||[])) {
    const k = cn + '_' + p.idea_idx;
    lookup[k] = p;
  }
}
const projArr = JSON.parse(fs.readFileSync(path + '/_projects_114.json','utf8'));
const metaLookup = {};
for (const p of projArr) metaLookup[p.Cat + '_' + p.IdeaIdx] = p;
const scores = JSON.parse(fs.readFileSync(path + '/_scores_v2.json','utf8'));

const all = [];
for (const s of scores) {
  const k = s.cat + '_' + s.idea_idx;
  const lib = lookup[k];
  const meta = metaLookup[k];
  const text = (lib && lib.rationale_v2) || (lib && lib.user_impact_mechanism) || (meta && meta.DefinitionClean) || '';
  if (text) all.push(text);
}
const allText = all.join('\n');
fs.writeFileSync(path + '/_all_rationales.txt', allText);
console.log('Total rationale chars:', allText.length);
console.log('Projects with text:', all.length);

const terms = ['arXiv','DSPy','MIPROv2','GEPA','MAST','PAE','FAccT','ICLR','ICML','ACL','EMNLP','NeurIPS','METR','GPT-4o','GSM8K','MATH','HumanEval','MBPP','HotpotQA','tau-bench','BIRD','MCP','OpenAI','Anthropic','LangGraph','LangChain','LangMem','Letta','mem0','AutoGen','MetaGPT','ChatDev','Inspect AI','Reflexion','ExpeL','WebRL','ReAct','Chain-of-Thought','CoT','ToT','TraceGrant','TANGLE','IN3','URS','VitaBench','wGraph','GraphFlow','SGA-MCTS','SAT-Graph','AFlow','PromptAgent','APE','LLM-as-a-Judge','Trace Integrity','CAIT','ASPI','TextGrad','ADAS','OTel','OpenTelemetry','bisimulation','Nash equilibrium','metacognition','MSV','inverse scaling','AgentDojo','SWE-bench','TheAgentCompany','OSWorld','MLE-bench','DiscoverLLM','DSBench','LENS','ReqBrain','TopoDIM','pressure-field','GxP-Agent','JCR','DG-JKR','INV-15','Agent Forest','Aegean','DarkForest','Quanta','Courchaine','Discover vs Ask','MSV','NSD','PoC','IBM','arXiv:'];
const freq = {};
for (const t of terms) {
  const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  const m = allText.match(re);
  if (m) freq[t] = m.length;
}
const sorted = Object.entries(freq).sort((a,b) => b[1] - a[1]);
console.log('Top terms:');
sorted.forEach(([t,c]) => console.log('  ' + t + ': ' + c));