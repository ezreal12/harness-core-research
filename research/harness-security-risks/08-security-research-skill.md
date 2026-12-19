# 8. omO `/security-research` Skill — Verbatim Analysis

**Severity: LOW for the skill itself; MEDIUM for Team Mode dependency chain**

**Source**: `~/.cache/opencode/skills/security-research/SKILL.md` (fetched 2026-09-13, via the skill tool)

The skill directory contains **only SKILL.md** — no references/, no scripts/, no examples/. This is notable: many skills ship supporting documentation in `references/`.

---

## 8.1 What the skill does (verbatim from SKILL.md)

> "# Security Research - Team Mode Vulnerability Audit
>
> Use this skill to run a parallel security audit that separates real exploitability from generic concern. The team has 3 vulnerability hunters and 2 PoC engineers."

---

## 8.2 Hard preconditions (verbatim)

The skill mandates:

> "1. `team_*` tools are available. If not, stop and tell the user: `security-research requires team-mode. Set team_mode.enabled: true in your oh-my-openagent config, restart opencode, then retry.`
> 2. You are in the main session, not a background subagent.
> 3. You have a concrete target: repository, diff range, PR, release candidate, path list, or threat surface.
>
> If the user provided no target, audit the current repository and current branch diff against its upstream or merge base. If there is no diff, audit the security-sensitive surfaces in the working tree."

---

## 8.3 Severity scoring frame (verbatim)

> "Use these references as the scoring frame:
> - CWE for root-cause weakness classification: https://cwe.mitre.org/
> - OWASP WSTG for test methodology: https://devguide.owasp.org/en/06-verification/01-guides/01-wstg/
> - OWASP ASVS for control verification: https://owasp.org/www-project-application-security-verification-standard/
> - CVSS v4.0 for exploitability and impact scoring: https://www.first.org/cvss/v4.0/specification-document
>
> Rules:
> - No severity without an attack path.
> - No critical or high finding without concrete exploit preconditions and impact.
> - Keep CWE category separate from severity.
> - Prefer a small, reproducible PoC over theoretical language.
> - Never run destructive exploits against real services or third-party systems.
> - Use local fixtures, toy payloads, dry runs, or static proof when real execution would be unsafe."

---

## 8.4 The 5-member team roster (verbatim)

| Member | Kind | Category | Role |
|---|---|---|---|
| `surface-hunter` | category | `deep` | Map entry points, trust boundaries, attacker-controlled inputs, data sinks, privilege transitions, and sensitive assets. Return evidence with file paths and exact functions. Do not assign severity unless you can name an attack path. |
| `auth-data-hunter` | category | `ultrabrain` | Hunt auth, authorization, data isolation, injection, SSRF, credential exposure, and confused-deputy flaws. Reason from attacker capability to impact. Return only findings with concrete exploit preconditions, CWE candidates, and verification steps. |
| `runtime-supply-hunter` | category | `unspecified-high` | Hunt filesystem, subprocess, archive extraction, dependency, hook, MCP, config, and environment-variable risks. Check path traversal, command injection, unsafe downloads, permission boundaries, and supply-chain assumptions. Cite file paths and commands used. |
| `poc-engineer-a` | category | `unspecified-high` | Build minimal safe PoCs for candidate findings. Use toy inputs and local-only execution. Your job is to prove or disprove exploitability, not to broaden scope. Report exact reproduction steps and expected output. |
| `poc-engineer-b` | category | `deep` | Independently reproduce candidate findings and try to falsify them. Downgrade anything without a working path. If a PoC is unsafe to run, design a safe static or dry-run proof and explain the limit. |

**Verbatim call template**:

```typescript
team_create({
  inline_spec: {
    name: "security-research",
    description: "Parallel exploitability-driven security research team.",
    members: [
      { name: "surface-hunter", kind: "category", category: "deep",
        prompt: "You map attack surface..." },
      { name: "auth-data-hunter", kind: "category", category: "ultrabrain",
        prompt: "You hunt auth, authorization..." },
      { name: "runtime-supply-hunter", kind: "category", category: "unspecified-high",
        prompt: "You hunt filesystem, subprocess..." },
      { name: "poc-engineer-a", kind: "category", category: "unspecified-high",
        prompt: "You build minimal safe PoCs..." },
      { name: "poc-engineer-b", kind: "category", category: "deep",
        prompt: "You independently reproduce..." }
    ]
  }
})
```

> "If a category is unavailable, retry once by replacing only that category with `unspecified-high`. Do not reduce the team below 5 members."

---

## 8.5 Workflow phases (verbatim)

### Phase 0: Scope and Baseline

