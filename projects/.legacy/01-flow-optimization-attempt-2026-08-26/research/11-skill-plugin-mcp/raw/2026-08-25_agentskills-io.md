# Agent Skills open-standard site (agentskills.io)
URL: https://agentskills.io
fetched: 2026-08-25
source_type: vendor-docs / open-standard

## Format (verbatim)

"At its core, a skill is a folder containing a `SKILL.md` file. This file includes metadata (`name` and `description`, at minimum) and instructions that tell an agent how to perform a specific task. Skills can also bundle scripts, reference materials, templates, and other resources."

```
my-skill/
├── SKILL.md          # Required: metadata + instructions
├── scripts/          # Optional: executable code
├── references/       # Optional: documentation
├── assets/           # Optional: templates, resources
└── ...               # Any additional files or directories
```

## Progressive disclosure (verbatim)

"Agents load skills through progressive disclosure, in three stages:
1. **Discovery**: At startup, agents load only the name and description of each available skill, just enough to know when it might be relevant.
2. **Activation**: When a task matches a skill's description, the agent reads the full `SKILL.md` instructions into context.
3. **Execution**: The agent follows the instructions, optionally executing bundled code or loading referenced files as needed."

## Adoption list (verbatim, summarized)

Clients shown on the site (40+ products) include:
- Claude Code, Claude.ai
- ChatGPT & Codex
- opencode (sst/opencode)
- Cursor
- VS Code, GitHub Copilot
- Cline / Roo Code (separate entries)
- Gemini CLI
- Claude Code
- Continue (?)
- Junie (JetBrains)
- Letta
- Goose (Block)
- Hermes Agent (Nous Research)
- Mistral Vibe
- Pi (badlogic/pi-mono)
- Spring AI
- TRAE
- Many more

→ Confirms Skills is rapidly becoming a cross-vendor standard at the metadata level.

## Standard governance

"The Agent Skills format was originally developed by Anthropic, released as an open standard, and has been adopted by a growing number of agent products."

Hosted at github.com/agentskills/agentskills.