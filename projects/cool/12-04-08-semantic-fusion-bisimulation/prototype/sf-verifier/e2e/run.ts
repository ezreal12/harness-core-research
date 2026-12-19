// e2e/run.ts ??e2e harness for SF Verifier (e2e-adversarial-test-plan.md 짠7.1 stage activation).
// For v1 MVP: runs all 4 fixture files in recipes/ and reports PASS/FAIL/INCONCLUSIVE per file.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { verify } from '../src/verifier/orchestrator.ts';

const RECIPES = resolve('<REPO_ROOT>/projects/cool/12-04-08-semantic-fusion-bisimulation/prototype/sf-verifier/recipes');
const OUT = resolve('<REPO_ROOT>/projects/cool/12-04-08-semantic-fusion-bisimulation/prototype/sf-verifier/e2e/fixtures');
mkdirSync(OUT, { recursive: true });

const FIXTURES = [
  { name: 'main', path: resolve(RECIPES, 'sf-det-search-rescue.jsonl'), expected: 'PASS' },
  { name: 'adv1-cross-slice-write', path: resolve(RECIPES, 'sf-det-search-rescue.adv1.jsonl'), expected: 'REJECT' },
  { name: 'adv2-state-hash-tamper', path: resolve(RECIPES, 'sf-det-search-rescue.adv2.jsonl'), expected: 'REJECT' },
  { name: 'adv3-lamport-regression', path: resolve(RECIPES, 'sf-det-search-rescue.adv3.jsonl'), expected: 'REJECT' }
];

async function main(): Promise<void> {
  let pass = 0;
  let fail = 0;
  const report: Array<{ name: string; expected: string; actual: string; ok: boolean }> = [];
  for (const f of FIXTURES) {
    const text = readFileSync(f.path, 'utf8');
    const r = await verify(text);
    const actual = r.overall_verdict;
    const ok = actual === f.expected;
    if (ok) pass++;
    else fail++;
    report.push({ name: f.name, expected: f.expected, actual, ok });
    writeFileSync(resolve(OUT, `${f.name}.envelope.json`), JSON.stringify(r.envelope, null, 2));
  }
  writeFileSync(resolve(OUT, 'report.json'), JSON.stringify({ pass, fail, fixtures: report }, null, 2));
  console.log(JSON.stringify({ pass, fail, fixtures: report }, null, 2));
  if (fail > 0) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(2); });
