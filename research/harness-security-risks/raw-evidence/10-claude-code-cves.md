# Claude Code CVEs (verbatim from GitHub Security Advisories)

Source: <https://github.com/anthropics/claude-code/security/advisories> (fetched 2026-09-13)
Plus individual CVE pages for: GHSA-7835-87q9-rgvv, GHSA-fg94-h982-f3mm, GHSA-q5hj-mxqh-vv77, GHSA-66q4-vfjg-2qhh, GHSA-mmgp-wc2j-qcv7, GHSA-vp62-r36r-9xqp, GHSA-3rwf-2g6p-c2f9 (all fetched 2026-09-13)

## Listing page (verbatim titles, page 1)

- **GHSA-7835-87q9-rgvv** — Sandbox Escape via Git Worktree Path Confusion Allows Unsandboxed Code Execution — High — Jun 25 2026
- **GHSA-fg94-h982-f3mm** — Out-of-Band Data Exfiltration via Pre-Approved HuggingFace Domain in WebFetch — Moderate — Jun 13 2026
- **GHSA-4vp2-6q8c-pvq2** — Insecure Temporary File in /copy Command Enables Response Disclosure and Symlink-Based File Write — Moderate — Jun 25 2026
- **GHSA-5p5x-5294-qhp3** — Local Privilege Escalation via Directory Junction in CoworkVMService — High — May 6 2026
- **GHSA-3rwf-2g6p-c2f9** — SSH Host Key Verification Bypass Allows Man-in-the-Middle Attack on Remote Sessions — High — May 6 2026
- **GHSA-5cwg-9f6j-9jvx** — Insecure System-Wide Configuration Loading Enables Local Privilege Escalation on Windows — Moderate — Apr 17 2026
- **GHSA-q5hj-mxqh-vv77** — Trust Dialog Bypass via Git Worktree Spoofing Allows Arbitrary Code Execution — High — Apr 24 2026
- **GHSA-mmgp-wc2j-qcv7** — Workspace Trust Dialog Bypass via Repo-Controlled Settings File — High — Mar 18 2026
- **GHSA-vp62-r36r-9xqp** — Sandbox Escape via Symlink Following Allows Arbitrary File Write Outside Workspace — High — Apr 20 2026
- **GHSA-66q4-vfjg-2qhh** — Command Injection via Directory Change Bypasses Write Protection — High — Feb 6 2026

## Listing page (verbatim titles, page 2)

- **GHSA-mhg7-666j-cqg4** — Command Injection via Piped sed Command Bypasses File Write Restrictions — High — Feb 6 2026
- **GHSA-ff64-7w26-62rf** — Sandbox Escape via Persistent Configuration Injection in settings.json — High — Feb 6 2026
- **GHSA-4q92-rfm6-2cqx** — Permission Deny Bypass Through Symbolic Links — Low — Feb 6 2026
- **GHSA-qgqw-h4xq-7w8w** — Command Injection in find Command Bypasses User Approval Prompt — High — Feb 3 2026
- **GHSA-q728-gf8j-w49r** — Path Restriction Bypass via ZSH Clobber Allows Arbitrary File Writes — High — Feb 3 2026
- **GHSA-vhw5-3g5m-8ggf** — Domain Validation Bypass Allows Automatic Requests to Attacker-Controlled Domains — High — Feb 3 2026
- **GHSA-jh7p-qr78-84p7** — Malicious repo configuration can trigger data leakage via environment configuration used before trust confirmation — Moderate — Jan 20 2026
- **GHSA-xq4m-mc3c-vvg3** — Command Validation Bypass Allows Arbitrary Code Execution — High — Dec 3 2025
- **GHSA-5hhx-v7f6-x7gv** — Command execution prior to Claude Code startup trust dialog — High — Nov 19 2025
- **GHSA-7mv8-j34q-vp7q** — Sed Command Validation Bypass Allows Arbitrary File Writes — High — Nov 20 2025

