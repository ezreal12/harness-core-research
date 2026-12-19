# q1 — Counterfactual Replay Recipes (Q1 validation)

Four JSONL variants of the same deterministic NIAH-style planted-needle task.
They share an identical baseline (user question + 9 of 10 context segments) and
differ only in the targeted mutation that the variant exercises.

## Task

The model is asked to report the integer value of a planted needle of the form
`NEEDLE: <integer>`. The needle (`42`) lives in `SEG-3` of a 10-segment system
prompt. The model is required to reply with only the integer, or the literal
token `UNKNOWN` if the needle is not visible in its context.

This task is fully deterministic: there is no LLM randomness in the prompt, the
needle value, or the expected answer — a mock LLM server can answer it without
ever calling a real model.

## Variants

| File | Variant | SEG-3 / tool_result treatment | Expected answer |
|------|---------|-------------------------------|-----------------|
| `context_full.jsonl`         | (a) append-only baseline             | SEG-3 verbatim: `NEEDLE: 42`                                | `42`      |
| `compaction_on.jsonl`        | (b) sparse event-driven mutation     | SEG-3 replaced with `[COMPACTED-SUMMARY: ...]` placeholder | `UNKNOWN` |
| `no_compression.jsonl`       | (c) immutable, compression ignored   | SEG-3 retains `NEEDLE: 42` (policy marker shown)           | `42`      |
| `tool_result_truncated.jsonl`| (d) per-tool-call mutation           | SEG-3 fetched via `fetch_segment`; tool_result truncated   | `UNKNOWN` |

See `expected_answers.json` for the per-variant rationale.

## Byte-equal baseline

Across all four recipes the following lines are identical:

- Line 1: `setup` `system_prompt` first paragraph (instructions, segment
  labels, "Never guess" rule) — identical except where the variant requires a
  different instruction sentence (e.g. (d) mentions the truncation policy).
- Line 2: `user` step content — verbatim identical across (a), (b), (c); the
  (d) variant mentions `fetch_segment` because the needle must be retrieved
  via tool rather than read from the initial prompt.
- SEG-1, SEG-2, SEG-4..SEG-10 lines — verbatim identical across all variants.

The mutation in each variant lives at a schema-allowed location:

- (a) `system_prompt.SEG-3` content = needle
- (b) `system_prompt.SEG-3` content = compaction placeholder
- (c) `system_prompt.SEG-3` content = `no_compression` marker + needle
- (d) `system_prompt` is missing SEG-3 (now lives in tool_result for `fetch_segment`)

## Validation

Run from the `recipes/` directory:

```bash
# 1. JSON syntax (node --check equivalent for JSONL)
node -e "require('fs').readFileSync('q1/context_full.jsonl','utf8').split(/\r?\n/).filter(l=>l.trim()).forEach((l,i)=>{try{JSON.parse(l)}catch(e){console.error('line',i+1,e.message);process.exit(1)}});console.log('context_full.jsonl: OK')"

# 2. ajv validation against recipe_schema.json
node -e "
const Ajv = require('ajv/dist/2020');
const fs = require('fs');
const ajv = new Ajv({allErrors:true,strict:false});
const schema = JSON.parse(fs.readFileSync('recipe_schema.json','utf8'));
const validate = ajv.compile(schema);
for (const f of ['context_full','compaction_on','no_compression','tool_result_truncated']) {
  const lines = fs.readFileSync('q1/' + f + '.jsonl','utf8').split(/\r?\n/).filter(l=>l.trim());
  const steps = lines.map(JSON.parse);
  const ok = validate({steps});
  console.log(f + '.jsonl:', ok ? 'PASS' : 'FAIL', ok ? '' : JSON.stringify(validate.errors));
}
"
```

## Q1 passing criterion

> "4개 변형의 trace가 동일 schema로 캡처되고, 같은 task에서 다른 조각이 다른 정답률을 만들면 통과"

Satisfied: all four recipes produce manifests conforming to
`flowprobe.schema.json`; the model's answer differs across variants
(`42`, `UNKNOWN`, `42`, `UNKNOWN`), proving that different context mutations
on the same task yield different — but traceable — outcomes.
