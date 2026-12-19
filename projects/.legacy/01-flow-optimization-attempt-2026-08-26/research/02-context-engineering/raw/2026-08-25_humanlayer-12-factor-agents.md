# 12-Factor Agents (HumanLayer)

- URL: https://github.com/humanlayer/12-factor-agents
- fetched_at: 2026-08-25
- source_type: oss-docs (GitHub README)
- recency: 2025 (repo ongoing, latest commits 2025)
- license: CC BY-SA 4.0 (content); Apache 2.0 (code)
- axis: 02

## Key claims

**Author: Dex Horthy (HumanLayer).** "In the spirit of 12 Factor Apps."

### The 12 factors (with context-engineering emphasis)

- **Factor 2: Own your prompts** — write prompts as files, version control them
- **Factor 3: Own your context window** — assemble context explicitly with code, not implicit framework magic
- **Factor 4: Tools are just structured outputs** — not API endpoints
- **Factor 5: Unify execution state and business state**
- **Factor 6: Launch/Pause/Resume with simple APIs**
- **Factor 8: Own your control flow** — explicitly program the loop
- **Factor 9: Compact Errors into Context Window** — errors as context, not exceptions
- **Factor 10: Small, Focused Agents**
- **Factor 12: Make your agent a stateless reducer** — given state + event, return new state
- **Appendix 13: Pre-fetch all the context you might need**

### Core thesis

> Agents, at least the good ones, don't follow the "here's your prompt, here's a bag of tools, loop until you hit the goal" pattern. Rather, they are comprised of mostly just software.

### Initial event → loop pattern

```python
initial_event = {"message": "..."}
context = [initial_event]
while True:
  next_step = await llm.determine_next_step(context)
  context.append(next_step)

  if (next_step.intent == "done"):
    return next_step.final_answer

  result = await execute_step(next_step)
  context.append(result)
```

### Why it matters for context engineering

- Explicitly programs the context assembly step — no implicit framework context
- Factor 9 (compact errors) directly corresponds to Breunig's "Context Pruning" tactic
- Factor 3 (own context window) maps to LangChain's "you decide exactly what goes into your LLM"
- Factor 12 (stateless reducer) is the architectural pattern that makes context re-derivable rather than accumulated

### Cited by

- LangChain "The rise of context engineering" header image (Dex Horthy on Twitter)
- LlamaIndex "Files Are All You Need"
- Anthropic "How to Fix Your Context" reference list

### Repo metrics (as of fetch)

- 25.5k stars, 1.9k forks
- 273 commits on main
