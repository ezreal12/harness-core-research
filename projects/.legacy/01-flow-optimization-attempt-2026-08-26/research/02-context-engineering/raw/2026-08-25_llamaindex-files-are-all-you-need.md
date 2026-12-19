# LlamaIndex — Files Are All You Need

- URL: https://www.llamaindex.ai/blog/files-are-all-you-need
- fetched_at: 2026-08-25
- source_type: vendor-docs (blog)
- recency: 2026
- license: © LlamaIndex
- axis: 02 (also relevant to axes 01, 07, 11)

## Key claims

**Published Jan 15, 2026. Author: Jerry Liu (LlamaIndex co-founder).**

### Three ways files are being used

1. **Long-running conversation history** — primary way agents store and search longer-running conversation histories.
2. **Massive external context retrieval** — replacing naive RAG patterns; agents use `cat`/`ls`/`grep` instead of vector search.
3. **Skills** — equip agents and bypass MCP altogether (files + CLI + code interpreter + web fetch).

### Quoted from Dex Horthy / Cursor

> Once you trigger compaction, the agent inevitably gets amnesia and isn't able to fulfill the rest of the task reliably.

> Cursor's blog post showed their approach towards storing past chat history as searchable files when context compaction is triggered; this allows the agent to dynamically look up previous conversation history if it feels like its existing context window is insufficient.

### File interface

> Instead of one agent with hundreds of tools, we're evolving towards a world where the agent really only has access to a filesystem and ~5-10 tools:
> - CLI over filesystem
> - code interpreter
> - web fetch

### Skills vs MCP

> Skills might replace MCP. Instead of explicitly giving an agent MCP tools, you could just give it a bunch of files + CLI/code interpreter/web access to do things.

Benefits:
1. Easier to define and share
2. Don't automatically bloat the agent context window (MCP returns 100k+ tokens by default; skills let agents read selectively)
3. Allow arbitrary, more flexible things through code

### Gaps

1. **Parsing non-plaintext docs** — PDFs, Word, Powerpoint, Excel require OCR tools
2. **Scalable File Search** — CLI tools don't scale to massive document collections
3. **File Editing and Generation** — need specialized tools for complex formats
