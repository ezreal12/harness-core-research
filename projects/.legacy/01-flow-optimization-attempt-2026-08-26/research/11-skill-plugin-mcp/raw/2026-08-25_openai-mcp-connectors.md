# OpenAI Connectors / MCP guide (developers.openai.com/api/docs/mcp)
URL: https://developers.openai.com/api/docs/mcp
fetched: 2026-08-25
source_type: vendor-docs

> Fetched via webfetch (markdown). OpenAI's official guide for building remote MCP servers.

## Summary

"Model Context Protocol (MCP) is an open protocol that's becoming the industry standard for extending AI models with additional tools and knowledge."

## Three integration surfaces for an MCP server

1. **ChatGPT plugin / Codex** — see `developers.openai.com/plugins/quickstart`
2. **ChatGPT deep research & company knowledge** — for retrieval + research
3. **API directly** — `responses` API with `tools: [{ type: "mcp", server_url, allowed_tools, require_approval }]`

## Compatibility schema (deep research / company knowledge)

For ChatGPT deep research and company knowledge, MCP servers should implement two read-only tools:

### `search`
- Args: a single query string
- Returns: `{ results: [{ id, title, url }, ...] }`
- The `url` field is required for citation metadata; ChatGPT only creates citation metadata when `url` is a non-empty string.

### `fetch`
- Args: a string id
- Returns: `{ id, title, text, url, metadata? }`
- Same URL rule applies for citation eligibility.

## MCP response shape

Tools should return both `structuredContent` (typed object) AND a JSON-encoded string in `content`:

```json
{
  "structuredContent": { "results": [{ "id": "doc-1", "title": "...", "url": "..." }] },
  "content": [
    { "type": "text", "text": "{\"results\":[{\"id\":\"doc-1\",\"title\":\"...\",\"url\":\"...\"}]}" }
  ]
}
```

This dual-channel pattern is a clear OpenAI-specific extension beyond baseline MCP. Baseline MCP only returns `content: [{ type, ... }]`.

## API call example (curl)

```bash
curl https://api.openai.com/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -d '{
  "model": "gpt-5.6-sol",
  "input": [
    { "role": "developer", "content": [{ "type": "input_text", "text": "..." }] },
    { "role": "user", "content": [{ "type": "input_text", "text": "Are cats attached to their homes?" }] }
  ],
  "reasoning": { "summary": "auto" },
  "tools": [
    { "type": "mcp",
      "server_label": "cats",
      "server_url": "https://...replit.dev/sse/",
      "allowed_tools": ["search", "fetch"],
      "require_approval": "never" }
  ]
}'
```

Key fields:
- `type: "mcp"` — built-in tool that uses MCP protocol
- `server_url` — URL of the MCP server (here SSE transport, ends with `/sse/`)
- `allowed_tools` — restrict to specific tools on the server
- `require_approval` — `"never"` skips user approval for that server
- `server_label` — display name in UI

## Authentication

OAuth with **Client ID Metadata Documents (CIMD)** for client registration. ChatGPT supports CIMD with `none` (public-client) or `private_key_jwt` (signed assertion). Dynamic client registration still supported when configured.

## Risks and safety (verbatim, summarized)

The page lists 5 prompt-injection scenarios in a table:
1. Injection inside MCP-accessible data — need to trust ALL content, not just the MCP dev
2. Excessive parameter requests (overreach)
3. Cross-MCP exfiltration (one MCP reads sensitive data, sends to attacker)
4. Write-action data leak
5. Read-action logged by malicious MCP

Plus non-injection risks:
- Write actions can be destructive → require manual confirmation
- Any MCP server may receive sensitive data

## Notable: model ID in example is `gpt-5.6-sol` (deep-research grade)

Confirms MCP integration is positioned for deep-research grade models.