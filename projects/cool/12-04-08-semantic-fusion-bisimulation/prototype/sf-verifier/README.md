# sf-verifier

Semantic Fusion Bisimulation Local Verification Schema — **deterministic, tamper-evident post-hoc audit envelope** for distributed multi-agent executions.

**Spec**: `docs/math-spec.md` v1.0 (`sf.math-spec/1.0`). Plan: `docs/development-plan.md` v4.2.

**Scope (per `docs/scope.md`)**: Records a single execution's local-global projection equivalence as a cryptographic envelope. **Not** a regulator-certified auditor. **Not** an unconstrained "100% safe" claim. See `docs/regulatory-mapping.md` for honest evaluation.

**Quick start**:

```bash
cd prototype/sf-verifier
npm install
npm run build              # tsc --noEmit
npm test                   # unit tests
npm run verify < trace.jsonl   # CLI: JSONL → EnvelopeDoc JSON
```

**Tests**: 60 e2e scenarios (S 11 / A 25 / C 5 / M 5 / B 13 / R 1) per `docs/e2e-adversarial-test-plan.md`.

## MCP Usage (dev-plan §1.9)

The SF Verifier CLI can be invoked from any MCP-capable agent by reading the JSONL fixture from disk and piping the verifier's JSON output back. No dedicated MCP server is registered (opencode.jsonc has no sf-verifier MCP entry); the canonical entrypoint is `node --experimental-strip-types src/cli.ts <path/to/trace.jsonl>`.

**Per-WU MCP needs** (dev-plan §1.9 verbatim):

| WU | MCP used |
|---|---|
| WU-04 (Zaichyk simulator fork) | `websearch` (paper supplement lookup), `context7` (npm license check) |
| WU-06 (3 docs) | `context7` (EU AI Act Art.12/14 verbatim), `grep_app` (scope.md §4 8-risk grep) |
| WU-50 (rule inject verify) | `lsp` (rule file front-matter validation) |
| WU-72 (breaking regression) | `codegraph` (theorem-5-13.ts call graph) |

This MVP does NOT register a dedicated MCP server. SF Verifier access from agents is via direct CLI invocation or programmatic import.
