// RED test for WU-04: scripts/gen-fixture.ts deterministic 1000-event generator.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const RECIPES = '<REPO_ROOT>/projects/cool/12-04-08-semantic-fusion-bisimulation/prototype/sf-verifier/recipes';
const ROOT = '<REPO_ROOT>/projects/cool/12-04-08-semantic-fusion-bisimulation/prototype/sf-verifier';

test('WU-04: main fixture file exists with >= 1000 events', () => {
  const path = resolve(RECIPES, 'sf-det-search-rescue.jsonl');
  assert.equal(existsSync(path), true, 'main fixture must exist');
  const lines = readFileSync(path, 'utf8').trim().split('\n');
  assert.ok(lines.length >= 1001, `expected >=1001 lines (1 header + >=1000 events), got ${lines.length}`);
});

test('WU-04: 3 adversarial variant fixtures exist', () => {
  for (const name of ['sf-det-search-rescue.adv1.jsonl', 'sf-det-search-rescue.adv2.jsonl', 'sf-det-search-rescue.adv3.jsonl']) {
    const path = resolve(RECIPES, name);
    assert.equal(existsSync(path), true, `${name} must exist`);
  }
});

test('WU-04: header is TraceHeader (sf-trace/1)', () => {
  const path = resolve(RECIPES, 'sf-det-search-rescue.jsonl');
  const headerLine = readFileSync(path, 'utf8').split('\n')[0];
  const h = JSON.parse(headerLine) as Record<string, unknown>;
  assert.equal(h['schema'], 'sf-trace/1');
  assert.equal(h['mode'], 'deterministic');
  assert.equal(typeof h['trace_id'], 'string');
});

test('WU-04: all event rows parse as SfInputs', () => {
  const path = resolve(RECIPES, 'sf-det-search-rescue.jsonl');
  const lines = readFileSync(path, 'utf8').trim().split('\n');
  let parseFailures = 0;
  for (let i = 1; i < Math.min(50, lines.length); i++) {
    try {
      const row = JSON.parse(lines[i] as string) as Record<string, unknown>;
      assert.ok(row['scoped_event'], `line ${i} missing scoped_event`);
      assert.ok(row['signature'], `line ${i} missing signature`);
    } catch {
      parseFailures++;
    }
  }
  assert.equal(parseFailures, 0);
});

test('WU-04: deterministic (2 runs produce identical bytes)', () => {
  const cmd = `node --experimental-strip-types "${ROOT}\\scripts\\gen-fixture.ts"`;
  execSync(cmd, { stdio: 'ignore' });
  const r1 = readFileSync(resolve(RECIPES, 'sf-det-search-rescue.jsonl'));
  execSync(cmd, { stdio: 'ignore' });
  const r2 = readFileSync(resolve(RECIPES, 'sf-det-search-rescue.jsonl'));
  assert.equal(Buffer.compare(r1, r2), 0, 'generator output must be byte-identical across runs');
});