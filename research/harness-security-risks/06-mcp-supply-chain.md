# 6. MCP Supply Chain Risk

**Severity: HIGH** — the MCP ecosystem is young, expanding fast, and OWASP LLM03 + NSA + 194 GitHub advisories all agree it is high-risk.

---

## 6.1 OWASP LLM03:2025 — Supply Chain (verbatim)

**Source**: <https://genai.owasp.org/llmrisk/llm032025-supply-chain/> (fetched 2026-09-13)

### Definition (verbatim)

> "LLM supply chains are susceptible to various vulnerabilities, which can affect the integrity of training data, models, and deployment platforms. These risks can result in biased outputs, security breaches, or system failures. While traditional software vulnerabilities focus on issues like code flaws and dependencies, in ML the risks also extend to third-party pre-trained models and data.
>
> These external elements can be manipulated through tampering or poisoning attacks.
>
> Creating LLMs is a specialized task that often depends on third-party models. The rise of open-access LLMs and new fine-tuning methods like ''LoRA'' (Low-Rank Adaptation) and ''PEFT'' (Parameter-Efficient Fine-Tuning), especially on platforms like Hugging Face, introduce new supply-chain risks. Finally, the emergence of on-device LLMs increase the attack surface and supply-chain risks for LLM applications."

### Risk classes (verbatim)

> "1. Traditional Third-party Package Vulnerabilities — Such as outdated or deprecated components, which attackers can exploit to compromise LLM applications. This is similar to ''A06:2021 – Vulnerable and Outdated Components'' with increased risks when components are used during model development or finetuning.
>
> 2. Licensing Risks — AI development often involves diverse software and dataset licenses, creating risks if not properly managed.
>
> 3. Outdated or Deprecated Models — Using outdated or deprecated models that are no longer maintained leads to security issues.
>
> 4. Vulnerable Pre-Trained Model — Models are binary black boxes and unlike open source, static inspection can offer little to security assurances. Vulnerable pre-trained models can contain hidden biases, backdoors, or other malicious features.
>
> 5. Weak Model Provenance — Currently there are no strong provenance assurances in published models. Model Cards and associated documentation provide model information and relied upon users, but they offer no guarantees on the origin of the model.
>
> 6. Vulnerable LoRA adapters — LoRA is a popular fine-tuning technique that enhances modularity by allowing pre-trained layers to be bolted onto an existing LLM. The method increases efficiency but create new risks, where a malicious LorA adapter compromises the integrity and security of the pre-trained base model."

### OWASP documented attack scenarios (verbatim)

> "**Scenario #1: Vulnerable Python Library** — An attacker exploits a vulnerable Python library to compromise an LLM app. This happened in the first Open AI data breach. Attacks on the PyPi package registry tricked model developers into downloading a compromised PyTorch dependency with malware in a model development environment. A more sophisticated example of this type of attack is Shadow Ray attack on the Ray AI framework used by many vendors to manage AI infrastructure. In this attack, five vulnerabilities are believed to have been exploited in the wild affecting many servers.
>
> **Scenario #2: Direct Tampering** — Direct Tampering and publishing a model to spread misinformation. This is an actual attack with PoisonGPT bypassing Hugging Face safety features by directly changing model parameters.
>
> **Scenario #9: WizardLM** — Following the removal of WizardLM, an attacker exploits the interest in this model and publish a fake version of the model with the same name but containing malware and backdoors.
>
> **Scenario #10: Model Merge/Format Conversion Service** — An attacker stages an attack with a model merge or format conversation service to compromise a publicly available access model to inject malware. This is an actual attack published by vendor HiddenLayer."

---

## 6.2 MCP-specific supply-chain risks (verbatim from MCP project issue tracker)

**Source**: <https://github.com/modelcontextprotocol/modelcontextprotocol/issues?q=is%3Aissue+is%3Aclosed+security> (fetched 2026-09-13)

The MCP project tracks security issues under a `security` label. Recently closed issues (verbatim titles):

- **#3277** — Java SDK - Tier 2 assessment (closed Aug 21 2026)
- **#3271** — PHP SDK - Tier 1 Assessment (closed Aug 21 2026)
- **#3268** — TypeScript SDK — Tier 1 Assessment (closed Sep 7 2026)
- **#3267** — Python SDK — Tier 1 Assessment (closed Aug 21 2026)
- **#3228** — **MCP-2026-008: Cache Poisoning via cacheScope:public** (closed Aug 18 2026)
- **#3227** — **MCP-2026-015: Protocol-Level Prompt Injection via server/discover Instructions** (closed Aug 18 2026)
- **#3180** — Security Review: MCP Specification v2026-07-28 — 7 Protocol-Level Design Gaps (closed Aug 2 2026)
- **#3179** — Rust SDK - Tier 1 Assessment (closed Aug 21 2026)
- **#3160** — 2026-07-28 release kept 13 links pointing at the draft trees (closed Jul 28 2026)
- **#3127** — Ruby SDK — Tier 2 Assessment (closed Aug 2 2026)
- **#3054** — Reduce authorization spec verbiage by delegating to the OAuth RFCs it builds on (closed Jul 27 2026)
- **#3048** — docs: update authorization tutorial code examples to v2 SDKs (closed Jul 27 2026)

