# Anthropic — "Scaling Managed Agents" (April 2026)

- URL: https://www.anthropic.com/engineering/managed-agents
- fetched_at: 2026-08-25
- source_type: blog (vendor engineering)
- recency: 2026-04
- license: © Anthropic
- axis: 04

## Key facts (verbatim or paraphrased)

### "Context anxiety" — a behavior to design against
> "in prior work we found that Claude Sonnet 4.5 would wrap up tasks prematurely as it sensed its context limit approaching—a behavior sometimes called 'context anxiety.' We addressed this by adding context resets to the harness. But when we used the same harness on Claude Opus 4.5, we found that the behavior was gone. The resets had become dead weight."

### Three compaction patterns re-confirmed
> "compaction lets Claude save a summary of its context window and the memory tool lets Claude write context to files, enabling learning across sessions. This can be paired with context trimming, which selectively removes tokens such as old tool results or thinking blocks."

### Reversibility caveat
> "irreversible decisions to selectively retain or discard context can lead to failures. It is difficult to know which tokens the future turns will need. If messages are transformed by a compaction step, the harness removes compacted messages from Claude's context window, and these are recoverable only if they are stored."

### Session-as-context-object (REPL analogy)
- Prior work (cites arXiv:2512.24601) explored storing context as an object outside the context window that the LLM programmatically accesses by writing code to filter or slice it.
- In Managed Agents, the **session log** serves as the same kind of object: durable storage, interrogated by `getEvents()` for positional slices, and the brain can "rewind a few events before a specific moment to see the lead up, or reread context before a specific action."

## For axis 04
- This is the most current (April 2026) Anthropic post and it explicitly lists the three compaction primitives: **compaction, memory tool, context trimming**.
- Introduces the concept of **reversibility** — the criticism that compaction is lossy. Suggests an architectural pattern (session log) that supports `getEvents()`-style reversible access to past context.
- "Context anxiety" is a useful term to add to our taxonomy of failure modes.
- The note that "the resets had become dead weight" with Opus 4.5 is a cautionary tale: harness-level compaction prompts can become obsolete as models improve.

## Quote (verbatim)
> "Harnesses encode assumptions about what Claude can't do on its own. However, those assumptions need to be frequently questioned because they can go stale as models improve."
