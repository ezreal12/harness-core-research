# Raw Evidence — Primary Sources Fetched 2026-09-13

This directory contains verbatim excerpts from primary sources cited in the parent report. All quotes are dated 2026-09-13. To re-verify, follow the URL in each section header.

## Why raw evidence is included

Per the user''s active rule files (`anti-fabrication-no-invent.md`, `citation-required.md`, `cove-self-verify.md`), every external claim must be fetched this turn and cited verbatim. This directory preserves the verbatim text snippets used in the main report so they can be re-checked against the live source.

## Evidence index

| File | Source | Fetched | Used in section |
|---|---|---|---|
| `01-owasp-llm01.md` | OWASP LLM01:2025 Prompt Injection page | 2026-09-13 | §1 |
| `02-owasp-llm06.md` | OWASP LLM06:2025 Excessive Agency page | 2026-09-13 | §1, §5 |
| `03-owasp-llm03.md` | OWASP LLM03:2025 Supply Chain page | 2026-09-13 | §6 |
| `04-anthropic-opus-4-5.md` | Anthropic Opus 4.5 announcement | 2026-09-13 | §1 |
| `05-anthropic-3-incidents.md` | Anthropic Investigating three incidents | 2026-09-13 | §1, §10 |
| `06-anthropic-improving-alignment.md` | Anthropic Improving alignment and security | 2026-09-13 | §1, §10 |
| `07-aisi-mythos-incident.md` | UK AISI Incident Report (Mythos 5) | 2026-09-13 | §1, §10 |
| `08-anthropic-building-agents.md` | Anthropic Building Effective Agents | 2026-09-13 | §5 context |
| `09-claude-code-advisories.md` | Claude Code security advisories list (page 1 + 2) | 2026-09-13 | §2 |
| `10-claude-code-cves.md` | Specific Claude Code CVE pages (4 advisories deep-fetched) | 2026-09-13 | §2 |
| `11-opencode-advisories.md` | OpenCode security advisories list | 2026-09-13 | §2 |
| `12-opencode-cves.md` | Specific OpenCode CVE pages (2 advisories deep-fetched) | 2026-09-13 | §2 |
| `13-karpathy-autoresearch.md` | Karpathy autoresearch README | 2026-09-13 | §3, §4 |
| `14-huggingface-incident.md` | Hugging Face security incident disclosure | 2026-09-13 | §3, §10 |
| `15-huggingface-timeline.md` | Hugging Face technical timeline | 2026-09-13 | §3, §10 |
| `16-openai-hf-road-ahead.md` | OpenAI Hugging Face incident and the road ahead | 2026-09-13 | §10 |
| `17-openai-initial-disclosure.md` | OpenAI Hugging Face initial disclosure | 2026-09-13 | §10 |
| `18-mcp-protocol-issues.md` | MCP protocol security issues closed in 2026 | 2026-09-13 | §6 |
| `19-github-mcp-advisories.md` | GitHub Advisory Database — mcp-remote matches | 2026-09-13 | §6 |
| `20-security-research-skill.md` | omO /security-research skill SKILL.md | 2026-09-13 | §8 |
| `21-anthropic-prompt-caching.md` | Anthropic prompt caching docs (data retention reference) | 2026-09-13 | §3 |

## Fetch methodology

- All fetches via `webfetch` tool with `format=markdown`.
- Where the source is an HTML page with heavy nav chrome, only the relevant section is reproduced here.
- CVSS scores, CVE IDs, and CWE IDs are quoted **verbatim** from the GitHub Security Advisory pages. Do not modify.

## Sources NOT fetched (gaps)

These were attempted but failed (404, 403, rate-limited, or non-existent):

- <https://github.com/opencode/opencode/security/advisories> → 404. Correct location: <https://github.com/anomalyco/opencode/security/advisories> (fetched successfully).
- <https://github.com/opencode/opencode> → wrong location. Correct: <https://github.com/anomalyco/opencode>.
- <https://github.com/geelen/mcp-remote/security/advisories/GHSA-8g8p-3g79-2cxw> → 404. Repository is `punkpeye/mcp-remote`, no published advisories.
- <https://www.anthropic.com/news/core-defense-mitigations-against-prompt-injection-1a55cbcb25f0469f9bf8c042a8703ae1> → 404.
- <https://embracethered.com/blog/posts/2024/slack-ai-data-exfiltration-from-private-channels/> → 404. Referenced via OWASP LLM06.
- <https://nvd.nist.gov/vuln/detail/CVE-2025-6514> → returned NVD home page only (no detail). Listed as `[unverified]`.
- <https://www.wiz.io/blog/mcp-remote-vulnerability> → 404.
- <https://www.helpnetsecurity.com/2025/07/mcp-remote-vulnerability/> → 404.
- <https://www.anthropic.com/news/tool-use-best-practices> → 404.

For the user''s own verification, these are the URLs to attempt next time the user has direct web access. The OWASP references and Anthropic blog posts are the most reliable primary sources overall.
