# Wikipedia — Google Gemini (long context background)

- URL: https://en.wikipedia.org/wiki/Gemini_(chatbot)
- fetched_at: 2026-08-25
- source_type: community/wiki
- recency: 2026-08 (Wikipedia revision)
- license: CC BY-SA
- axis: 04 (long context summarization, as part of Gemini's "context window" story)

## Key facts (verbatim or paraphrased)

### Long context window
- "The 1.5 and 3 model generations introduced extended context windows, enabling the analysis of large datasets such as entire codebases, long-form videos, or extensive document archives in a single prompt."
- "In February 2024, Google introduced Gemini 1.5 Pro in a limited preview, notable for its one-million-token context window, which allowed it to process roughly an hour of video, 11 hours of audio, or 30,000 lines of code in a single prompt."
- "Gemini 2.0 Flash was announced on December 11, 2024, ... framing it as the beginning of an 'agentic era'."
- "On November 18, 2025, Google launched Gemini 3 Pro."

### Internal context caching (referenced in context)
- (Not directly captured in Wikipedia; Gemini context caching is a separate product feature.)

## For axis 04
- Gemini is a *long-context model* — its compaction strategy is implicit (rely on the model's 1M+ context window rather than summarize). This is a fundamentally different design point than Claude/OpenAI's auto-compaction.
- For our project's comparison: Gemini shows that the "compaction" lever is sometimes unnecessary if the model can simply hold the whole context. However, the literature still flags "context rot" and "lost in the middle" — so even Gemini's long context has quality limits.
- Wikipedia is a useful triangulation point, but the authoritative source for "Gemini long context summarization" is `ai.google.dev/gemini-api/docs/long-context` which I was unable to fetch (request timed out). I mark this as **unverified** in notes.md.

## Gap
- I could not directly fetch Google's long-context docs (timeouts on `ai.google.dev/gemini-api/docs/long-context`). I have Wikipedia and Anthropic's third-party claims about Gemini's behavior, but no first-party Google docs.
