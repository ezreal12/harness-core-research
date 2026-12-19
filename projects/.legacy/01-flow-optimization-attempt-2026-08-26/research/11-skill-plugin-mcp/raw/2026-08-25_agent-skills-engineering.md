# Agent Skills engineering deep-dive (Anthropic)
URL: https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
fetched: 2026-08-25
source_type: blog / vendor-docs
recency: 2025-10-16

## What is a Skill (verbatim)

"A skill is a directory that contains a `SKILL.md file`. This file must start with YAML frontmatter that contains some required metadata: `name` and `description`. At startup, the agent pre-loads the `name` and `description` of every installed skill into its system prompt."

## Progressive disclosure (3 levels)

1. **Level 1** — metadata (`name`, `description`) pre-loaded into system prompt at startup
2. **Level 2** — body of `SKILL.md` loaded when Claude decides the skill is relevant
3. **Level 3+** — additional bundled files (referenced from SKILL.md) loaded on-demand

"This metadata is the first level of progressive disclosure: it provides just enough information for Claude to know when each skill should be used without loading all of it into context."

## Triggering sequence

1. Context window has core system prompt + skill metadata + user message
2. Claude triggers the PDF skill by invoking a Bash tool to read `pdf/SKILL.md`
3. Claude chooses to read `forms.md` bundled with the skill
4. Claude proceeds with the user's task

## Skills + code execution

"Skills can also include code for Claude to execute as tools at its discretion."

"Large language models excel at many tasks, but certain operations are better suited for traditional code execution. For example, sorting a list via token generation is far more expensive than simply running a sorting algorithm."

"In our example, the PDF skill includes a pre-written Python script that reads a PDF and extracts all form fields. Claude can run this script without loading either the script or the PDF into context."

## Key design principle

"Agents with a filesystem and code execution tools don't need to read the entirety of a skill into their context window when working on a particular task. This means that the amount of context that can be bundled into a skill is effectively unbounded."

## Authoring guidance (verbatim)

- **Start with evaluation** — Identify gaps by running on representative tasks; build skills incrementally
- **Structure for scale** — Split SKILL.md when it becomes unwieldy; split mutually-exclusive contexts into separate paths
- **Think from Claude's perspective** — Watch how Claude uses the skill; iterate based on observations
- **Iterate with Claude** — Ask Claude to capture successful approaches and mistakes into reusable context

## Security

"Malicious skills may introduce vulnerabilities in the environment where they're used or direct Claude to exfiltrate data and take unintended actions. We recommend installing skills only from trusted sources."

## Future direction (verbatim)

"In the coming weeks, we'll continue to add features that support the full lifecycle of creating, editing, discovering, sharing, and using Skills. We're especially excited about the opportunity for Skills to help organizations and individuals share their context and workflows with Claude. We'll also explore how Skills can complement Model Context Protocol (MCP) servers by teaching agents more complex workflows that involve external tools and software."

## Open standard

"Update: We've published Agent Skills as an open standard for cross-platform portability. (December 18, 2025)"

→ Cross-link to https://agentskills.io (open-standard site).