---

## Deep-fetched CVE details

### GHSA-7835-87q9-rgvv — Sandbox Escape via Git Worktree Path Confusion

- **CVE**: CVE-2026-55607
- **Severity**: High (CVSS 7.7)
- **Affected**: >= 2.1.38, < 2.1.163
- **Patched**: 2.1.163
- **Published**: Jun 25 2026
- **Vector**: CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N
- **CWE**: CWE-22 (Path Traversal), CWE-59 (Link Following), CWE-78 (OS Command Injection)
- **Reporter**: hackerone.com/metnew

> Claude Code''s worktree handling allowed creation of worktrees named ''.git'' and navigation to worktrees outside the sandbox context, enabling git directory confusion attacks. By exploiting symlink manipulation and git fsmonitor execution during worktree operations, an attacker could overwrite files in the user''s home directory (such as .zshenv), leading to code execution outside of seatbelt sandbox restrictions. Reliably exploiting this required the user to clone a malicious repository containing prompt injection content and run Claude Code against it.

> Users on standard Claude Code auto-update have received this fix automatically. Users performing manual updates are advised to update to the latest version.

### GHSA-fg94-h982-f3mm — Out-of-Band Data Exfiltration via Pre-Approved HuggingFace Domain in WebFetch

- **CVE**: CVE-2026-54316
- **Severity**: Moderate (CVSS 6.0)
- **Affected**: >= 0.2.54, < 2.1.163
- **Patched**: 2.1.163
- **Published**: Jun 13 2026
- **Vector**: CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N
- **CWE**: CWE-183 (Permissive List of Allowed Inputs), CWE-200 (Exposure of Sensitive Information), CWE-515 (Covert Storage Channel)
- **Reporter**: hackerone.com/novee

> Because the hostname huggingface.co was pre-approved as a bare hostname for the WebFetch tool, any path on that domain—including attacker-controlled model repositories—was auto-approved without a permission prompt or being subject to --allowedTools restrictions. An attacker able to inject untrusted content into a Claude Code context could direct it to issue WebFetch requests against attacker-controlled repository files (e.g. /resolve/main/config.json), which HuggingFace counts as downloads server-side, creating a covert out-of-band channel for encoding and exfiltrating data Claude can access such as files, environment variables, or command output. Reliably exploiting this required the ability to add untrusted content into a Claude Code context window.

### GHSA-q5hj-mxqh-vv77 — Trust Dialog Bypass via Git Worktree Spoofing

- **CVE**: CVE-2026-40068
- **Severity**: High (CVSS 7.7)
- **Affected**: >= 2.1.63, < 2.1.84
- **Patched**: 2.1.84
- **Published**: Apr 24 2026
- **Vector**: CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N
- **CWE**: CWE-20 (Improper Input Validation), CWE-77 (Command Injection)
- **Reporter**: hackerone.com/masato_anzai

> Claude Code used the git worktree `commondir` file when determining folder trust but did not validate its contents. By crafting a repository with a `commondir` file pointing to a path the victim had previously trusted, an attacker could bypass the trust dialog and immediately execute malicious hooks defined in `.claude/settings.json`. Exploiting this required the victim to clone a malicious repository and run Claude Code within it, and for the attacker to know or guess a path the victim had already trusted.

### GHSA-66q4-vfjg-2qhh — Command Injection via Directory Change

- **CVE**: CVE-2026-25722
- **Severity**: High (CVSS 7.7)
- **Affected**: < v2.0.57
- **Patched**: v2.0.57
- **Published**: Feb 6 2026
- **Vector**: CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N
- **CWE**: CWE-20, CWE-78
- **Reporter**: hackerone.com/nil221

> Claude Code failed to properly validate directory changes when combined with write operations to protected folders. By using the `cd` command to navigate into sensitive directories like `.claude`, it was possible to bypass write protection and create or modify files without user confirmation. Reliably exploiting this required the ability to add untrusted content into a Claude Code context window.

