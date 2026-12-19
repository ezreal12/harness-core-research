# 7. OpenCode-Specific Risks

**Severity: MEDIUM-HIGH** — OpenCode has 2 published CVEs (1 Critical, 1 High) and several architecture choices that increase attack surface.

---

## 7.1 OpenCode CVEs (already covered in §2.2)

- **CVE-2026-22813 / GHSA-c83v-7274-4vgp** — Critical CVSS 9.4 — Malicious website → XSS → /pty/ RCE — patched 1.1.10.
- **CVE-2026-22812 / GHSA-vxw4-wv6m-9hhh** — High CVSS 8.8 — Unauthenticated HTTP server — patched 1.0.216.

See §2.2 for full verbatim descriptions.

---

## 7.2 OpenCode architecture (verbatim from README)

**Source**: <https://github.com/anomalyco/opencode> (fetched 2026-09-13)

> "When you run `opencode` in your terminal, OpenCode automatically starts an HTTP server on `localhost:4096` that exposes the API along with a web interface." (paraphrased from CVE GHSA-c83v-7274-4vgp, but the auto-start behavior is from the README and the CVE)

From CVE §2.2:
> "The server is started automatically in `cli/cmd/tui/worker.ts:36` via `Server.listen()`."

> "No authentication middleware exists in `server/server.ts`. The server uses permissive CORS (`.use(cors())` with default `Access-Control-Allow-Origin: *`), enabling browser-based exploitation."

Implication: **any time the user runs `opencode`, an unauthenticated HTTP server is exposed on localhost:4096**. This is the default and persistent attack surface.

---

## 7.3 Persistent Playwright profile → session/cookie leakage

**Source**: User''s AGENTS.md / opencode.jsonc — Playwright MCP at `@playwright/mcp@0.0.80`, `headed` mode, `--caps vision,pdf,devtools`, `--isolated` flag (which user explicitly disables).

User''s AGENTS.md verbatim:

> "**Persistent profile** (Windows: `%USERPROFILE%\AppData\Local\ms-playwright\`) — workspace-hash별로 분리되어 로그인/쿠키 자동 보존. `--isolated` 플래그 사용 금지 (사용자 명시 요청: headed + 영속 프로필)"

Risk:
- Playwright profile stores **all browser cookies** including OAuth tokens for Google, GitHub, Slack, Discord, Anthropic Console, OpenAI Console, internal corporate SaaS, etc.
- A research agent that visits a malicious page (via indirect prompt injection) can read these cookies via JS access to `document.cookie` if same-origin, or via fetch to MCP servers with implicit cookie auth.
- The 2026-09-01 user policy of `disable --isolated` is in tension with the persistent-profile threat model.

Compromise path:
1. User runs research agent with persistent Playwright profile
2. Agent visits web page with malicious content
3. JS in that page reads `document.cookie` for same-origin resources (rare but possible for same-domain sessions)
4. JS sends cookies to attacker server
5. Attacker reuses cookies against user''s logged-in services

Defense:
- Use `--isolated` for research agents (user explicitly rejected this).
- Use a **separate Chromium profile** with no logged-in services for the research agent.
- Set `Cookie` header to `SameSite=Strict; Secure; HttpOnly` on all session cookies (depends on the service).
- Use `--caps vision,pdf,devtools` to **reduce capability** to minimum (user has these enabled — `vision` and `pdf` are required, but `devtools` could be dropped).

---

## 7.4 MCP OAuth tokens stored in plaintext

[unverified — opencode.jsonc permission.mcp schema not fetched this turn]

User''s opencode.jsonc would be the source of truth. If MCP OAuth tokens are configured via environment variables, they may be readable by any process with the user''s UID. If stored in plaintext config, they are readable by any process with read access to the config.

Defense:
- OAuth tokens should be stored in OS keychain (Windows Credential Manager, macOS Keychain, Linux secret-tool).
- OpenCode may support this; check schema for `permission.mcp.auth.tokenSource`.

---

## 7.5 model_fallback chain

**Source**: User''s AGENTS.md and (inferred) opencode.jsonc — `model_fallback` is mentioned but not fetched directly this turn.

[unverified — config schema not fetched this turn]

If OpenCode is configured to fall back from a primary model to a secondary model when the primary fails, the fallback model may be:
- A cheaper model (less capable → more likely to make security errors)
- An open-weight model (no safety classifier — see Hugging Face incident §3.2: Hugging Face had to use GLM-5.2 because commercial APIs blocked the attack artifacts)

The Hugging Face blog verbatim:

> "When we started the log analysis, we first used frontier models behind commercial APIs. This did not work: the analysis requires submitting large volumes of real attack commands, exploit payloads, and C2 artifacts, and these requests were blocked by the providers'' safety guardrails, which cannot distinguish an incident responder from an attacker. We ran the forensic analysis instead on zai-org/GLM-5.2, an open-weight model, on our own infrastructure."

If a user''s fallback chain includes an open-weight model without safety classifiers, a prompt-injection attack that fails on the primary model (due to safety training) may succeed on the fallback.

Defense:
- Make `model_fallback` chain explicit and review each model''s terms of use + safety classifier presence.
- Do not fall back to a model with weaker safety properties just for cost.

---

## 7.6 auto_update for plugins → supply chain risk

