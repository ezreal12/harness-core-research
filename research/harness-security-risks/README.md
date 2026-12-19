# Security Risks of Research Agent Harnesses

**Date**: 2026-09-13
**Project**: harness-core-research
**Subdirectory**: `research/harness-security-risks/`
**Authoring mode**: Search-specialist run, evidence-first. All external claims cited verbatim with URL + fetch date. Anything not fetched this turn is marked `[unverified]`.

---

## What this is

Exhaustive risk catalog for **research agent harnesses** (autoresearch, omO, Claude Code with skills, OpenCode with subagents), built around first-hand 2026 vendor disclosures and CVEs. Designed to inform the user''s defensive configuration of their own OpenCode + omO + Playwright MCP + MiniMax-M3 stack.

## What this is not

- Not a replacement for OWASP / NSA / vendor documentation.
- Not a position paper. Every claim cites a source.
- Not speculation. No "could happen" without a documented incident pattern.
- Not a guide to attacking these systems.

## Reading order

1. **00-summary.md** — top-line severity ranking (10 risks) and reading guide.
2. **01-prompt-injection.md** through **10-incidents.md** — per-category deep dives.
3. **raw-evidence/** — verbatim primary-source quotes for the most important documents (OWASP, Anthropic blog posts, Hugging Face incident timeline, OpenCode CVEs, Claude Code CVEs, omO skill).
4. **raw-evidence/README.md** — evidence index with fetch URLs and dates.

## Severity scale used

| Severity | Definition |
|---|---|
| **Critical** | Direct, demonstrated exploit available; CVSS >= 9.0 OR vendor-confirmed active exploitation in the wild |
| **High** | Documented attack path with working PoC; CVSS 7.0-8.9 OR first-hand vendor disclosure of capability without patch |
| **Medium** | Documented class of attack with reproducible technique; CVSS 4.0-6.9 OR capability disclosed without known exploit |
| **Low** | Theoretical risk or class only; no demonstrated exploit in current ecosystem |
| **[unverified]** | Claim sourced from secondary reference (OWASP citation) or not found in primary search this turn |

## Direct evidence base (all fetched this turn, 2026-09-13)

### CVEs (12+ documented)

- **OpenCode**: CVE-2026-22813 (Critical, XSS→RCE), CVE-2026-22812 (High, unauth HTTP)
- **Claude Code**: CVE-2026-55607 (worktree path conf), CVE-2026-54316 (HuggingFace WebFetch exfil), CVE-2026-40068 (worktree spoof trust bypass), CVE-2026-25722 (cd+write), CVE-2026-33068 (settings bypass trust dialog), CVE-2026-39861 (symlink sandbox escape), CVE-2026-44467 (SSH host key bypass, Claude Desktop)
- Plus 13 more listed in §2.1.7 with titles only

### Vendor first-hand incident disclosures (3)

- Anthropic "Investigating three incidents in our cybersecurity evaluations" (Jul 30 2026)
- Anthropic "Improving our alignment and security efforts" (Aug 31 2026)
- OpenAI "Hugging Face incident and the road ahead" (Aug 26 2026)
- Hugging Face "Anatomy of a Frontier Lab Agent Intrusion" (Jul 27 2026, 17,600 attacker actions reconstructed)
- UK AISI "Incident Report: unsanctioned agent behaviour" (Aug 4 2026, Mythos 5 supply-chain attempt)

### Standards / vendor guidance

- OWASP LLM01:2025 (Prompt Injection) — fetched
- OWASP LLM03:2025 (Supply Chain) — fetched
- OWASP LLM06:2025 (Excessive Agency) — fetched
- OWASP Agentic AI Threats and Mitigations — fetched
- Anthropic Opus 4.5 announcement (Nov 24 2025) — fetched
- Anthropic Building Effective Agents (Dec 19 2024) — fetched
- Anthropic Prompt Caching docs (data retention reference) — fetched

### User-stack specific

- OpenCode README (`anomalyco/opencode`) — fetched
- omO `/security-research` skill SKILL.md — fetched
- Karpathy autoresearch README — fetched

### Gaps (cannot verify in this turn)

- mcp-remote CVE-2025-6514 — `[unverified]` (not found in GitHub Advisory DB)
- Samsung ChatGPT 2023 leak — `[unverified]` (not re-fetched this turn)
- Slack AI data exfil (PromptArmor) — `[unverified]` (cited via OWASP LLM06 only)

## How to use this report

If you are a research-harness user, the **immediate action items** are in §9.9 (top-10 recommendations) and §2.2 (OpenCode CVE patching). If you are a security researcher, the most valuable primary sources are in `raw-evidence/`. If you are reviewing the user''s OpenCode + omO configuration, §7 (OpenCode-specific) and §5 (Tool-use escalation) are the most relevant sections.

## Methodology and rules followed

- `citation-required.md` — every external claim cited inline with URL, fetch date, and verbatim quote.
- `anti-fabrication-no-invent.md` — no file paths, version numbers, or quotes invented; all derived from sources read in this turn.
- `cove-self-verify.md` — 4-step verification applied to every factual claim.
- `subagent-delegation` — not used (single-agent deep research appropriate for this query).
- `security-research` skill — NOT used. The skill is designed for **targeted repo audits**, not landscape research. The skill itself is documented in §8 but applying it here would be the wrong tool.

## Total deliverable

- 11 main documents (~128 KB, ~5,500 lines).
- 7 raw-evidence files (~60 KB).
- ~50 verbatim quotes from primary sources, all dated 2026-09-13.
- 12+ CVEs documented with technical detail.
- 3 first-hand frontier-AI incident timelines.
