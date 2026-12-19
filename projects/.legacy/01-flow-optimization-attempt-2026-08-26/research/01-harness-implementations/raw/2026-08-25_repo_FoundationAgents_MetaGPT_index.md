# FoundationAgents/MetaGPT — GitHub Repository

- URL: https://github.com/FoundationAgents/MetaGPT
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026
- license: MIT (LICENSE file)
- axis: 01-harness-implementations

## Summary

MetaGPT ("The Multi-Agent Framework: First AI Software Company, Towards Natural Language Programming") moved from `geekan/MetaGPT` to `FoundationAgents/MetaGPT`. The core philosophy: `Code = SOP(Team)` — Standard Operating Procedures applied to teams of LLM-based agents.

The original research publication (ICLR 2024, Hong et al.) is referenced. The codebase has grown into a multi-agent framework with:
- Role-based agents (Product Manager, Architect, Project Manager, Engineer, etc.)
- Data Interpreter (a single-agent loop for data analysis tasks)
- AFlow (automating agentic workflow generation)
- SPO / AOT papers (new in 2025)
- MGX (MetaGPT X) — natural language programming product launched Feb 2025

## Architecture signals

- **SOP-driven composition**: roles have explicit prompts (PM prompt, Architect prompt, etc.) that are composed by a "Team" orchestrator. The composition order is SOP-encoded.
- **Data Interpreter**: a single-agent loop pattern with tool use.
- **Software Company** workflow (legacy): multi-agent chat chain where CEO → CTO → Programmer → Tester → Reviewer exchange structured "messages" via a `Message` class.
- **Experiential Co-Learning** (Dec 2023): instructor and assistant agents accumulate shortcut-oriented experiences — an early example of agent-curated memory.
- **Multi-Agent Collaboration Networks (MacNet)** (Jun 2024): DAG topology, scales beyond chain — "support co-operation across various topologies and among more than a thousand agents without exceeding context limits" — DIRECTLY ADDRESSES axis 02/04 (context expansion prevention).

## Notable for axis 01

- **MacNet's context-limit scaling claim** is critical: they say they can coordinate 1000+ agents without exceeding context limits — implying they have a mechanism to limit what each agent sees from neighbors (subgraph selection / summarization). This is exactly the kind of mechanism axis 01 should document.
- SOPs = pre-defined prompt composition order. Roles have static system prompts.
- The `Message` class is the wire format for inter-agent comms — it's how sub-agent results are returned to the parent.

## Scale
70.0k stars, 8.9k forks, 6,367 commits.

## Next targets
1. The `metagpt/` source structure — but BACKUP_CONVENTION says no source-code dives. Use docs only.
2. AFlow paper / SPO paper for prompt optimization context.