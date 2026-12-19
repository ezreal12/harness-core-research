# Raw snapshot: letta-ai/letta-code (OSS repo)
- URL: https://github.com/letta-ai/letta-code
- Fetched: 2026-08-25
- Format: oss-repo
- License: Apache-2.0
- Stars: 3.1k, Forks: 371

# Letta Code

Stateful agents that are like people, with memory, identity, and the ability to learn and adapt.

Letta Code is a stateful agent harness for creating agents that are more like people than tools. Letta Code agents have memory, identity, and a sense of experience over time. They learn and evolve over long horizons through rewriting their own memory, skills, prompts, and even the harness itself (through mods).

Letta Code can be used interactively, or to power always-on agents that work proactively. Interact with agents through:
- A local **CLI**
- The **desktop app** for macOS, Windows, and Linux
- Your browser, including mobile, at chat.letta.com
- Messaging integrations (Telegram, Slack, Discord, custom channels)

## Feature Overview

| Feature | Description |
| --- | --- |
| Self-improvement & Learning | Agents programmatically rewrite their context to improve and adapt over time, including system prompt learning (through memory blocks) and skill learning. Configure periodic dreaming with `/sleeptime`, audit memory quality with `/doctor`, view memory with `/palace`. |
| Message search | Search across all messages and agents with `/search`. Agent can also search their own conversations. |
| MemFS | All context (including memory blocks) is tracked via git. Sync context to a custom GitHub repository. |
| Skills | Loads global skills, project-scoped skills, and agent-scoped skills (stored in MemFS). |
| Subagents & Multi-agent | Call built-in subagents (general-purpose, forked, recall, history-analyzer) async or sync. |
| Messaging Integrations | Chat with the same agent from Slack, Telegram, browser, custom channels. |
| Hooks | Run custom scripts at key points of agent execution. |
| Permissions | Set permission modes and customize auto-approve/deny. |
| Crons & Schedules | Configure heartbeats and crons, self-managed schedules. |
| Remote & Multi-Env | Agents work across multiple environments (your laptop, GitHub Actions, cloud sandbox, VM, Mac Mini). |
| Secrets | Make secrets available as env vars across machines while obfuscating values from context. |

## Research

Letta Code is developed by the creators of [MemGPT](https://arxiv.org/abs/2310.08560) and [sleep-time compute](https://arxiv.org/abs/2504.13171) (now called "dreaming").