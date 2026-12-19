# Introducing Agent Skills (Claude blog)
URL: https://www.anthropic.com/news/skills
fetched: 2026-08-25
source_type: blog / vendor-docs
recency: 2025-10-16 (original), updated 2025-12-18

> Fetched via webfetch (markdown).

## Key quotes

"Claude can now use *Skills* to improve how it performs specific tasks. Skills are folders that include instructions, scripts, and resources that Claude can load when needed."

"Claude will only access a skill when it's relevant to the task at hand."

Skills are:
- **Composable**: Skills stack together. Claude automatically identifies which skills are needed and coordinates their use.
- **Portable**: Skills use the same format everywhere. Build once, use across Claude apps, Claude Code, and API.
- **Efficient**: Only loads what's needed, when it's needed.
- **Powerful**: Skills can include executable code for tasks where traditional programming is more reliable than token generation.

## Loading mechanism

"While working on tasks, Claude scans available skills to find relevant matches. When one matches, it loads only the minimal information and files needed—keeping Claude fast while accessing specialized expertise."

## Surface availability

### Claude apps
Skills are available to Pro, Max, Team and Enterprise users. "Claude automatically invokes relevant skills based on your task—no manual selection needed. You'll even see skills in Claude's chain of thought as it works."

### Claude Developer Platform (API)
"Agent Skills, which we often refer to simply as Skills, can now be added to Messages API requests and the new /v1/skills endpoint gives developers programmatic control over custom skill versioning and management. Skills require the Code Execution Tool beta, which provides the secure environment they need to run."

### Claude Code
"Skills extend Claude Code with your team's expertise and workflows. Install skills via plugins from the anthropics/skills marketplace. Claude loads them automatically when relevant. Share skills through version control with your team. You can also manually install skills by adding them to ~/.claude/skills. The Claude Agent SDK provides the same Agent Skills support for building custom agents."

## December 18, 2025 update

"We've added organization-wide management for skills, a directory featuring partner-built skills, and published Agent Skills as an open standard for cross-platform portability."

## Where to look further
- User Guide: https://support.claude.com/en/articles/12580051-teach-claude-your-way-of-working-using-skills
- API developer docs: https://docs.claude.com/en/api/skills-guide
- Claude Code docs: https://docs.claude.com/en/docs/claude-code/skills
- Engineering deep-dive: https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills