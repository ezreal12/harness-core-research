# Drew Breunig — How to Fix Your Context

- URL: https://www.dbreunig.com/2025/06/26/how-to-fix-your-context.html
- fetched_at: 2026-08-25
- source_type: blog
- recency: 2025
- license: CC BY-NC 4.0
- axis: 02

## Key claims

**Published Jun 26, 2025.** (Direct follow-up to "How Long Contexts Fail")

Six mitigation tactics:

### 1. RAG

> Retrieval-Augmented Generation (RAG) is the act of selectively adding relevant information to help the LLM generate a better response.

> Every time a model ups the context window ante, a new "RAG is Dead" debate is born.

### 2. Tool Loadout

> Tool Loadout is the act of selecting only relevant tool definitions to add to your context.

> When prompting DeepSeek-v3, the team found that selecting the right tools becomes critical when you have more than 30 tools. Above 30, the descriptions of the tools begin to overlap, creating confusion. Beyond 100 tools, the model was virtually guaranteed to fail their test.

> "Less is More" paper ... demonstrated that Llama 3.1 8b fails a benchmark when given 46 tools, but succeeds when given only 19 tools.

> Llama 3.1 8b performance improved by 44%. ... yields savings of 18% [power] and 77% [speed].

### 3. Context Quarantine

> Context Quarantine is the act of isolating contexts in their own dedicated threads, each used separately by one or more LLMs.

References Anthropic multi-agent research system: "Subagents facilitate compression by operating in parallel with their own context windows ... before condensing the most important tokens for the lead research agent."

> Multi-agent system with Claude Opus 4 as the lead agent and Claude Sonnet 4 subagents outperformed single-agent Claude Opus 4 by 90.2% on our internal research eval.

### 4. Context Pruning

> Context Pruning is the act of removing irrelevant or otherwise unneeded information from the context.

References **Provence** (arXiv 2501.16214): efficient, robust context pruner for QA. ~1.75 GB. "Edited down the article, cutting 95% of the content."

### 5. Context Summarization

> Context Summarization is the act of boiling down an accrued context into a condensed summary.

> Knowing what information should be preserved, and detailing that to an LLM-powered compression step, is critical for agent builders.

### 6. Context Offloading

> Context Offloading is the act of storing information outside the LLM's context, usually via a tool that stores and manages the data.

References Anthropic's "think" tool (scratchpad): up to 54% improvement on specialized agent benchmark.

> Anthropic identified three scenarios where the context offloading pattern is useful:
> 1. Tool output analysis
> 2. Policy-heavy environments
> 3. Sequential decision making

### Closing

> The key insight across all the above tactics is that context is not free. Every token in the context influences the model's behavior, for better or worse.
