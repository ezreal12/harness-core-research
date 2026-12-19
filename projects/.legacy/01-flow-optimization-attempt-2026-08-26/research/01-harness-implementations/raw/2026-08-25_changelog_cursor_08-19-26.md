# Cursor — Cloud Agents and Cursor Harness Improvements (changelog 2026-08-19)

- URL: https://cursor.com/changelog/08-19-26
- fetched_at: 2026-08-25
- source_type: release-notes
- recency: 2026
- license: unknown (Cursor/Anysphere)
- axis: 01-harness-implementations

## Key claims (verbatim where possible)

"We're continuing to improve cloud agents and the Cursor harness so always-on agents can operate as a system, building and shipping software on their own without the need for intervention at each loop."

### Subscriptions
"Cursor can now monitor your PRs, watch a Slack thread, or run scheduled tasks. Cursor Agent subscribes to an event source (a thread or conversation) and wakes when something happens."

### Custom modes
"Use any skill as a Custom Mode: a skill that stays pinned in the chat. Custom modes keep agents focused on a skill - you can think about it like 'always on' skills."

### Subagents on their own machines
"Subagents can now run on their own virtual machines. Each gets an isolated copy of the project with clean context in its own cloud environment. Have subagents test the parent agent's changes in fresh environments or swarm independent fixes without collisions."

### /goal
"Use `/goal` to give the agent a long-lived objective to work towards until it's fully complete."

### Steering improvements
"You can now send a message to steer the agent while it's working without interruption. Follow-ups wait for the next tool call instead of cutting the agent off mid-action."

## Architecture significance

- "**Cursor harness**" is now an explicit term used by Cursor themselves — they have an internal concept of "the harness" with version-controlled improvements.
- **Custom modes** = "always on" skills that are permanently in the system prompt. This is a third state between ephemeral Skills and persistent CLAUDE.md.
- **Subagents on their own VMs** = the cleanest possible context isolation: each subagent gets a clean filesystem AND clean context. Direct corroboration of the Claude Code subagent principle (separate context window).
- **Subscriptions** = event-driven reentry to a session — relevant to axis 12 (session state).
- **/goal** = a long-running agent mode — relevant to axis 12.
- **Steering without interruption** = the queue/followup mechanism — message ordering matters.

## Notable for axis 01

- This changelog is the most explicit description of the Cursor harness as of mid-2026.
- "Subagents on their own machines with clean context" — confirms Cursor follows the Claude Code pattern (separate context per subagent) AND extends it with VM-level isolation.
- "Custom modes" = always-on skills → an axis-02 finding (always-on vs on-demand skills).
- Should be cross-referenced with the "agent swarms" blog post for the full picture.