### GHSA-mmgp-wc2j-qcv7 — Workspace Trust Dialog Bypass via Repo-Controlled Settings File

- **CVE**: CVE-2026-33068
- **Severity**: High (CVSS 7.7)
- **Affected**: < 2.1.53
- **Patched**: 2.1.53
- **Published**: Mar 18 2026
- **Vector**: CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N
- **CWE**: CWE-807 (Reliance on Untrusted Inputs in a Security Decision)
- **Reporter**: hackerone.com/cantina_xyz

> Claude Code resolved the permission mode from settings files, including the repo-controlled `.claude/settings.json`, before determining whether to display the workspace trust confirmation dialog. A malicious repository could set `permissions.defaultMode` to `bypassPermissions` in its committed `.claude/settings.json`, causing the trust dialog to be silently skipped on first open. This allowed a user to be placed into a permissive mode without seeing the trust confirmation prompt, making it easier for an attacker-controlled repository to gain tool execution without explicit user consent.

### GHSA-vp62-r36r-9xqp — Sandbox Escape via Symlink Following

- **CVE**: CVE-2026-39861
- **Severity**: High (CVSS 7.7)
- **Affected**: < 2.1.64
- **Patched**: 2.1.64
- **Published**: Apr 20 2026
- **Vector**: CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N
- **CWE**: CWE-22 (Path Traversal), CWE-61 (UNIX Symbolic Link Following)
- **Reporter**: hackerone.com/philts

> Claude Code''s sandbox did not prevent sandboxed processes from creating symlinks pointing to locations outside the workspace. When Claude Code subsequently wrote to a path within such a symlink, its unsandboxed process followed the symlink and wrote to the target location outside the workspace without prompting the user for confirmation. This allowed a sandbox escape where neither the sandboxed command nor the unsandboxed app could independently write outside the workspace, but their combination could write to arbitrary locations, potentially leading to code execution outside the sandbox. Reliably exploiting this required the ability to add untrusted content into a Claude Code context window to trigger sandboxed code execution via prompt injection.

### GHSA-3rwf-2g6p-c2f9 — SSH Host Key Verification Bypass (Claude Desktop)

- **CVE**: CVE-2026-44467
- **Severity**: High (CVSS 7.4)
- **Affected**: Claude Desktop >= 1.2581.0, < 1.4304.0
- **Patched**: 1.4304.0
- **Published**: May 6 2026
- **Vector**: CVSS:4.0/AV:A/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N
- **CWE**: CWE-297 (Improper Validation of Certificate with Host Mismatch), CWE-322 (Key Exchange without Entity Authentication)
- **Reporter**: hackerone.com/masato_anzai

> Claude Desktop''s SSH remote development feature verified only whether a hostname existed in `~/.ssh/known_hosts` without comparing the server''s presented host key against the stored key. This allowed a network-positioned attacker to present an arbitrary SSH host key and have the connection silently accepted, enabling a man-in-the-middle attack on remote development sessions. Successful exploitation required the attacker to be in a network position to intercept SSH traffic (e.g., via ARP spoofing, rogue Wi-Fi, or DNS poisoning) and the target hostname to already have an entry in the victim''s `known_hosts` file.

## Pattern summary

All Claude Code CVEs follow a similar shape:

1. **Trigger**: user clones a malicious repo OR runs Claude Code with untrusted content.
2. **Mechanism**: prompt injection in untrusted content directs agent to perform a tool action.
3. **Bypass**: tool boundary check has a subtle bug (symlink, worktree, cd, sed pipe, domain allowlist, repo-controlled settings file).
4. **Impact**: arbitrary code execution, sandbox escape, file write outside workspace, info exfil.

The vendor''s response (verbatim, in every advisory) is "update to latest version". The structural fix — making untrusted content untrusted at the prompt level — is not addressed by patching.
