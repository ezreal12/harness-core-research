# Aider — GPT code editing benchmarks

- URL: https://www.aider.chat/docs/benchmarks.html
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2023-2024 (with continuous updates)
- license: unknown (Apache-2.0 for aider repo)
- axis: 10

## Key facts
- Benchmark is based on **133 practice exercises from the Exercism python repository**
- Each exercise includes: instructions (markdown), stub python code, unit tests
- Goal: read instructions, implement function/class skeletons, pass unit tests
- Evaluator: Aider runs unit tests after each model attempt; allows one "second chance" with test error output

## Findings (from blog)
- "Plain text edit formats worked best" — whole-file markdown edit format most reliable
- "Function calls performed worse" — OpenAI function-calling API underperformed plain text for edits
- "The new June GPT-3.5 models did a bit worse than the old June model"
- "GPT-4 does better than GPT-3.5"

## Methodology observations
- Quote: "**It's beneficial to minimize the 'cognitive overhead' of formatting the response**, allowing GPT to concentrate on the coding task at hand."
- Quote: "Using more complex output formats with GPT seems to cause two issues: It makes GPT write worse code. ... It reduces GPT's adherence to the output format..."
- "The OpenAI chat APIs are not deterministic, even at `temperature=0`. The same identical request will produce multiple distinct responses..."

## Why important for axis 10
- Aider benchmark is a **practical, harness-level eval** — measures the end-to-end loop, not just model output
- Tests **four edit formats** → reveals how output format affects measured capability (a context-shape effect)
- Documents **non-determinism even at temperature=0** — major reproducibility warning for all benchmarks
- Aider LLM leaderboard publishes scores against multiple coding benchmarks → couples benchmark selection with harness-design
