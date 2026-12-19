# Agent Skills Claude API overview (platform.claude.com)
URL: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
fetched: 2026-08-25
source_type: vendor-docs

## Why use Skills

"Skills are reusable, filesystem-based resources that give Claude domain-specific expertise: workflows, context, and best practices that turn a general-purpose agent into a specialist. Unlike prompts (conversation-level instructions for one-off tasks), Skills load on demand, so you don't have to repeat the same guidance across conversations."

## Three content levels (verbatim)

### Level 1: Metadata (always loaded)

```yaml
---
name: pdf-processing
description: Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
---
```

"Claude loads this metadata at startup and includes it in the system prompt. The `description` is what Claude matches your request against when determining whether to trigger the Skill... This lightweight approach means you can install many Skills without context penalty: until a Skill is triggered, only its name and description occupy context."

### Level 2: Instructions (loaded when triggered)

The body of SKILL.md is loaded into context only when Claude decides to use the skill. Claude uses bash to read the file (filesystem model).

### Level 3: Resources and code (loaded as needed)

Files Claude accesses only when referenced. Scripts run through bash, only the output enters context.

| Level | When loaded | Token cost | Content |
| --- | --- | --- | --- |
| Level 1: Metadata | Always (at startup) | ~100 tokens per Skill | name + description from YAML |
| Level 2: Instructions | When Skill is triggered | Under 5k tokens | SKILL.md body |
| Level 3+: Resources | As needed | None until accessed | Bundled files; scripts run via bash, output only |

## Skills architecture

"Skills run in a code execution environment where Claude has filesystem access, bash commands, and code execution capabilities. Skills exist as directories on a virtual machine, and Claude interacts with them using the same bash commands you'd use to navigate files on your computer."

## Claude API surface

"The Claude API supports both pre-built Agent Skills and custom Skills. Both work identically: specify the relevant `skill_id` in the `container` parameter along with the code execution tool."

Required: code execution tool (container where Skills run).

Available pre-built skills: `pptx`, `xlsx`, `docx`, `pdf`.

API surface constraints:
- No network access in Skills container
- No runtime package installation
- Only pre-installed packages

## Claude Code surface

"Create Skills as directories with SKILL.md files. Claude discovers and uses them automatically. Custom Skills in Claude Code are filesystem-based and don't require API uploads: place them in `~/.claude/skills/` (personal) or `.claude/skills/` (project)."

## claude.ai surface

Upload zip files via Settings > Features. Pro, Max, Team, Enterprise plans with code execution enabled. Custom Skills are individual to each user.

## Cross-surface availability (verbatim)

"**Custom Skills do not sync across surfaces**. Skills uploaded to one surface are not automatically available on others:
- Skills uploaded to claude.ai must be separately uploaded to the API
- Skills uploaded through the API are not available on claude.ai
- Claude Code Skills are filesystem-based and separate from both claude.ai and API"

## Required fields (verbatim)

`name`:
- Maximum 64 characters
- Must contain only lowercase letters, numbers, and hyphens
- Cannot contain XML tags
- Cannot contain reserved words: "anthropic", "claude"

`description`:
- Must be non-empty
- Maximum 1024 characters
- Cannot contain XML tags