# AgentBench — raw snapshot

- URL: https://github.com/THUDM/AgentBench
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2023-2025 (ICLR 2024)
- license: Apache-2.0
- axis: 10
- project: AgentBench: A Comprehensive Benchmark to Evaluate LLMs as Agents (ICLR'24)

## Key facts
- Paper: arXiv:2308.03688
- "AgentBench is the first benchmark designed to evaluate LLM-as-Agent across a diverse spectrum of different environments. It encompasses 8 distinct environments..."
- 8 environments:
  - 5 fresh: Operating System (OS), Database (DB), Knowledge Graph (KG), Digital Card Game (DCG), Lateral Thinking Puzzles (LTP)
  - 3 recompiled: House-Holding (ALFWorld), Web Shopping (WebShop), Web Browsing (Mind2Web)
- **2025-10-10 release: AgentBench FC (Function Calling)** integrated with AgentRL; containerized version of 5 tasks (alfworld, dbbench, knowledgegraph, os_interaction, webshop)
- Unit of evaluation: **multi-turn interaction** ("LLMs to generate around 4k and 13k times respectively" in dev/test splits)
- Per-task scoring rules (task-specific success rates), aggregated into overall AgentBench score
- VisualAgentBench (Aug 2024): separate repo for LMM (visual) agents

## Quotes
- "AgentBench is the first benchmark designed to evaluate LLM-as-Agent across a diverse spectrum of different environments."
- "While LLMs begin to manifest their proficiency in LLM-as-Agent, gaps between models and the distance towards practical usability are significant."
- "AgentBench FC (Function Calling) based on AgentRL" (2025.10.10)
- "multi-turn interaction requires an LLMs to generate around 4k and 13k times respectively"
- 3.7k stars, 276 forks

## Resource footprint (per task worker)
- webshop: ~3min startup, ~15GB RAM
- mind2web: ~5min startup, ~1GB RAM
- db: ~20s startup, <500MB RAM
- alfworld: ~10s startup, <500MB RAM (known memory leak; restart worker periodically)
- card_game, ltp, os, kg: ~5s startup, <500MB RAM
