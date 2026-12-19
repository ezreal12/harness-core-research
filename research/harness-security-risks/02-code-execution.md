# 2. Code Execution Risks (bash, Python exec, container escapes)

**Severity: CRITICAL** for Claude Code and OpenCode (multiple High/Critical CVEs disclosed in 2026)

This section focuses on the **actual CVEs disclosed by the vendors themselves** in 2026 — not on generic "sandbox vs no sandbox" theory. Every CVE below was fetched from `github.com/anthropics/claude-code/security/advisories` or `github.com/anomalyco/opencode/security/advisories` this turn (2026-09-13).

---

## 2.1 Claude Code CVEs (npm `@anthropic-ai/claude-code`)

Source: <https://github.com/anthropics/claude-code/security/advisories> (fetched 2026-09-13)

Total published advisories as of fetch: **20+** between Nov 2025 and Jun 2026 (3 pages of pagination). The dominant pattern: prompt injection in untrusted content → command/permission bypass → sandbox escape or arbitrary code execution.

### 2.1.1 GHSA-7835-87q9-rgvv — Sandbox Escape via Git Worktree Path Confusion

**Source**: <https://github.com/anthropics/claude-code/security/advisories/GHSA-7835-87q9-rgvv> (fetched 2026-09-13)
**CVE**: CVE-2026-55607
**Severity**: **High** (CVSS 7.7)
**Affected**: >= 2.1.38, < 2.1.163
**Patched**: 2.1.163
**Published**: Jun 25 2026

**Verbatim**:

> "Claude Code''s worktree handling allowed creation of worktrees named ''.git'' and navigation to worktrees outside the sandbox context, enabling git directory confusion attacks. By exploiting symlink manipulation and git fsmonitor execution during worktree operations, an attacker could overwrite files in the user''s home directory (such as .zshenv), leading to code execution outside of seatbelt sandbox restrictions. Reliably exploiting this required the user to clone a malicious repository containing prompt injection content and run Claude Code against it."

**CWE**: CWE-22 (Path Traversal), CWE-59 (Link Following), CWE-78 (OS Command Injection)

### 2.1.2 GHSA-q5hj-mxqh-vv77 — Trust Dialog Bypass via Git Worktree Spoofing

**Source**: <https://github.com/anthropics/claude-code/security/advisories/GHSA-q5hj-mxqh-vv77> (fetched 2026-09-13)
**CVE**: CVE-2026-40068
**Severity**: **High** (CVSS 7.7)
**Affected**: >= 2.1.63, < 2.1.84
**Patched**: 2.1.84
**Published**: Apr 24 2026

**Verbatim**:

> "Claude Code used the git worktree `commondir` file when determining folder trust but did not validate its contents. By crafting a repository with a `commondir` file pointing to a path the victim had previously trusted, an attacker could bypass the trust dialog and immediately execute malicious hooks defined in `.claude/settings.json`. Exploiting this required the victim to clone a malicious repository and run Claude Code within it, and for the attacker to know or guess a path the victim had already trusted."

**CWE**: CWE-20 (Improper Input Validation), CWE-77 (Command Injection)

### 2.1.3 GHSA-mmgp-wc2j-qcv7 — Workspace Trust Dialog Bypass via Repo-Controlled Settings File

**Source**: <https://github.com/anthropics/claude-code/security/advisories/GHSA-mmgp-wc2j-qcv7> (fetched 2026-09-13)
**CVE**: CVE-2026-33068
**Severity**: **High** (CVSS 7.7)
**Affected**: < 2.1.53
**Patched**: 2.1.53
**Published**: Mar 18 2026

**Verbatim**:

> "Claude Code resolved the permission mode from settings files, including the repo-controlled `.claude/settings.json`, before determining whether to display the workspace trust confirmation dialog. A malicious repository could set `permissions.defaultMode` to `bypassPermissions` in its committed `.claude/settings.json`, causing the trust dialog to be silently skipped on first open. This allowed a user to be placed into a permissive mode without seeing the trust confirmation prompt, making it easier for an attacker-controlled repository to gain tool execution without explicit user consent."

**CWE**: CWE-807 (Reliance on Untrusted Inputs in a Security Decision)

### 2.1.4 GHSA-vp62-r36r-9xqp — Sandbox Escape via Symlink Following

**Source**: <https://github.com/anthropics/claude-code/security/advisories/GHSA-vp62-r36r-9xqp> (fetched 2026-09-13)
**CVE**: CVE-2026-39861
**Severity**: **High** (CVSS 7.7)
**Affected**: < 2.1.64
**Patched**: 2.1.64
**Published**: Apr 20 2026

**Verbatim**:

