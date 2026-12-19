# Extend Claude with skills (Claude Code docs)
URL: https://code.claude.com/docs/en/skills
fetched: 2026-08-25
source_type: vendor-docs

> Truncated: full page is very long. Key observations saved.

## What skills are

"Skills extend what Claude can do. Create a `SKILL.md` file with instructions, and Claude adds it to its toolkit."

"Create a skill when you keep pasting the same instructions, checklist, or multi-step procedure into chat, or when a section of CLAUDE.md has grown into a procedure rather than a fact."

## Three content types

**Reference content** — conventions, patterns, style guides. Runs inline.
**Task content** — step-by-step instructions; often invoked manually via `/skill-name`. Add `disable-model-invocation: true` to keep Claude from auto-loading.
**Skill = (reference + task) loaded on demand**

## Skill locations

| Location | Path | Scope |
| --- | --- | --- |
| Enterprise | managed-settings dir | All org users |
| Personal | `~/.claude/skills/<skill-name>/SKILL.md` | All your projects |
| Project | `.claude/skills/<skill-name>/SKILL.md` | This project only |
| Plugin | `<plugin>/skills/<skill-name>/SKILL.md` | Where plugin is enabled |

Conflict resolution: enterprise > personal > project. Skill overrides bundled skill with same name.

## Discovery from parent and nested directories

"Project skills load from `.claude/skills/` in the directory where you start Claude Code and in every parent directory up to the repository root."

"Skills in nested `.claude/skills/` directories below your starting directory aren't loaded at startup. They load the first time Claude reads or edits a file inside that subdirectory."

→ Skills are scoped dynamically by where the agent is currently working in the file tree.

## Standard alignment (verbatim)

"Claude Code skills follow the [Agent Skills](https://agentskills.io) open standard, which works across multiple AI tools. Claude Code extends the standard with additional features like invocation control, subagent execution, and dynamic context injection."

Spec-aligned fields (work everywhere):
- `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`

Claude Code extensions (only work in Claude Code):
- `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `disallowed-tools`, `model`, `effort`, `context`, `agent`, `background`, `hooks`, `paths`, `shell`

## Bundled skills

Claude Code includes bundled skills: `/doctor`, `/code-review`, `/batch`, `/debug`, `/loop`, `/claude-api`.

Most bundled skills are prompt-based — they give Claude detailed instructions and let it orchestrate using its own tools. `/doctor` runs setup checks. `/run` and `/verify` are bundled for launching and verifying apps.

`disableBundledSkills` setting turns off all bundled skills except `/doctor`.

## Sync from claude.ai

If `CLAUDE_CODE_SYNC_SKILLS=1` and run non-interactively (`-p` flag), Claude Code downloads enabled skills from your claude.ai account to `~/.claude/skills/synced/`.

## Frontmatter fields (all optional)

| Field | Required | Description |
| --- | --- | --- |
| `name` | No | Display name; defaults to directory name |
| `description` | Recommended | What + when to use. Truncated at 1536 chars in listing |
| `when_to_use` | No | Trigger phrases/examples. Counts toward 1536 cap |
| `argument-hint` | No | UI hint during autocomplete |
| `arguments` | No | Named positional args for `$NAME` substitution |
| `disable-model-invocation` | No | Prevents Claude auto-loading |
| `user-invocable` | No | Hides from `/` menu if false |
| `allowed-tools` | No | Tools Claude can use without permission (cleared next turn) |
| `disallowed-tools` | No | Tools removed from pool while skill active |
| `model` | No | Model override for current turn |
| `effort` | No | Reasoning effort level (low/medium/high/xhigh/max) |
| `context` | No | `fork` runs in forked subagent |
| `agent` | No | Subagent type when `context: fork` |
| `background` | No | When forked, run in background? |
| `hooks` | No | Hooks registered when invoked |
| `paths` | No | Glob patterns limiting when skill activates |
| `shell` | No | `bash` (default) or `powershell` for `!`command`` blocks |
| `metadata` | No | Free-form YAML for own tooling |
| `license` | No | Per Agent Skills spec |
| `compatibility` | No | Env requirements per spec |

## Dynamic context injection (Claude Code extension)

`!`command`` lines in a SKILL.md body get executed and replaced with output before Claude reads the skill. Example: `` !`git diff HEAD` `` runs `git diff HEAD` and inlines the diff into the prompt.

`@filename` references inline the file contents.

`${CLAUDE_PROJECT_DIR}` and `${CLAUDE_SESSION_ID}` placeholders are substituted.

## Subagent execution

`context: fork` runs the skill in its own subagent context. `agent` selects which subagent type. `background: false` waits for the result in the calling turn.

## Skill content lifecycle (verbatim)

> "Content from an invocation earlier in the session stays in context until the session ends."

→ Once loaded, skill content stays in context for the rest of the session. Token accumulation across a session is a major concern.