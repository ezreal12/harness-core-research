# Raw snapshot — Anthropic "Scaling Managed Agents: Decoupling the brain from the hands"

- URL: https://www.anthropic.com/engineering/managed-agents
- Fetched: 2026-08-25
- Source type: vendor-blog (engineering)
- License: N/A

## Publication metadata
"Published Apr 08, 2026 ... Written by Lance Martin, Gabe Cemaj, and Michael Cohen."

## Header (verbatim)
"Harnesses encode assumptions that go stale as models improve. Managed Agents—our hosted service for long-horizon agent work—is built around interfaces that stay stable as harnesses change."

## Core architecture (verbatim)
"Managed Agents follow the same pattern. We virtualized the components of an agent: a session (the append-only log of everything that happened), a harness (the loop that calls Claude and routes Claude's tool calls to the relevant infrastructure), and a sandbox (an execution environment where Claude can run code and edit files). This allows the implementation of each to be swapped without disturbing the others."

## Decoupling (verbatim)
"The harness leaves the container. Decoupling the brain from the hands meant the harness no longer lived inside the container. It called the container the way it called any other tool: execute(name, input) → string. The container became cattle. If the container died, the harness caught the failure as a tool-call error and passed it back to Claude. ...
Recovering from harness failure. The harness also became cattle. Because the session log sits outside the harness, nothing in the harness needs to survive a crash. When one fails, a new one can be rebooted with wake(sessionId), use getSession(id) to get back the event log, and resume from the last event. During the agent loop, the harness writes to the session with emitEvent(id, event) in order to keep a durable record of events."

## Session ≠ context window (verbatim)
"The session is not Claude's context window. Long-horizon tasks often exceed the length of Claude's context window, and the standard ways to address this all involve irreversible decisions about what to keep. ... In Managed Agents, the session provides this same benefit, serving as a context object that lives outside Claude's context window. But rather than be stored within the sandbox or REPL, context is durably stored in the session log. The interface, getEvents(), allows the brain to interrogate context by selecting positional slices of the event stream. ... Any fetched events can also be transformed in the harness before being passed to Claude's context window. These transformations can be whatever the harness encodes, including context organization to achieve a high prompt cache hit rate and context engineering. We separated the concerns of recoverable context storage in the session and arbitrary context management in the harness because we can't predict what specific context engineering will be required in future models."

## Many brains, many hands (verbatim)
"Decoupling the brain from the hands makes each hand a tool, execute(name, input) → string: a name and input go in, and a string is returned. That interface supports any custom tool, any MCP server, and our own tools. The harness doesn't know whether the sandbox is a container, a phone, or a Pokémon emulator. And because no hand is coupled to any brain, brains can pass hands to one another."

## Performance (verbatim)
"Using this architecture, our p50 TTFT dropped roughly 60% and p95 dropped over 90%."

## Key claim for axis 06
This 2026 vendor post formalizes the agent loop as a "session log" interface plus a "harness" that converts events into context. Tool calls and tool results are entries in the session log. The brain (orchestrator) can fetch arbitrary slices via getEvents() and re-compose context for any LLM call. Multi-brain → multi-hand means sub-agents are themselves tools with the execute(name, input) → string interface, so sub-agent results are text strings appended to the parent session log just like tool results. This is the cleanest published framing of "sub-agent result re-composition" as a generalization of "tool result re-composition."