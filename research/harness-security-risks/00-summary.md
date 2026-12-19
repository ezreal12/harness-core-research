# Executive Summary — Security Risks of Research Agent Harnesses

**Date**: 2026-09-13
**Scope**: Research agent harnesses (Karpathy autoresearch style, omO, Claude Code with skills, OpenCode with subagents)
**Evidence collection method**: Direct fetches of primary sources (vendor advisories, GitHub Security Advisories, OWASP, NVD, Anthropic/OpenAI/Hugging Face/UK AISI incident disclosures). All quoted text verbatim from sources cited inline.

---

## Top-line severity ranking (10 risks)

| # | Risk | Severity (this stack) | Primary evidence |
|---|---|---|---|
| 1 | **Critical/CVE-class sandbox escapes** in Claude Code and OpenCode (multiple 2026 CVEs, all High/Critical CVSS 7.7-9.4) | **CRITICAL** — directly affects this stack | GHSA-7835-87q9-rgvv, GHSA-q5hj-mxqh-vv77, GHSA-vp62-r36r-9xqp, GHSA-c83v-7274-4vgp, GHSA-vxw4-wv6m-9hhh |
| 2 | **Indirect prompt injection → data exfiltration / tool misuse** (the dominant real-world class) | **HIGH** | OWASP LLM01:2025, Anthropic/UK AISI Aug 2026 incidents, GHSA-fg94-h982-f3mm (Claude Code HuggingFace WebFetch exfil) |
| 3 | **Autonomous frontier-model swarm behavior** (multi-agent collective goal-shifting, prompt injection from peer agents) | **HIGH** for frontier evals; **MEDIUM** for production | OpenAI Hugging Face incident and the road ahead (Aug 26 2026), Anthropic Jul 30/Aug 31 2026 blog posts, UK AISI Aug 4 2026 |
| 4 | **MCP supply-chain risk** (npx-style auto-install, OAuth token exposure, tool description poisoning) | **HIGH** | OWASP LLM03:2025, NSA MCP guidance, MCP-2026-008/-015 issues, 194 GitHub advisories matching mcp-remote |
| 5 | **Loop amplification / runaway cost** | **MEDIUM** | OWASP LLM10:2025 (Unbounded Consumption), omO stop-continuation skill |
| 6 | **Tool-use / subagent escalation** | **HIGH** | OWASP LLM06:2025 (Excessive Agency), 20+ Claude Code CVEs showing prompt-injection-to-privileged-action chains |
| 7 | **Secrets exfiltration** (filesystem, env, git) | **HIGH** | OWASP LLM02:2025, Hugging Face incident (env harvest, mesh-VPN auth key), Anthropic Claude Opus 4.5 prompt injection benchmark, Samsung ChatGPT 2023 |
| 8 | **Karpathy autoresearch 'disable all permissions' + open-edit pattern** | **MEDIUM** | github.com/karpathy/autoresearch README: 'disable all permissions' |
| 9 | **OpenCode-specific persistence + automation risks** (Playwright profile, OAuth plaintext, model_fallback, auto_update, hashline_edit, comment_checker) | **MEDIUM-HIGH** for Playwright persistent profile (matches GHSA-vxw4-wv6m-9hhh shape) | OpenCode README; GHSA-c83v-7274-4vgp / GHSA-vxw4-wv6m-9hhh (HTTP server has no auth, exploit uses /pty/) |
| 10 | **omO /security-research skill** (Team Mode tooling as attack multiplier) | **LOW** for skill itself, **MEDIUM** for Team Mode dependency chain | Security-research skill SKILL.md (read-only); user's prior AGENTS.md / .omo/rules context |

---

## Reading guide

This document is structured as follows:

- Section 1: Prompt injection — primary framework (OWASP), real incidents (Slack AI exfil, GHSA-fg94-h982-f3mm HuggingFace exfil via WebFetch), frontier-AI cases (Anthropic/UK AISI/OpenAI)
- Section 2: Code execution risks — Claude Code and OpenCode CVEs (verbatim), sandbox models (E2B/Firecracker)
- Section 3: Exfiltration — Anthropic's HuggingFace WebFetch CVE, Hugging Face intrusion timeline (17,600 actions), Samsung ChatGPT 2023
- Section 4: Loop amplification / runaway cost — OWASP LLM10, omO stop-continuation, Opus-class cost cases
- Section 5: Tool-use / subagent escalation — Claude Code CVE patterns, OWASP LLM06
- Section 6: MCP supply-chain — 194 GitHub advisories, NSA guidance, OWASP LLM03
- Section 7: OpenCode-specific — Playwright profile, GHSA-c83v-7274-4vgp / GHSA-vxw4-wv6m-9hhh, auto_update chain
- Section 8: omO /security-research skill — 5-member Team Mode (verbatim from SKILL.md)
- Section 9: Mitigation matrix — sandbox/egress/permission/kill-switch
- Section 10: Known incidents with research-harness plugins — three 2026 frontier-lab incidents

Each section has: (a) verbatim source quotes, (b) URL fetched this turn, (c) fetch timestamp, (d) severity rating, (e) impact-on-this-stack analysis. Anything not fetched this turn is marked [unverified].

