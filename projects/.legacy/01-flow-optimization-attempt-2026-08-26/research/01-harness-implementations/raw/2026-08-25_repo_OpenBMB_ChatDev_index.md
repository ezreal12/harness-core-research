# OpenBMB/ChatDev — GitHub Repository

- URL: https://github.com/OpenBMB/ChatDev
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0 (LICENSE file)
- axis: 01-harness-implementations

## Summary

ChatDev is "a Zero-Code Multi-Agent Platform for Developing Everything." It evolved from ChatDev 1.0 (the original Virtual Software Company, still on `chatdev1.0` branch) to ChatDev 2.0 / DevAll (current main branch, released Jan 7, 2026) — a YAML-driven multi-agent orchestration platform.

Key papers and techniques:
- **ChatDev** (arXiv 2307.07924, Jul 2023) — original communicative agent chain.
- **Experiential Co-Learning** (arXiv 2312.17025, Dec 2023) — experience acquisition/propagation/elimination.
- **MacNet** (arXiv 2406.07155, Jun 2024) — DAG topology multi-agent collaboration networks, "supports more than a thousand agents without exceeding context limits."
- **iAgents** (arXiv 2406.14928, Jun 2024) — Information-asymmetric multi-agent collaboration.
- **Puppeteer** (arXiv 2505.19591, May 2025) — learnable orchestrator via RL, NeurIPS 2025.

## Architecture signals

- **YAML-defined workflows**: `yaml_instance/` and `yaml_template/` directories hold declarative workflow definitions. Each workflow composes agents via DAG with explicit context flows.
- **Web Console with visual canvas** — nodes have parameters, context flows are explicit.
- **PyPI package `chatdev`** — packaged as a library.
- **"Memory" is a first-class module** — see `docs/user_guide/en/modules/memory.md`.
- **"Tooling" is a first-class module** — `docs/user_guide/en/modules/tooling/index.md`.
- **OpenClaw integration** — integrates with the OpenClaw agent platform.
- **WareHouse/** — output artifacts (generated projects) are stored there, separate from the runtime.
- **`--config "incremental" --path "[source]"`** — incremental development on existing codebases.

## Notable for axis 01

- The **"context flows" terminology** in the YAML workflow is significant — context is a typed edge in a DAG.
- **Memory module is first-class** with its own docs page → likely a customizable memory backend.
- **MacNet and Puppeteer papers** directly address context-size scaling, which is axis 01-relevant.
- The platform's "zero-code" framing means non-developers compose multi-agent flows — this is a user-facing analog of what a code-only harness does internally.

## Scale
34.1k stars, 4.3k forks, 205 commits (recent rewrite — likely a fresh repo structure).

## Next targets
1. `docs/user_guide/en/modules/memory.md` — memory module architecture
2. `yaml_instance/` example YAML files — show how context flows are declared