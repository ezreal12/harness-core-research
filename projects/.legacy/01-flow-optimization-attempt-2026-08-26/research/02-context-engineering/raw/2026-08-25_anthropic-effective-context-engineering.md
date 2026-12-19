# Anthropic — Effective context engineering for AI agents

- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- fetched_at: 2026-08-25
- source_type: vendor-docs (engineering blog)
- recency: 2025
- license: © Anthropic (snapshot for research)
- axis: 02

## Key claims (full snapshot)

**Published Sep 29, 2025. Authors: Prithvi Rajasekaran, Ethan Dixon, Carly Ryan, Jeremy Hadfield (Anthropic Applied AI team).**

### Definition

> Context refers to the set of tokens included when sampling from a large-language model (LLM). The engineering problem at hand is optimizing the utility of those tokens against the inherent constraints of LLMs in order to consistently achieve a desired outcome.

> In contrast to the discrete task of writing a prompt, context engineering is iterative and the curation phase happens each time we decide what to pass to the model.

### Why context engineering is important

> Despite their speed and ability to manage larger and larger volumes of data, we've observed that LLMs, like humans, lose focus or experience confusion at a certain point. Studies on needle-in-a-haystack style benchmarking have uncovered the concept of context rot: as the number of tokens in the context window increases, the model's ability to accurately recall information from that context decreases.

> Context, therefore, must be treated as a finite resource with diminishing marginal returns. Like humans, who have limited working memory capacity, LLMs have an "attention budget" that they draw on when parsing large volumes of context.

> This attention scarcity stems from architectural constraints of LLMs. ... This results in n² pairwise relationships for n tokens. ... models develop their attention patterns from training data distributions where shorter sequences are typically more common than longer ones.

### Anatomy of effective context

> Good context engineering means finding the smallest possible set of high-signal tokens that maximize the likelihood of some desired outcome.

**System prompts** — right altitude between brittle if/else and vague high-level guidance. Organize into sections (background, instructions, tool guidance, output description). Start minimal, iterate.

**Tools** — "self-contained, robust to error, and extremely clear with respect to their intended use". Bloated tool sets → failure. Minimal viable tool set.

**Examples** — diverse, canonical, not laundry-list of edge cases. "For an LLM, examples are the 'pictures' worth a thousand words."

### Context retrieval and agentic search

> Rather than pre-processing all relevant data up front, agents built with the "just in time" approach maintain lightweight identifiers (file paths, stored queries, web links, etc.) and use these references to dynamically load data into context at runtime using tools.

> Letting agents navigate and retrieve data autonomously also enables progressive disclosure — in other words, allows agents to incrementally discover relevant context through exploration.

> Claude Code ... CLAUDE.md files are naively dropped into context up front, while primitives like glob and grep allow it to navigate its environment and retrieve files just-in-time.

### Long-horizon tasks — three techniques

1. **Compaction** — "taking a conversation nearing the context window limit, summarizing its contents, and reinitiating a new context window with the summary." Distills contents in high-fidelity way. Tool result clearing is "one of the safest lightest touch forms of compaction."
2. **Structured note-taking / agentic memory** — agent regularly writes notes persisted outside context window. Examples: Claude Code to-do list, NOTES.md. Pokémon-playing Claude demonstrated this.
3. **Sub-agent architectures** — "Specialized sub-agents can handle focused tasks with clean context windows. ... Each subagent might explore extensively, using tens of thousands of tokens or more, but returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens)."

> Compaction maintains conversational flow for tasks requiring extensive back-and-forth;
> Note-taking excels for iterative development with clear milestones;
> Multi-agent architectures handle complex research and analysis where parallel exploration pays dividends.

### Conclusion

> Context engineering represents a fundamental shift in how we build with LLMs. ... treating context as a precious, finite resource will remain central to building reliable, effective agents.
