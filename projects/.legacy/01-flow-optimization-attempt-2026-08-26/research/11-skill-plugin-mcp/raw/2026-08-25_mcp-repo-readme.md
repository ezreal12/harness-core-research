# MCP repository README (modelcontextprotocol/modelcontextprotocol)
URL: https://github.com/modelcontextprotocol/modelcontextprotocol
fetched: 2026-08-25
source_type: oss-repo

## Repository metadata

- Org: modelcontextprotocol (official)
- License: MIT
- Stars: ~9.0k, Forks: ~1.7k
- Repo contents:
  - MCP specification (source of truth)
  - MCP protocol schema (TypeScript source → JSON Schema mirror)
  - Official MCP documentation (Mintlify build → modelcontextprotocol.io)
  - `schema/2025-11-25/schema.ts` and `.json` (most recent stable schema in repo at fetch time)
  - `docs/`, `blog/`, `plugins/mcp-spec/`, `seps/` (specification enhancement proposals)
  - Also: `.claude-plugin/` and `CLAUDE.md` (note: the repo itself uses Claude Code / Claude Skills to develop MCP)

## Schema versions observed

- Repo latest schema path: `schema/2025-11-25/`
- modelcontextprotocol.io spec landing URL shows `2025-06-18` (older stable)
- Architecture overview page shows `_meta` field with `2026-07-28` (newest, mentioned as upcoming in `_meta` examples)

So there are at least three schema generations in flight:
1. 2025-06-18 (the previous "official" spec landing page)
2. 2025-11-25 (repo schema folder)
3. 2026-07-28 (newest, used in docs examples)

## Authors

MCP was created by David Soria Parra (@dsp) and Justin Spahr-Summers (@jspahrsummers).