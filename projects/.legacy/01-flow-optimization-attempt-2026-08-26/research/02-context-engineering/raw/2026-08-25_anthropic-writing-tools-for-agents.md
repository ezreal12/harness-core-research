# Anthropic — Writing effective tools for agents — with agents

- URL: https://www.anthropic.com/engineering/writing-tools-for-agents
- fetched_at: 2026-08-25
- source_type: vendor-docs (engineering blog)
- recency: 2025
- license: © Anthropic
- axis: 02

## Key claims

**Published Sep 11, 2025. Author: Ken Aizawa.**

### Why tools matter for context

> More tools don't always lead to better outcomes. A common error we've observed is tools that merely wrap existing software functionality or API endpoints — whether or not the tools are appropriate for agents. This is because agents have distinct "affordances" to traditional software — that is, they have different ways of perceiving the potential actions they can take with those tools.

### Key principles

1. **Choosing the right tools** — "build a few thoughtful tools targeting specific high-impact workflows". Examples:
   - Instead of `list_users` + `list_events` + `create_event` → one `schedule_event`
   - Instead of `read_logs` → `search_logs` returning only relevant lines

2. **Namespacing** — group related tools under common prefixes (`asana_search`, `jira_search`). Helps agents select the right tool.

3. **Returning meaningful context** — prioritize `name`, `image_url`, `file_type` over UUIDs / MIME types. "Resolve arbitrary alphanumeric UUIDs to more semantically meaningful and interpretable language ... significantly improves Claude's precision in retrieval tasks by reducing hallucinations."

4. **Optimizing tool responses for token efficiency** — pagination, range selection, filtering, truncation. "For Claude Code, we restrict tool responses to 25,000 tokens by default."

5. **Prompt-engineering tool descriptions** — like writing a docstring for a junior developer. "Small refinements to tool descriptions can yield dramatic improvements."

### Concrete metrics cited

> Claude Sonnet 3.5 achieved state-of-the-art performance on the SWE-bench Verified evaluation after we made precise refinements to tool descriptions, dramatically reducing error rates and improving task completion.

### Format sensitivity

> Even your tool response structure — for example XML, JSON, or Markdown — can have an impact on evaluation performance: there is no one-size-fits-all solution.

### Tool response verbosity enum

```text
enum ResponseFormat {
   DETAILED = "detailed",
   CONCISE = "concise"
}
```

Example: ~206 tokens (detailed) vs ~72 tokens (concise) — ~⅓ the tokens.
