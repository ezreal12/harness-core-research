# SWE-agent/SWE-agent — GitHub Repository

- URL: https://github.com/SWE-agent/SWE-agent
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: MIT (LICENSE file)
- axis: 01-harness-implementations

## Summary

SWE-agent is "SWE-agent takes a GitHub issue and tries to automatically fix it, using your LM of choice." Published at NeurIPS 2024 (arXiv 2405.15793). Built by Princeton NLP + Stanford researchers (John Yang, Carlos E. Jimenez, Ofir Press's group).

The README explicitly notes that **most development effort has moved to `mini-swe-agent`** (100 lines of Python, matches SWE-agent performance). The full SWE-agent has a "configurable & fully documented" approach governed by a single yaml file.

Related projects in the same group:
- mini-SWE-agent — minimal version
- SWE-ReX — runtime/sandbox
- SWE-bench — benchmark
- SWE-smith — training data
- sb-cli — CLI for SWE-bench

## Architecture signals

- **"Agent-Computer Interfaces"** is the paper title — explicitly positions the ACIs (tools + observation formatting + history summarization) as the variable that makes agents work better.
- **Configurable via yaml** — the harness is parameterized by yaml, including the tool set and observation processing.
- **Trajectories saved** in `trajectories/` — every agent run is recorded for analysis.
- **EnIGMA mode** (cybersecurity) — same harness, different domain (CTF challenges).
- **Configs in `config/`** — separate yaml for different tool sets.

## Notable for axis 01

- The SWE-agent paper's key finding: "Agent-Computer Interfaces Enable Automated Software Engineering." ACIs = the surface that decides:
  - What tools the LLM sees (tool definitions).
  - How tool output is formatted (observation processing — token truncation, line selection).
  - How history is summarized.
- This is **the most explicit published statement** of what axis 01 cares about. The paper quantifies that the ACI design matters more than the model choice.
- "Trajectories" = observability hooks → cross-axis to axis 03.

## Scale
20.1k stars, 2.2k forks, 2,182 commits.

## Next targets
1. https://swe-agent.com/latest/ — the docs site
2. arXiv 2405.15793 (paper)
3. https://github.com/SWE-agent/mini-swe-agent — for the minimal harness variation