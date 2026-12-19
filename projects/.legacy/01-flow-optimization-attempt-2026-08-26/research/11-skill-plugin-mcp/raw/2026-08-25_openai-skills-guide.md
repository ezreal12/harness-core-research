# OpenAI Skills guide (developers.openai.com/api/docs/guides/tools-skills)
URL: https://developers.openai.com/api/docs/guides/tools-skills
fetched: 2026-08-25
source_type: vendor-docs

## What a skill is (verbatim)

"A skill is a versioned bundle of files plus a `SKILL.md` manifest (front matter + instructions). Skills are modular instructions you can use to codify processes and conventions, from company style guides to multi-step workflows."

"Skills are compatible with the open Agent Skills standard."

## Where skills live in the message flow (CRUCIAL)

"When skills are available to the tool, the platform adds each skill's `name`, `description`, and `path` to user prompt context so the model knows the skill exists."

"The model decides whether to invoke a skill based on this metadata. If the model invokes a skill, it uses the `path` to read the full Markdown instructions from `SKILL.md`."

"Skill instructions are user prompt input (not system prompt input), so they're handled with the same priority as other user-provided instructions."

→ Major distinction from Claude: OpenAI injects skill metadata into the USER PROMPT, not the system prompt. This has implications for prompt caching (cache-key stability) and priority resolution.

## Hosting model

`POST https://api.openai.com/v1/skills` with multipart upload or zip.
Versions via `POST /v1/skills/<skill_id>/versions`.
Default version via `POST /v1/skills/<skill_id>` with `{"default_version": N}`.

## Skill attachment (verbatim JSON)

Hosted shell:
```json
{
  "type": "shell",
  "environment": {
    "type": "container_auto",
    "skills": [
      { "type": "skill_reference", "skill_id": "<skill_id>" },
      { "type": "skill_reference", "skill_id": "<skill_id>", "version": 2 }
    ]
  }
}
```

Local shell:
```json
{
  "type": "shell",
  "environment": {
    "type": "local",
    "skills": [
      { "name": "csv-insights", "description": "...", "path": "/path/to/folder" }
    ]
  }
}
```

## Limits (verbatim)

- SKILL.md matching is case-insensitive
- Exactly one skill.md / SKILL.md file allowed in bundle
- Frontmatter validation follows agentskills.io spec
- Max zip upload: 50 MB
- Max files per skill version: 500
- Max uncompressed file size: 25 MB

## Inline skills

For users who don't want to host a skill, OpenAI accepts inline base64 zip bundles in the environment's `skills` array — `type: "inline"`.

## Risk & safety (verbatim key points)

"Skill content can influence planning, tool usage, and command execution. Any Skill should be reviewed as potentially untrusted input until validated by the developer."

"Don't expose an open Skills repository to end-users. Avoid product designs where consumer end-users can freely browse, select, or attach arbitrary Skills from an open catalog."

→ OpenAI is more conservative than Anthropic about exposing skills to end-users. Both vendors warn about prompt injection in skill content.