# Raw snapshot — Cognition "Don't Build Multi-Agents" (Walden Yan, 06.12.25)

- URL: https://www.cognition.ai/blog/dont-build-multi-agents
- Fetched: 2026-08-25
- Source type: blog (vendor / Devin team)
- License: N/A

## Two principles (verbatim)
"1. Share context
2. Actions carry implicit decisions"

## Multi-agent failure argument (verbatim)
"In some cases, libraries such as swarm by OpenAI and autogen by Microsoft actively push concepts which I believe to be the wrong way of building agents. Namely, using multi-agent architectures ...
Suppose your Task is 'build a Flappy Bird clone'. This gets divided into Subtask 1 'build a moving game background with green pipes and hit boxes' and Subtask 2 'build a bird that you can move up and down'.
It turns out subagent 1 actually mistook your subtask and started building a background that looks like Super Mario Bros. Subagent 2 built you a bird, but it doesn't look like a game asset and it moves nothing like the one in Flappy Bird. Now the final agent is left with the undesirable task of combining these two miscommunications."

## Refined principle (verbatim)
"Principle 1: Share context, and share full agent traces, not just individual messages"
"Principle 2: Actions carry implicit decisions, and conflicting decisions carry bad results"

## Linear single-agent loop recommendation (verbatim)
"The simplest way to follow the principles is to just use a single-threaded linear agent:
[diagram of Task → Agent → Tool calls → Final answer]
Here, the context is continuous. However, you might run into issues for very large tasks with so many subparts that context windows start to overflow."

## Compression sub-agent pattern (verbatim)
"In this world, we introduce a new LLM model whose key purpose is to compress a history of actions & conversation into key details, events, and decisions. This is hard to get right. It takes investment into figuring out what ends up being the key information and creating a system that is good at this. Depending on the domain, you might even consider fine-tuning a smaller model (this is in fact something we've done at Cognition).
The benefit you get is an agent that is effective at longer contexts. You will still eventually hit a limit though."

## Claude Code sub-agent pattern (verbatim, dated June 2025)
"As of June 2025, Claude Code is an example of an agent that spawns subtasks. However, it never does work in parallel with the subtask agent, and the subtask agent is usually only tasked with answering a question, not writing any code. Why? The subtask agent lacks context from the main agent that would otherwise be needed to do anything beyond answering a well-defined question. And if they were to run multiple parallel subagents, they might give conflicting responses, resulting in the reliability issues we saw with our earlier examples of agents. The benefit of having a subagent in this case is that all the subagent's investigative work does not need to remain in the history of the main agent, allowing for longer traces before running out of context. The designers of Claude Code took a purposefully simple approach."

## Edit-apply model history (verbatim)
"In 2024, many models were really bad at editing code. A common practice among coding agents, IDEs, app builders, etc. (including Devin) was to use an 'edit apply model.' The key idea was that it was actually more reliable to get a small model to rewrite your entire file, given a markdown explanation of the changes you wanted, than to get a large model to output a properly formatted diff."

## Key claim for axis 06
Cognition/Devin's stance is that **full agent traces must be shared with sub-agents, not individual messages** — otherwise sub-agent outputs carry implicit decisions the parent cannot reconcile. They explicitly endorse Claude Code's pattern where a sub-agent is read-only (asks questions, doesn't write code) so it doesn't pollute the parent's context with conflicting edits. They propose a "compression sub-agent" as the canonical re-composition step — i.e., a dedicated LLM whose sole job is to summarize prior history into key decisions, which is then merged back into the parent context. This is the strongest published critique of sub-agent result re-composition patterns and the most concrete counter-recommendation.