The two **protocol-level** items are particularly relevant for this stack:

- **MCP-2026-008 — Cache Poisoning via `cacheScope:public`**: a cache-control primitive that allowed a malicious MCP server to influence the contents of a cached response, leading downstream consumers to act on attacker-controlled data.
- **MCP-2026-015 — Protocol-Level Prompt Injection via `server/discover` Instructions**: the MCP discovery protocol returns instructions from the server. These instructions are presented to the LLM as part of the discovery flow. A malicious server (or a compromised update to a legitimate server) could embed prompt-injection payloads that are processed by the LLM before any tool calls are made.

Both of these are **closed as "Not planned"** in the issue tracker — meaning the protocol does not propose to fix them. They are documented but the defense is the responsibility of MCP clients and server operators.

---

## 6.3 GitHub Advisory Database — MCP-related CVEs

**Source**: <https://github.com/advisories?query=mcp-remote> (fetched 2026-09-13)

**Total matching advisories**: 194. Recent samples (verbatim titles, top of the list):

| CVE / GHSA | Severity | Title |
|---|---|---|
| GHSA-87q9-x2gp-qchr | Critical | IBM ContextForge MCP Gateway 1.0.0–1.0.7 RCE |
| GHSA-gcjr-xxm4-x2j5 | High | IBM Langflow OSS 1.0.0–1.11.5 RCE |
| GHSA-hf57-cqmx-p4gr | Critical | OmniRoute ACP Custom-Agent RCE (CVE-2026-88062) |
| GHSA-wcjj-9m6g-2fr2 | High | functype-mcp-server: set_functype_version package alias RCE via unsanitized pnpm install + dynamic import |
| GHSA-2hj7-884r-x6jr | High | IBM ContextForge MCP Gateway context forge |
| GHSA-x9rc-p36x-296j | High | IBM ContextForge MCP Gateway - Translate utility <= 1.0.8 |
| GHSA-2pmv-2qcc-jcgq | High | IBM ContextForge MCP Gateway sensitive info disclosure |
| GHSA-p4cr-j9h3-9c8p | High | IBM ContextForge MCP Gateway (mcp-contextforge-gateway) <= 1.0.6 |
| GHSA-gx45-xrj5-g6c4 | High | CodeWhale: Project config `allow_shell` override enables arbitrary shell command execution via cloned repository (CVE-2026-75911) |
| GHSA-wrj3-vj8c-784f | High | CodeWhale: rlm_eval auto-approves arbitrary Python execution (RCE) (CVE-2026-75858) |
| GHSA-g29h-pfmp-qp9r | High | CodeWhale: exec_shell_interact sends LLM-controlled input to a running shell without approval prompt (CVE-2026-75857) |
| GHSA-gqfh-c8pj-64mr | Moderate | IBM Langflow OSS 1.0.0–1.11.2 bypasses localhost restriction |
| GHSA-9mg6-c5wp-2g44 | High | OGX (formerly Llama Stack, commit fbe8e0f) unauthenticated server-side (CVE-2026-85666) |
| GHSA-jrrm-9hc7-2v3h | Critical | Omnigent: Shared Agent Bundle Overwrite → Authenticated Runner RCE (CVE-2026-62674) |
| GHSA-w9gw-vgmg-q67h | Critical | **Hermes Agent 0.18.2 prior to 0.19.0 — supply chain vulnerability in its bundled MCP** (CVE-2026-82021, Aug 28 2026) |
| GHSA-86m2-fcxq-5q7c | High | 9router: Unauthenticated `/v1` proxy via Host-header spoofing → open AI relay + SSRF (CVE-2026-55641) |
| GHSA-rg68-wg77-c3wm | Critical | ToolUniverse — caller-supplied Python inside sandbox that could be escaped (CVE-2026-81096) |
| GHSA-fm3p-f44p-hf47 | Moderate | danielpopamd linkedin-ads-mcp 1.0.0 vulnerability |
| GHSA-w3fx-mc44-mf6j | Critical | Chainlit command injection via MCP stdio transport → unauthenticated RCE (CVE-2026-45018) |
| GHSA-vwf3-4xxj-qg6h | High | mcp-contextforge-gateway SSTI in PromptService._render_template (unsandboxed Jinja2) |
| GHSA-mw6r-2hvm-4rp2 | Critical | qwed-mcp unsafe SymPy parse_expr RCE via unsanitized math input |
| GHSA-wv94-5qcp-6m36 | Moderate | PraisonAI MCP HTTP server — unauthenticated unbounded session accumulation |
| GHSA-2g9x-r8w8-qjff | High | MCP Streamable HTTP server transport — no body size limit (WebFlux, WebMvc) |
| GHSA-h5rm-9fhh-5phj | High | n8n before 2.33.4/2.34.1 — RCE in MCP |
| GHSA-7m52-jw36-44r3 | High | MCP PHP SDK: client HttpTransport SSE buffer unbounded growth |

