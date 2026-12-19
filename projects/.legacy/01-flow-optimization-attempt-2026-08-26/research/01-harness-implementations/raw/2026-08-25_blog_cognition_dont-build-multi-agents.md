# Cognition — "Don't Build Multi-Agents" (Walden Yan, 06.12.25)

- URL: https://cognition.ai/blog/dont-build-multi-agents
- fetched_at: 2026-08-25
- source_type: blog
- recency: 2025
- license: unknown (Cognition proprietary)
- axis: 01-harness-implementations

## Key claims (direct quotes / paraphrase)

Walden Yan (Cognition, makers of Devin) argues AGAINST multi-agent architectures:

> "It is very fragile. The key failure point is this: Suppose your **Task** is 'build a Flappy Bird clone'. This gets divided into **Subtask 1** 'build a moving game background with green pipes and hit boxes' and **Subtask 2** 'build a bird that you can move up and down'. Subagent 1 mistook your subtask and started building a background that looks like Super Mario Bros. Subagent 2 built you a bird, but it doesn't look like a game asset and it moves nothing like the one in Flappy Bird."

> "Actions carry implicit decisions, and conflicting decisions carry bad results."

**Two principles stated**:
1. Share context, and share full agent traces, not just individual messages.
2. Actions carry implicit decisions, and conflicting decisions carry bad results.

**Cognition's preferred architecture**: a single-threaded linear agent with a **separate LLM used as a compressor** of history into key details, events, and decisions. Cognition has even fine-tuned a small model for this.

**Claude Code subagents**: "Claude Code is an example of an agent that spawns subtasks. However, it never does work in parallel with the subtask agent, and the subtask agent is usually only tasked with answering a question, not writing any code. Why? The subtask agent lacks context from the main agent that would otherwise be needed to do anything beyond answering a well-defined question. And if they were to run multiple parallel subagents, they might give conflicting responses, resulting in the reliability issues we saw with our earlier examples of agents. The benefit of having a subagent in this case is that all the subagent's investigative work does not need to remain in the history of the main agent, allowing for longer traces before running out of context."

## Architecture significance

- This is the canonical **anti-multi-agent** position from a major commercial harness builder.
- Key recommendation is a **dedicated compaction model** for context compression — this is an axis-04 compaction strategy.
- Confirms Claude Code's subagent design rationale (read-only investigation subagents, never parallel writers) — important context for axis 06.
- Names "share full agent traces" as the rule → suggests that when subagent results DO flow up, the harness should pass the full trace, not a summary. (Caveat: they also have a compressor model, so the practical choice is configurable.)

## Notable for axis 01

- Direct contradiction to Cursor's "agent swarms" blog post. This is a **real industry debate** the project should capture.
- "Cross-agent context-passing problem" is explicitly named as unsolved.
- This blog post should be the primary reference for the **sub-agent result composition** question: trace vs summary.