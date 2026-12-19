# HumanEval — raw snapshot

- URL: https://github.com/openai/human-eval
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2021 (paper), repo stable
- license: MIT
- axis: 10

## Key facts
- Paper: Chen et al., "Evaluating Large Language Models Trained on Code" (arXiv:2107.03374)
- 164 hand-written programming problems
- Each problem has: function signature + docstring → model completes function body
- Evaluation: **pass@k** with k samples per problem (default 200 samples); k=1,10,100 commonly reported
- Method: execute generated code against hidden test cases
- Important caveat: "This program exists to run untrusted model-generated code. Users are strongly encouraged not to do so outside of a robust security sandbox."
- Execution call is deliberately commented out in `execution.py` — users must explicitly acknowledge before running

## Standard format
- JSONL output: `{"task_id": "...", "completion": "..."}`
- Example invocation: `evaluate_functional_correctness samples.jsonl`
- Output: `{'pass@1': ..., 'pass@10': ..., 'pass@100': ...}`

## Importance for this axis
- HumanEval establishes the **canonical evaluation pipeline** for code-completion benchmarks: deterministic test execution, pass@k estimator, JSONL output schema
- Subsequent code benchmarks (MBPP, HumanEval+, LiveCodeBench, SWE-bench, SWE-bench Verified) all built on this template
- "HumanEval for agents" extension (LiveCodeBench, SWE-bench, etc.) moves from function completion → repository-level issues

## Adjacent
- HumanEval+ — extends with more tests; reduces false positives (Liu et al., 2023)
- MBPP — similar format, 974 problems
- LiveCodeBench — contamination-free; collects new problems over time