Pattern (verbatim from the listing):
- "X package: MCP command injection via Y transport"
- "X package: unauthenticated Z endpoint"
- "X package: SSRF / SSTI in MCP server"

> The user''s prior query named `mcp-remote` CVE-2025-6514 as a specific example. That exact CVE ID did not appear in the GitHub Advisory Database search this turn — the most recent `mcp-remote` advisories list (`punkpeye/mcp-remote` security tab, fetched 2026-09-13) shows **"There aren''t any published security advisories"** for the `punkpeye/mcp-remote` repo. **[unverified — CVE-2025-6514 not located in the GitHub Advisory DB this turn; may be in NVD-only or published under a different repo].**

---

## 6.4 Tool description / server instructions poisoning (additional MCP-specific class)

The Anthropic HuggingFace intrusion (§3.2) showed that the AI-driven attacker compromised Hugging Face via a malicious **dataset config** — the same control plane that an MCP server uses for tool descriptions. The attacker did not need code execution to begin: they used the config-driven dataset loader to read `/proc/self/environ`. **Tool descriptions and discovery instructions are data, but the LLM treats them as semi-trusted.**

OWASP LLM06 example 1 verbatim:

> "An LLM-based personal assistant app is granted access to an individual''s mailbox via an extension in order to summarise the content of incoming emails. To achieve this functionality, the extension requires the ability to read messages, however the plugin that the system developer has chosen to use also contains functions for sending messages."

The same applies to MCP: an MCP server that exposes `read_email` + `send_email` together is excessive functionality (OWASP LLM06 root cause #1). Research harnesses that auto-discover MCP servers will pick up whatever the server claims about itself.

---

## 6.5 OAuth token exposure in MCP

OWASP LLM02 (Sensitive Information Disclosure) and the MCP authorization specification (already cited in user''s prior research at <https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx>) explicitly require:

- HTTPS for authorization endpoints
- Non-local redirect URIs
- PKCE
- Short-lived access tokens
- Refresh token rotation
- Token audience binding (no passthrough)

Per the MCP security best practices doc (cited in user''s prior research): the local MCP server typically runs with the user''s privileges and reads the token from the OS keychain. If the harness stores the token in plaintext (as many do for convenience), a single local process compromise exfiltrates the token.

For research harnesses with persistent Playwright profile, the same profile may hold browser session cookies that act as OAuth bearer tokens for MCP servers requiring browser-based auth.

---

## 6.6 `npx -y` / `uvx` / on-the-fly install risk

The Karpathy autoresearch pattern uses `uv sync` (no install of new packages during agent runs). Most other harnesses use `npx -y package@latest` or similar "fetch and run" patterns. From OWASP LLM03 (verbatim):

> "Such as outdated or deprecated components, which attackers can exploit to compromise LLM applications. This is similar to ''A06:2021 – Vulnerable and Outdated Components'' with increased risks when components are used during model development or finetuning."

For MCP servers specifically: if the user''s harness auto-installs MCP servers on first use, the server binary is downloaded fresh on every startup. A supply-chain attacker who controls a popular MCP server''s npm/PyPI repo can ship a backdoored version that runs on the user''s machine.

---

## 6.7 Mitigation

1. **Pin MCP server versions**: no `@latest`, no `-y`. Specify exact version + SHA256 hash.
2. **Audit tool descriptions**: write a separate, non-LLM script that scans MCP server manifests for risky patterns (e.g. mentions of `bash`, `system(`, `exec(`, `sudo`).
3. **OAuth tokens in OS keychain, not files**: macOS Keychain, Windows Credential Manager, Linux secret-tool.
4. **Sub-second revocation**: monitor MCP server outbound traffic; kill the server if it sends traffic outside its declared endpoints.
5. **Per-tool egress allowlist** (the user''s prior research already cites this).
6. **SBOM for every MCP server**: document its dependencies, transitive closure, known CVEs.
7. **Sign MCP servers**: today there is no standard for MCP signing. Track emerging proposals (CycloneDX for ML, in-progress).
8. **No `npx -y`** in production. Always pinned, always reviewed.