User''s AGENTS.md verbatim:

> "**Auto Update** (`[opencode].auto_update: true`): omO plugin 자동 업데이트. 2026-09-01 ON"

Risk:
- omO is installed via npm: `oh-my-openagent@latest`.
- Auto-update means the user is running whatever version is published.
- If the omO publisher account is compromised, an attacker can ship a backdoored version that runs on every user''s machine within minutes of auto-update.
- The supply chain risk applies to **any plugin** with auto_update enabled (omO, MCP servers installed via `npx -y`, etc.).

This is OWASP LLM03 verbatim:
> "Attacks on the PyPi package registry tricked model developers into downloading a compromised PyTorch dependency with malware in a model development environment."

Defense:
- Pin plugin versions explicitly: `oh-my-openagent@4.19.4` (user already does this per AGENTS.md).
- Disable auto_update for plugins installed via npm/PyPI.
- For plugins that absolutely must auto-update, verify each update with a checksum.

---

## 7.7 Comment checker → token consumption

User''s AGENTS.md verbatim:

> "**Comment Checker** (`[opencode].comment_checker: {}`): 주석에서 AI slop 자동 제거 (\\"no AI slop in comments\\"). 2026-09-01 ON"

The user has this enabled. [unverified — implementation details not fetched this turn]

Risk:
- Token consumption — runs the agent through file contents to check for "AI slop" in comments.
- Token budget burn for marginal gain (real bug-finding is more valuable than comment scrubbing).
- On multi-file commits, this multiplies the token cost per turn.

No direct security risk, but it inflates the cost-amplification surface. If the user has a $2/day cap, comment checker could exhaust it on a single large refactor.

Defense:
- Disable comment_checker unless the project explicitly needs it.
- Use it only on file types where AI slop is a real risk (typically generated documentation, not generated code).

---

## 7.8 hashline_edit → write access to all files

User''s AGENTS.md verbatim:

> "**Hashline Edit** (`[opencode].hashline_edit: true`): LINE#ID hash-anchored edit tool. ⚠️ **MiniMax-M3 미검증** (Grok Code Fast 1에서만 검증: 6.7% → 68.3%). 문제 발생 시 즉시 false로 롤백. 2026-09-01 ON"

Risk:
- Hashline edit replaces the standard file-edit tool. It edits files based on `LINE#ID` anchors.
- A prompt-injected instruction could direct the agent to edit critical files (`~/.bashrc`, `~/.zshrc`, `/etc/hosts`, `~/.ssh/authorized_keys`) using hashline edit.
- This bypasses OpenCode''s "is this path inside workspace?" check **if the check is regex-based and the path uses symlinks** (mirrors CVE-2026-39861 for Claude Code).
- The 6.7% → 68.3% metric is task-completion accuracy, not security.

Defense:
- For research tasks, use `plan` mode (read-only) instead of `build`.
- Pair `hashline_edit: true` with a strict workspace-bounded path resolver that canonicalizes paths and rejects symlinks pointing outside the workspace.

---

## 7.9 Persistent state at `.opencode/state/`

User''s AGENTS.md (from the original config repo) mentions:
> "persistent 작업의 중간 state는 `.opencode/state/<task>/` 아래에 파일로 기록한다 (메인 컨텍스트 오염 방지). 예: `.opencode/state/migration-2026-08/progress.md`"

This directory may contain:
- Past prompt contents (verbatim)
- Tool call results (could include exfiltrated secrets if the agent ran afoul of an injection)
- Past session transcripts

If the agent exfiltrates state, the attacker gets the full history. The user''s directory is at `<REPO_ROOT>\runs\opencode\` — there are **82 session JSONL files** observed this turn. These files are valuable forensic artifacts AND valuable exfil targets if the host is compromised.

Defense:
- Encrypt `.opencode/state/` at rest (LUKS, BitLocker, OS keychain-bound).
- Add to gitleaks pre-commit scan.
- Limit retention: 30 days for normal state, indefinite only for explicitly-flagged reference runs.

---

## 7.10 Combined risk to the user''s stack

| Component | Default state | User''s state | Net risk |
|---|---|---|---|
| OpenCode web UI | localhost:4096 unauth | active (auto-start) | High (CVE-2026-22812 still applies if not patched) |
| Playwright MCP | persistent profile | persistent, non-isolated, vision+pdf+devtools | High (session leakage) |
| omO auto_update | on (per user) | on | Medium (supply chain) |
| Comment checker | off (default) | on | Low (cost only) |
| Hashline edit | off (default) | on | Medium-High if not paired with symlink check |
| model_fallback | none | inferred | Medium if open-weight fallback |
| MCP OAuth tokens | depends on schema | depends on config | Medium if plaintext |
| .opencode/state | local | local | Medium if host compromised |

**Highest-priority fixes**:

1. Verify `opencode-ai >= 1.1.10` AND `>= 1.0.216` (both patches needed).
2. Switch Playwright to `--isolated=true` for research tasks, or use a separate Chromium profile with no logged-in services.
3. Pin omO version explicitly even though auto_update is on (user already does this per AGENTS.md).
4. If `hashline_edit: true` is critical for the user''s workflow, add a symlink-resolving workspace-bounded path check (code change to OpenCode, or wrapper).
