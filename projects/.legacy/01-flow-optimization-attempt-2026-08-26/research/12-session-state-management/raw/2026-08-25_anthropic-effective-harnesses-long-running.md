# Effective harnesses for long-running agents (Anthropic Engineering)

- URL: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-11-26
- license: unknown (Anthropic blog)
- axis: 12 — session-state-management

## Key passages for axis 12

### Problem statement — fresh context per session
> "The core challenge of long-running agents is that they must work in discrete sessions, and each new session begins with no memory of what came before. Imagine a software project staffed by engineers working in shifts, where each new engineer arrives with no memory of what happened on the previous shift. Because context windows are limited, and because most complex projects cannot be completed within a single window, agents need a way to bridge the gap between coding sessions."

### Two-initializer-codring agent pattern (the canonical resumable harness)
> "We developed a two-fold solution to enable the Claude Agent SDK to work effectively across many context windows: an **initializer agent** that sets up the environment on the first run, and a **coding agent** that is tasked with making incremental progress in every session, while leaving clear artifacts for the next session."

### Compaction alone is insufficient
> "However, compaction isn't sufficient. Out of the box, even a frontier coding model like Opus 4.5 running on the Claude Agent SDK in a loop across multiple context windows will fall short of building a production-quality web app if it's only given a high-level prompt, such as 'build a clone of claude.ai.'"

### Failure modes solved by structured progress files
> "Claude's failures manifested in two patterns. First, the agent tended to try to do too much at once—essentially to attempt to one-shot the app. Often, this led to the model running out of context in the middle of its implementation, leaving the next session to start with a feature half-implemented and undocumented. The agent would then have to guess at what had happened, and spend substantial time trying to get the basic app working again. This happens even with compaction, which doesn't always pass perfectly clear instructions to the next agent.
>
> A second failure mode would often occur later in a project. After some features had already been built, a later agent instance would look around, see that progress had been made, and declare the job done."

### initializer + git + progress file artifacts (resumable session metadata)
> "Initializer agent: The very first agent session uses a specialized prompt that asks the model to set up the initial environment: an `init.sh` script, a claude-progress.txt file that keeps a log of what agents have done, and an initial git commit that shows what files were added.
>
> Coding agent: Every subsequent session asks the model to make incremental progress, then leave structured updates."

### JSON > Markdown for structured feature lists (less mutable by mistake)
> "We prompt coding agents to edit this file only by changing the status of a passes field, and we use strongly-worded instructions like 'It is unacceptable to remove or edit tests because this could lead to missing or buggy functionality.' After some experimentation, we landed on using JSON for this, as the model is less likely to inappropriately change or overwrite JSON files compared to Markdown files."

### Per-session startup ritual ("getting bearings")
> "With all of the above in place, every coding agent is prompted to run through a series of steps to get its bearings, some quite basic but still helpful:
>
> 1. *Run `pwd` to see the directory you're working in. You'll only be able to edit files in this directory.*
> 2. *Read the git logs and progress files to get up to speed on what was recently worked on.*
> 3. *Read the features list file and choose the highest-priority feature that's not yet done to work on.*"

### Failure-mode → solution table
| Problem | Initializer | Coding agent |
|---|---|---|
| Declares victory early | Set up feature list | Read it, pick one |
| Leaves env with bugs | Initial git + progress notes | Read notes + run smoke test; end with commit |
| Marks done prematurely | Set up feature list | Self-verify end-to-end |
| Doesn't know how to run | Write `init.sh` | Read `init.sh` |
