# Anthropic — "Effective context engineering for AI agents" (key reference for axis 04)

- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- fetched_at: 2026-08-25
- source_type: blog (vendor engineering)
- recency: 2025-09
- license: © Anthropic
- axis: 04

## Key quotes (verbatim or near-verbatim)

### Compaction (the central section for axis 04)
> "Compaction is the practice of taking a conversation nearing the context window limit, summarizing its contents, and reinitiating a new context window with the summary. Compaction typically serves as the first lever in context engineering to drive better long-term coherence. At its core, compaction distills the contents of a context window in a high-fidelity manner, enabling the agent to continue with minimal performance degradation."

### Claude Code's compaction behavior
> "In Claude Code, for example, we implement this by passing the message history to the model to summarize and compress the most critical details. The model preserves architectural decisions, unresolved bugs, and implementation details while discarding redundant tool outputs or messages. The agent can then continue with this compressed context plus the five most recently accessed files."

### What to keep vs. discard
> "The art of compaction lies in the selection of what to keep versus what to discard, as overly aggressive compaction can result in the loss of subtle but critical context whose importance only becomes apparent later. For engineers implementing compaction systems, we recommend carefully tuning your prompt on complex agent traces. Start by maximizing recall to ensure your compaction prompt captures every relevant piece of information from the trace, then iterate to improve precision by eliminating superfluous content."

### Tool result clearing as the lightest form of compaction
> "An example of low-hanging superfluous content is clearing tool calls and results — once a tool has been called deep in the message history, why would the agent need to see the raw result again? One of the safest lightest touch forms of compaction is tool result clearing, most recently launched as a feature on the Claude Developer Platform."

### Sub-agent architectures as a compaction alternative
> "Sub-agent architectures provide another way around context limitations. ... Each subagent might explore extensively, using tens of thousands of tokens or more, but returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens)."

## Three long-horizon techniques
1. **Compaction** — summarize history, reinitiate new context window.
2. **Structured note-taking** — agent writes persistent notes (e.g. NOTES.md, to-do lists), reread on demand.
3. **Multi-agent / sub-agent architectures** — sub-agents do deep work in clean contexts, return condensed summaries.

## Compaction trigger (inferred from text)
- Triggered "nearing the context window limit" — i.e., token-budget based, with a soft threshold.
- Tool result clearing — separate, explicit feature on the Claude Developer Platform.

## Granularity
- Whole-conversation summarization (not token-level or section-level).
- Preserves: architectural decisions, unresolved bugs, implementation details.
- Discards: redundant tool outputs/messages.
- Always preserves the 5 most recently accessed files verbatim.

## For axis 04
- **Canonical vendor reference** for what "compaction" means in a major 2025 product (Claude Code). Our project's lineage diagram should include this article.
- Three techniques (compaction, note-taking, sub-agents) are explicitly contrasted — we should treat them as the canonical taxonomy in axis 02/04/07.
- "Tool result clearing" is a separate, low-risk compaction primitive worth a separate sub-claim.