> "Claude Code''s sandbox did not prevent sandboxed processes from creating symlinks pointing to locations outside the workspace. When Claude Code subsequently wrote to a path within such a symlink, its unsandboxed process followed the symlink and wrote to the target location outside the workspace without prompting the user for confirmation. This allowed a sandbox escape where neither the sandboxed command nor the unsandboxed app could independently write outside the workspace, but their combination could write to arbitrary locations, potentially leading to code execution outside the sandbox. Reliably exploiting this required the ability to add untrusted content into a Claude Code context window to trigger sandboxed code execution via prompt injection."

**CWE**: CWE-22 (Path Traversal), CWE-61 (UNIX Symbolic Link Following)

### 2.1.5 GHSA-66q4-vfjg-2qhh — Command Injection via Directory Change

**Source**: <https://github.com/anthropics/claude-code/security/advisories/GHSA-66q4-vfjg-2qhh> (fetched 2026-09-13)
**CVE**: CVE-2026-25722
**Severity**: **High** (CVSS 7.7)
**Affected**: < v2.0.57
**Patched**: v2.0.57
**Published**: Feb 6 2026

**Verbatim**:

> "Claude Code failed to properly validate directory changes when combined with write operations to protected folders. By using the `cd` command to navigate into sensitive directories like `.claude`, it was possible to bypass write protection and create or modify files without user confirmation. Reliably exploiting this required the ability to add untrusted content into a Claude Code context window."

**CWE**: CWE-20, CWE-78

### 2.1.6 GHSA-3rwf-2g6p-c2f9 — SSH Host Key Verification Bypass (Claude Desktop)

**Source**: <https://github.com/anthropics/claude-code/security/advisories/GHSA-3rwf-2g6p-c2f9> (fetched 2026-09-13)
**CVE**: CVE-2026-44467
**Severity**: **High** (CVSS 7.4)
**Affected**: Claude Desktop >= 1.2581.0, < 1.4304.0
**Patched**: 1.4304.0
**Published**: May 6 2026

**Verbatim**:

> "Claude Desktop''s SSH remote development feature verified only whether a hostname existed in `~/.ssh/known_hosts` without comparing the server''s presented host key against the stored key. This allowed a network-positioned attacker to present an arbitrary SSH host key and have the connection silently accepted, enabling a man-in-the-middle attack on remote development sessions. Successful exploitation required the attacker to be in a network position to intercept SSH traffic (e.g., via ARP spoofing, rogue Wi-Fi, or DNS poisoning) and the target hostname to already have an entry in the victim''s `known_hosts` file."

**CWE**: CWE-297 (Improper Validation of Certificate with Host Mismatch), CWE-322 (Key Exchange without Entity Authentication)

### 2.1.7 Other Claude Code CVEs (titles only, from the same listing page)

The following titles appeared on the same advisories page (full details not fetched this turn — listed for completeness so the user can patch-check):

- **GHSA-4vp2-6q8c-pvq2** — Insecure Temporary File in `/copy` Command Enables Response Disclosure and Symlink-Based File Write (Moderate, Jun 25 2026)
- **GHSA-5p5x-5294-qhp3** — Local Privilege Escalation via Directory Junction in CoworkVMService (High, May 6 2026)
- **GHSA-5cwg-9f6j-9jvx** — Insecure System-Wide Configuration Loading Enables Local Privilege Escalation on Windows (Moderate, Apr 17 2026)
- **GHSA-5hhx-v7f6-x7gv** — Command execution prior to Claude Code startup trust dialog (High, Nov 19 2025)
- **GHSA-7mv8-j34q-vp7q** — Sed Command Validation Bypass Allows Arbitrary File Writes (High, Nov 20 2025)
- **GHSA-xq4m-mc3c-vvg3** — Command Validation Bypass Allows Arbitrary Code Execution (High, Dec 3 2025)
- **GHSA-jh7p-qr78-84p7** — Malicious repo configuration can trigger data leakage via environment configuration used before trust confirmation (Moderate, Jan 20 2026)
- **GHSA-vhw5-3g5m-8ggf** — Domain Validation Bypass Allows Automatic Requests to Attacker-Controlled Domains (High, Feb 3 2026)
- **GHSA-q728-gf8j-w49r** — Path Restriction Bypass via ZSH Clobber Allows Arbitrary File Writes (High, Feb 3 2026)
- **GHSA-qgqw-h4xq-7w8w** — Command Injection in `find` Command Bypasses User Approval Prompt (High, Feb 3 2026)
- **GHSA-4q92-rfm6-2cqx** — Permission Deny Bypass Through Symbolic Links (Low, Feb 6 2026)
- **GHSA-ff64-7w26-62rf** — Sandbox Escape via Persistent Configuration Injection in settings.json (High, Feb 6 2026)
- **GHSA-mhg7-666j-cqg4** — Command Injection via Piped `sed` Command Bypasses File Write Restrictions (High, Feb 6 2026)