Collect: target scope, branch/base/diff/changed files, security-sensitive directories, existing tests, user constraints (no network, no destructive tests).

> "Use `rg`, `git diff`, `git log`, LSP, and existing tests before assigning work."

### Phase 1: Independent Hunter Pass

> "Send one prompt to the 3 hunters: Audit target: ... Find candidate vulnerabilities in your assigned role. For each candidate include: title, affected file/function, attacker capability, attack path, impact, CWE candidate, exact evidence, safe verification idea. Reject generic hardening advice. Return only candidates with a plausible path."

> "Wait for all hunters."

### Phase 2: PoC Pass

> "Deduplicate hunter candidates. Send the strongest candidates to both PoC engineers. Each PoC engineer must return: Reproduced, falsified, or unsafe-to-run. Exact commands, fixtures, or static proof. Observed output or reason it fails. Severity recommendation using exploitability and impact. Downgrade rationale for anything not reproduced."

### Phase 3: Cross-Check

> "Send the PoC results back to all 5 members. Ask every member: Which findings survive? Which findings should be downgraded or removed? What remediation is smallest and specific? What regression test would prevent recurrence?"

### Phase 4: Final Report

```markdown
## Security Research Result
### Verdict
PASS | PASS WITH FINDINGS | BLOCK
### Scope
- Target:
- Base/diff:
- Commands run:
### Findings
| Severity | Title | CWE | Exploitability | Impact | PoC | Fix |
### Finding Details
(per finding: Evidence, Attack path, PoC, Severity rationale, Minimal fix, Regression check)
### Downgraded or Rejected Candidates
| Candidate | Reason |
### Residual Risk
- What was not tested and why.
```

> "Lead with the verdict. Do not bury blocking issues. Do not report speculative findings as vulnerabilities. Do not claim CVSS precision unless you actually scored the metrics. Include exact file paths and commands for every surviving finding. If no findings survive PoC, say that plainly and list residual risk."

---

## 8.6 What this skill is good for

- **Targeted repo audits**: pre-merge security review of a code change.
- **Threat-model-driven sweeps**: code, auth, runtime, supply chain in parallel.
- **CVSS-grounded findings**: explicit scoring rules prevent severity inflation.

## 8.7 What this skill is NOT good for

- **Audit of running services**: the workflow assumes static analysis + local PoC.
- **Adversarial training against frontier models**: requires Anthropic-grade classifier infrastructure (see §10).
- **Compliance audits** (SOC2, ISO 27001): different output format and evidence chain.

## 8.8 Risks in the skill itself

1. **No references directory** — unusual for OpenCode skills. The skill may be incomplete or aspirational.
2. **Team Mode dependency** — the skill explicitly requires `team_*` tools, which the user''s omO config has enabled (per AGENTS.md: `[opencode].team_mode.enabled: true`).
3. **Cross-contamination via team prompt**: when 5 parallel agents read the target codebase, any one of them finding a malicious payload (e.g. in a `node_modules/` typo-squat dependency) could pass it to the others via shared state. This is OWASP T12 (agent communication poisoning).
4. **No mention of MCP / external supply chain** — the skill focuses on filesystem/source code, not on the agent''s own MCP servers. A real audit should also check `opencode.jsonc.mcp` for unauthenticated servers (mirrors CVE-2026-22812).
5. **No mention of prompt injection** in the audit scope — the skill audits the *target*, not the *harness*. The OpenCode / Claude Code CVEs in §2 are *harness* vulnerabilities, not target vulnerabilities. A self-audit with this skill would miss them.

## 8.9 Recommended additions (verbatim suggestions)

1. Add a fourth hunter: `harness-hunter` — specifically audits the harness itself (Claude Code / OpenCode / omO version, CVE exposure, MCP server auth, persistent state at rest).
2. Add explicit check for: known CVE in the agent version, known CVE in MCP servers, known CVE in plugins.
3. Cross-check the findings list against the published advisories in §2 (Claude Code) and §2.2 (OpenCode).
4. Mandate that any CVE-style finding must include: CVE/GHSA ID, CVSS score, affected version range, fixed version, proof of concept, mitigation.

## 8.10 Skill-level mitigation (what to do today)

1. Verify OpenCode version is **>= 1.1.10 AND >= 1.0.216** before running `/security-research`.
2. Set a Team Mode token cap (each member consumes tokens).
3. Run the skill only on a working tree you have already reviewed — it does not replace human review, it complements it.
4. Cross-reference findings against `runs/opencode/*.jsonl` to see if the same issues appear in past sessions (i.e. if the user has been operating in an unsafe configuration for weeks).
