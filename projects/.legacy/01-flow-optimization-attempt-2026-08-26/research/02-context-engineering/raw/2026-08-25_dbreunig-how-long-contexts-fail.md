# Drew Breunig — How Long Contexts Fail

- URL: https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html
- fetched_at: 2026-08-25
- source_type: blog
- recency: 2025
- license: CC BY-NC 4.0
- axis: 02

## Key claims

**Published Jun 22, 2025.**

> Long contexts kneecapped RAG enthusiasm (no need to find the best doc when you can fit it all in the prompt!), enabled MCP hype (connect to every tool and models can do any job!), and fueled enthusiasm for agents.

> But in reality, longer contexts do not generate better responses. Overloading your context can cause your agents and applications to fail in surprising ways.

### Four Context Fails taxonomy

1. **Context Poisoning** — when a hallucination or other error makes it into the context, where it is repeatedly referenced. (Cites Gemini 2.5 Pokémon report.)

2. **Context Distraction** — when a context grows so long that the model over-focuses on the context, neglecting what it learned during training.

> While Gemini 2.5 Pro supports 1M+ token context, making effective use of it for agents presents a new research frontier. In this agentic setup, it was observed that as the context grew significantly beyond 100k tokens, the agent showed a tendency toward favoring repeating actions from its vast history rather than synthesizing novel plans.

> For smaller models, the distraction ceiling is much lower. A Databricks study found that model correctness began to fall around 32k for Llama 3.1 405b and earlier for smaller models.

3. **Context Confusion** — when superfluous content in the context is used by the model to generate a low-quality response.

> The Berkeley Function-Calling Leaderboard ... shows that every model performs worse when provided with more than one tool.

> When the team gave a quantized (compressed) Llama 3.1 8b a query with all 46 tools it failed, even though the context was well within the 16k context window. But when they only gave the model 19 tools, it succeeded.

4. **Context Clash** — when you accrue new information and tools in your context that conflicts with other information in the context.

> The Microsoft/Salesforce team ... modified benchmark prompts to look like multi-step exchanges ... The sharded prompts yielded dramatically worse results, with an average drop of 39%. ... OpenAI's vaunted o3's score dropped from 98.1 to 64.1.

> LLMs often make assumptions in early turns and prematurely attempt to generate final solutions, on which they overly rely.

### Closing

> Fortunately, there are solutions! In an upcoming post we'll cover techniques for mitigating or avoiding these issues, from methods for dynamically loading tools to spinning up context quarantines.