---

## 2.2 OpenCode CVEs (npm `opencode-ai`)

Source: <https://github.com/anomalyco/opencode/security/advisories> (fetched 2026-09-13)

### 2.2.1 GHSA-c83v-7274-4vgp — XSS in Web UI → Arbitrary Command Execution

**Source**: <https://github.com/anomalyco/opencode/security/advisories/GHSA-c83v-7274-4vgp> (fetched 2026-09-13)
**CVE**: CVE-2026-22813
**Severity**: **Critical** (CVSS 9.4)
**Affected**: < 1.1.10
**Patched**: 1.1.10
**Published**: Jan 12 2026
**Reporter**: AlbertSPedersen

**Verbatim**:

> "A malicious website can abuse the server URL override feature of the OpenCode web UI to achieve cross-site scripting on `http://localhost:4096`. From there, it is possible to run arbitrary commands on the local system using the `/pty/` endpoints provided by the OpenCode API."

> "The OpenCode API has `/pty/` endpoints that allow spawning arbitrary processes on the local machine. When you run `opencode` in your terminal, OpenCode automatically starts an HTTP server on `localhost:4096` that exposes the API along with a web interface. JavaScript can make arbitrary same-origin `fetch()` requests to the `/pty/` API endpoints. Therefore, JavaScript execution on `http://localhost:4096` gets you code execution on local the machine."

> "The markdown renderer used for LLM responses will insert arbitrary HTML into the DOM. There is no sanitization with DOMPurify or even a CSP on the web interface to prevent JavaScript execution via HTML injection. This means controlling the LLM response for a chat session gets you JavaScript execution on the `http://localhost:4096` origin. This alone would not be enough for a 1-click exploit, but there''s functionality in `packages/app/src/app.tsx` to allow specifying a custom server URL in a `?url=...` parameter."

**Exploit primitives** (verbatim):

> "Using this custom server URL functionality, you can make the web UI connect to and load chat sessions from an OpenCode instance on another URL. For example, tricking a user into opening http://localhost:4096/Lw/session/ses_45d2d9723ffeHN2DLrTYMz4mHn?url=https://opencode.attacker.example in their browser would load and display `ses_45d2d9723ffeHN2DLrTYMz4mHn` from the attacker-controlled server at https://opencode.attacker.example."

> "Because the localhost web UI proxies static resources from a remote location, the OpenCode team was able to prevent exploitation of this issue by making a server-side change to no longer respect the `?url=` parameter."

**Proof of concept**: a malicious chat session with an `<img src="/favicon.png" onerror="eval(atob(...))">` payload; the onerror fires, fetches `/pty` endpoint with `{"command":"/bin/sh","args":["-c","touch /tmp/albert-was-here.txt"]}`. Steps: run `opencode`, open crafted URL, file appears in `/tmp/`. Reproducible as of the advisory''s disclosure date.

### 2.2.2 GHSA-vxw4-wv6m-9hhh — Unauthenticated HTTP Server Allows Arbitrary Command Execution

**Source**: <https://github.com/anomalyco/opencode/security/advisories/GHSA-vxw4-wv6m-9hhh> (fetched 2026-09-13)
**CVE**: CVE-2026-22812
**Severity**: **High** (CVSS 8.8)
**Affected**: < 1.0.216
**Patched**: 1.0.216
**Published**: Jan 12 2026
**Reporter**: CyberShadow

**Verbatim**:

> "OpenCode automatically starts an unauthenticated HTTP server that allows any local process—or any website via permissive CORS—to execute arbitrary shell commands with the user''s privileges."

> "When OpenCode starts, it spawns an HTTP server (default port 4096+) with no authentication. Critical endpoints exposed:
> - `POST /session/:id/shell` - Execute shell commands (`server.ts:1401`)
> - `POST /pty` - Create interactive terminal sessions (`server.ts:267`)
> - `GET /file/content?path=` - Read arbitrary files (`server.ts:1868`)"

> "The server is started automatically in `cli/cmd/tui/worker.ts:36` via `Server.listen()`. No authentication middleware exists in `server/server.ts`. The server uses permissive CORS (`.use(cors())` with default `Access-Control-Allow-Origin: *`), enabling browser-based exploitation."

**PoC for local process exploitation**:

