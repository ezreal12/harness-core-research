# OpenAI Evals — raw snapshot

- URL: https://github.com/openai/evals
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2023-2026 (initial release Jan 2023, ongoing maintenance)
- license: MIT
- axis: 10

## Key facts
- "Evals provide a framework for evaluating large language models (LLMs) or systems built using LLMs."
- "We offer an existing registry of evals to test different dimensions of OpenAI models and the ability to write your own custom evals for use cases you care about."
- "You can also use your data to build private evals which represent the common LLMs patterns in your workflow without exposing any of that data publicly."
- Has a corresponding Dashboard product (https://platform.openai.com/docs/guides/evals)

## Setup & runtime
- Python 3.9+ required
- Registry is stored via Git-LFS
- Optional Snowflake logging: `SNOWFLAKE_ACCOUNT`, `SNOWFLAKE_DATABASE`, etc.
- "We are currently not accepting evals with custom code! While we ask you to not submit such evals at the moment, you can still submit **model-graded evals with custom model-graded YAML files**."

## Eval structure
- YAML-defined evals (no code required)
- Optional completion-function protocol for prompt chains or tool-using agents
- Eval templates: basic, model-graded, custom (the latter no longer accepted in OSS registry)

## Statistics
- 19.2k stars, 3.1k forks, 691 commits
- 165 open issues, 158 PRs (suggests active maintenance but not rapid evolution)

## Importance
- Established the **registry pattern** for community-contributed evals
- YAML-based configuration lowers the bar to creating an eval
- Inspired AlpacaEval, MMLU-pro, HELM, etc.
- Original launch (Jan 2023) shifted industry from "leaderboard" to "registry of evals" — anyone can submit
