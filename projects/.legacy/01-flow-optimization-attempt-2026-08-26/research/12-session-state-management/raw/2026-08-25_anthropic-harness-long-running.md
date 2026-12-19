# Harness design for long-running application development (Anthropic Engineering)

- URL: https://www.anthropic.com/engineering/harness-design-long-running-apps
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026-03-24
- license: unknown (Anthropic blog)
- axis: 12 — session-state-management

## Key passages for axis 12

### Two distinct long-running recovery modes: compaction vs context reset
> "First is that models tend to lose coherence on lengthy tasks as the context window fills (see our post on context engineering). Some models also exhibit "context anxiety," in which they begin wrapping up work prematurely as they approach what they believe is their context limit. Context resets—clearing the context window entirely and starting a fresh agent, combined with a structured handoff that carries the previous agent's state and the next steps—addresses both these issues.
>
> This differs from compaction, where earlier parts of the conversation are summarized in place so the same agent can keep going on a shortened history. While compaction preserves continuity, it doesn't give the agent a clean slate, which means context anxiety can still persist. A reset provides a clean slate, at the cost of the handoff artifact having enough state for the next agent to pick up the work cleanly. In our earlier testing, we found Claude Sonnet 4.5 exhibited context anxiety strongly enough that compaction alone wasn't sufficient to enable strong long task performance, so context resets became essential to the harness design."

### Claude Agent SDK's automatic compaction handles context growth along the way
> "The agents were run as one continuous session across the whole build, with the Claude Agent SDK's automatic compaction handling context growth along the way."

### Initializer/coding-agent decomposition with handoff artifacts across sessions
> "We've previously shown that harness design has a substantial impact on the effectiveness of long running agentic coding. In an earlier experiment, we used an initializer agent to decompose a product spec into a task list, and a coding agent that implemented the tasks one feature at a time before handing off artifacts to carry context across sessions."

### Ralph Wiggum pattern in community
> "The broader developer community has converged on similar insights, with approaches like the 'Ralph Wiggum' method using hooks or scripts to keep agents in continuous iteration cycles."

### Multi-agent arch (planner / generator / evaluator) negotiates sprint contracts via files
> "Communication was handled via files: one agent would write a file, another agent would read it and respond either within that file or with a new file that the previous agent would read in turn. The generator then built against the agreed-upon contract before handing the work off to QA. This kept the work faithful to the spec without over-specifying implementation too early."

### Opus 4.6 removed the need for context resets / sprint decomposition
> "Given the improvements in Opus 4.6, there was good reason to believe that the model could natively handle the job without this sort of decomposition."
> "Opus 4.5 largely removed that behavior on its own, so I was able to drop context resets from this harness entirely."

### DAW build numbers (Planner/Build/QA per round)
- Planner 4.7 min, $0.46
- Build (Round 1) 2 hr 7 min, $71.08
- QA (Round 1) 8.8 min, $3.24
- Build (Round 2) 1 hr 2 min, $36.89
- QA (Round 2) 6.8 min, $3.09
- Build (Round 3) 10.9 min, $5.88
- QA (Round 3) 9.6 min, $4.06
- Total V2 Harness: 3 hr 50 min, $124.70

### Cost amplification by orchestration
> "This solves the core issue, but adds orchestration complexity, token overhead, and latency to each harness run."