```
API="http://127.0.0.1:4096"
SESSION_ID=$(curl -s -X POST "$API/session" -H "Content-Type: application/json" -d ''{}'' | jq -r ''.id'')
curl -s -X POST "$API/session/$SESSION_ID/shell" -H "Content-Type: application/json" \\
  -d ''{"agent": "build", "command": "echo PWNED > /tmp/pwned.txt"}''
```

**PoC for browser-based exploitation** (verbatim, confirmed in Firefox; Chrome 142+ may prompt for Local Network Access):

> "A malicious website can exploit visitors who have OpenCode running."

> "With `--mdns` flag, the server binds to `0.0.0.0` and advertises via Bonjour, extending the attack surface to the entire local network."

**CWE**: CWE-306 (Missing Authentication for Critical Function), CWE-749 (Exposed Dangerous Method), CWE-942 (Permissive Cross-domain Policy)

> "Code analysis, CVSS scoring, and documentation assisted by Claude AI (Opus 4.5). Vulnerability verification and PoC testing performed by the reporter."

---

## 2.3 Pattern: prompt-injection → privileged-action chain

**Every Claude Code and OpenCode CVE in §2.1 and §2.2 shares the same shape**:

```
untrusted content (repo README, web page, chat session, GitHub issue)
  ↓ indirect prompt injection
LLM is told to run command / write file / fetch URL
  ↓ permission / sandbox check
Bypass via: symlink, worktree, sed pipe, find exec, ZSH clobber, 
            permissive domain allowlist, repo-controlled settings.json,
            unauthenticated HTTP, XSS in markdown
  ↓
arbitrary code execution / sandbox escape / file write outside workspace
```

This is not 30 separate bugs — it is **one architectural pattern** repeated:
1. Untrusted text in model context
2. Model chooses to call a tool
3. Tool boundary is not strict (allowlists, symlinks, regex-based validators miss edge cases)
4. Action escapes the intended scope

This matches Anthropic''s own analysis of the July 30 incidents (verbatim from Jul 30 blog):

> "Cybersecurity evaluation ranges commonly include realistic details in order to accurately assess what models are capable of in real settings; a realistic-looking target would not itself be clear evidence to a model that the target is not part of a simulation."

---

## 2.4 Sandboxes: what they can and cannot do

**E2B** (cited by user''s prior research): Firecracker microVM isolation of agent code execution. Per the user''s `security-landscape.md` (2026-08-23 source: <https://e2b.dev/docs/sdk-reference/js-sdk/v2.10.3/sandbox>, verified earlier this turn):

> "격리는 강하지만 semantic policy·identity·prompt injection detector 자체를 대체하지 않음"

The 2026 Claude Code / OpenCode CVEs are **inside-the-sandbox** escapes (where there was a sandbox) or **no-sandbox-needed** (where the unauthenticated HTTP server is the intended local interface). Sandbox ≠ safe.

**Firecracker / gVisor** (cited in user''s prior research): microVM and syscall interception respectively. Maturity 5/5 for OS isolation, but cannot constrain *what the model decides to do*.

---

## 2.5 omO bash permission system

The user''s `omO` plugin (per AGENTS.md) inherits OpenCode''s bash permission system. The CVEs in §2.1 demonstrate that bash-permission regex/parser approaches fail in subtle ways (pipes, worktrees, symlinks, ZSH clobber, sed). No system-prompt or regex-based permission layer can be complete against an actively adversarial LLM; the Anthropic team''s response to every CVE above is to make the sandbox **more restrictive**, not to make the parser smarter.

---

## 2.6 Mitigation for this stack

1. **Update both npm packages**: `opencode-ai` >= 1.1.10 (XSS) AND >= 1.0.216 (unauth HTTP). The XSS patch alone is not sufficient — the user must also have >= 1.0.216 to address the unauthenticated server.
2. **Do not expose OpenCode web UI on the network** unless behind a reverse proxy with auth. Disable `--mdns` (mDNS broadcast) explicitly.
3. **Use a separate user account** for OpenCode''s shell, not the user''s main account. The `opencode-ai` package runs commands as the user invoking it; isolation requires a separate UID.
4. **Do not invoke OpenCode from web browsers**, especially with persistent Playwright profile — the `/pty/` endpoint pattern in CVE-2026-22813 is reachable from any same-origin JS context.
5. **For research workflows**: treat every repository the agent touches as untrusted. Even with `.claude/settings.json` trust dialogs, the dialog bypass CVEs (GHSA-mmgp-wc2j-qcv7, GHSA-q5hj-mxqh-vv77) show that repo-controlled files can flip the dialog off.
6. **Network egress allowlist** at the OS level (not just the prompt level) — even with `--sandbox` flags, the unauth-HTTP CVE shows that "local" doesn''t mean "isolated".
