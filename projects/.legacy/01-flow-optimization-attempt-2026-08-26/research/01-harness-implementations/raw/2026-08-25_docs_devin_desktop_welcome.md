# Devin / Windsurf — Cognition unified desktop docs

- URL: https://docs.devin.ai/
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: unknown (Cognition proprietary)
- axis: 01-harness-implementations

## Summary

Cognition AI (makers of Devin) acquired Windsurf. The docs site `docs.devin.ai` serves as the unified documentation for **Devin Desktop** (formerly Windsurf Editor) and the Devin cloud agent. The package is now `devin-desktop` (was `windsurf`).

Key sections:
- **Devin Local** — "Our next-generation agent harness, shared with Devin CLI. Runs on your machine as the primary local agent."
- **MCP** — "MCP servers extend the agent's capabilities."
- **Memories** — "Memories and rules help customize behavior."
- **Context Awareness** — "Instantly understands your codebase."
- **Workflows** — "Automate repetitive trajectories."
- **App Deploys** — "Deploy applications in one click."
- **Advanced** — advanced configuration options.

## Architecture signals

- **"Devin Local — our next-generation agent harness, shared with Devin CLI"** — direct quote. The "harness" word is in the docs.
- **Memories** are explicit and rules-based.
- **MCP** is the tool extension mechanism.
- **Cascade** — the engine name from the Windsurf era — has been folded into Devin.

## Notable for axis 01

- This confirms Cognition uses the same "harness" terminology as Cursor and Claude Code.
- "Shared with Devin CLI" → harness is portable across CLI / Desktop / Cloud.
- "Memories and rules help customize behavior" → multiple context customization layers.
- The Windsurf acquisition means **the Windsurf Cascade architecture is now Devin's architecture** — public docs for Cascade as a separate product are mostly gone, redirected to `docs.devin.ai`.