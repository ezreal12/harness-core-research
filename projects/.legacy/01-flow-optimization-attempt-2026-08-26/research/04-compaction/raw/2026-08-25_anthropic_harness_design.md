# Anthropic — "Harness design for long-running application development" (March 2026)

- URL: https://www.anthropic.com/engineering/harness-design-long-running-apps
- fetched_at: 2026-08-25
- source_type: blog (vendor engineering)
- recency: 2026-03
- license: © Anthropic
- axis: 04 (and 01, 06)

## Key facts (verbatim or near-verbatim)

### Context anxiety — a model behavior
> "Some models also exhibit 'context anxiety,' in which they begin wrapping up work prematurely as they approach what they believe is their context limit. Context resets—clearing the context window entirely and starting a fresh agent, combined with a structured handoff that carries the previous agent's state and the next steps—addresses both these issues."

### Compaction vs. context reset
> "This differs from compaction, where earlier parts of the conversation are summarized in place so the same agent can keep going on a shortened history. While compaction preserves continuity, it doesn't give the agent a clean slate, which means context anxiety can still persist. A reset provides a clean slate, at the cost of the handoff artifact having enough state for the next agent to pick up the work cleanly."

### Sonnet 4.5 vs Opus 4.5
> "In our earlier testing, we found Claude Sonnet 4.5 exhibited context anxiety strongly enough that compaction alone wasn't sufficient to enable strong long task performance, so context resets became essential to the harness design. This solves the core issue, but adds orchestration complexity, token overhead, and latency to each harness run. ... Opus 4.5 largely removed that behavior on its own, so I was able to drop context resets from this harness entirely. The agents were run as one continuous session across the whole build, with the Claude Agent SDK's automatic compaction handling context growth along the way."

### Harness brittleness
> "every component in a harness encodes an assumption about what the model can't do on its own, and those assumptions are worth stress testing, both because they may be incorrect, and because they can quickly go stale as models improve."

## Three-agent architecture (described)
- **Planner**: 1-4 sentence prompt → full product spec.
- **Generator**: one-feature-at-a-time, sprints, git, self-evaluate.
- **Evaluator**: Playwright MCP to click through, file bugs.
- Each sprint has a "contract" (acceptance criteria) negotiated between generator and evaluator before code is written.

## For axis 04
- Explicitly distinguishes **compaction** (in-place summarization, continuity-preserving) from **context reset** (clean slate with structured handoff).
- Names "context anxiety" as a model-specific failure mode.
- Empirically: Sonnet 4.5 needed resets, Opus 4.5 only needed compaction — a concrete data point on model-version-driven changes in compaction needs.
- Operational lesson: harness brittleness → "every component encodes an assumption about what the model can't do" — directly relevant to evaluating whether a harness's compaction prompt is even still useful.

## Quote (verbatim)
> "every component in a harness encodes an assumption about what the model can't do on its own, and those assumptions are worth stress testing, both because they may be incorrect, and because they can quickly go stale as models improve."
