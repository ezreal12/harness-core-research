# Raw snapshot: Anthropic — Memory tool reference docs
- URL: https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- Fetched: 2026-08-25
- Format: vendor-docs
- License: © Anthropic

# Memory tool

The memory tool lets Claude store and retrieve information across conversations in a directory of memory files. Claude can create, read, update, and delete files that persist between sessions, building up knowledge over time without keeping everything in the context window.

**Memory supports just-in-time context retrieval.** Rather than loading all relevant information up front, an agent records what it learns in memory files and reads them back on demand. This keeps the active context focused on the current task, which matters for long-running sessions that would otherwise overwhelm the context window.

**The memory tool operates client-side: Claude requests file operations, and your application executes them.** You control where and how the data is stored through your own infrastructure.

## How it works

When the memory tool is enabled, Claude automatically checks its memory directory before starting a task. As it works, Claude stores what it learns in files under `/memories` and reads them back in later conversations to continue earlier work.

The `/memories` path is a prefix that your handler maps onto real storage, such as a per-user directory or keys in a database. Memory lives entirely in your application. A later conversation continues from the same memory when it sends the same `tools` entry and your handler serves the same store.

## Use cases

- Maintain project context across multiple agent sessions
- Apply lessons from past interactions, decisions, and feedback to new tasks
- Build up a knowledge base over time

## Tool commands

Your client-side implementation must handle six commands:
- `view` — directory listing or file contents with line numbers (line numbers width 6, tab separator, 1-indexed)
- `create` — creates a new file (or overwrites if exists)
- `str_replace` — replaces verbatim text in a file
- `insert` — inserts text at a specific line
- `delete` — deletes a file or directory (recursive)
- `rename` — renames or moves a file or directory

## Security considerations

- Validate that all paths start with `/memories`
- Reject paths containing traversal sequences (`../`, `..\\`)
- Watch for URL-encoded traversal sequences (`%2e%2e%2f`)
- Path traversal protection is required — `/memories/../../secrets.env` is a real attack

## Path traversal example

> A malicious path such as `/memories/../../secrets.env` can reach files outside the `/memories` directory. Your implementation must validate every path in every command to prevent directory traversal attacks.

## Multisession software development pattern

1. Initializer session — first session sets up memory files (progress log, feature checklist, init script)
2. Subsequent sessions — open by reading those memory files
3. End-of-session update — progress log updated with completed/remaining work

## Auto-injected prompt

When the memory tool is present in your request's `tools`, the API automatically adds:

```
IMPORTANT: ALWAYS VIEW YOUR MEMORY DIRECTORY BEFORE DOING ANYTHING ELSE.
MEMORY PROTOCOL:
1. Use the `view` command of your `memory` tool to check for earlier progress.
2. ... (work on the task) ...
   - As you make progress, record status / progress / thoughts etc in your memory.
ASSUME INTERRUPTION: Your context window might be reset at any moment, so you risk losing any progress that is not recorded in your memory directory.
```