# Anthropic — Prompt engineering for Claude's long context window

- URL: https://www.anthropic.com/news/prompting-long-context
- fetched_at: 2026-08-25
- source_type: vendor-docs (news/blog)
- recency: 2023 (pre-2024 but foundational — included as reference baseline)
- license: © Anthropic
- axis: 02

## Key claims

**Published Sep 23, 2023.**

The article is a quantitative case study on two long-context recall techniques:

1. **Extracting reference quotes** relevant to the question before answering (i.e. scratchpad).
2. **Supplementing the prompt with examples** of correctly answered questions about other sections of the document.

### Experimental setup

- Document: a Federal Register issue from 2023-07-13 (post-training-cutoff)
- "Randomized collage" approach — stitch random sections to build long documents
- Tested 70k and 95k tokens; passages positioned at beginning / middle / end
- Tested four prompting strategies: Base, Nongov examples, Two examples (dynamic), Five examples (dynamic)
- Each with/without scratchpad

### Findings

> Use many examples and the scratchpad for best performance on both context lengths.

> Pulling relevant quotes into the scratchpad is helpful in all head-to-head comparisons. It comes at a small cost to latency, but improves accuracy.

> Contextual examples help on both 70K and 95K, and more examples is better.

> Generic examples on general/external knowledge do not seem to help performance.

> For Claude Instant, there seems to be a monotonic inverse relationship between performance and the distance of the relevant passage to the question and the end of the prompt.

> Put the instructions [at the end of the prompt], as we want Claude's recall of them to be as high as possible.

### Reference to "Lost in the Middle"

> A recent paper found a U-shaped relationship between performance and location in the context for a similar task. ... the examples in the paper have avg. length 15K tokens (Appendix F), compared to 70K/95K here.
