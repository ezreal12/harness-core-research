# Encoding Integrity Guide

This document captures the bug class, root cause, and prevention architecture
for the encoding corruption that affected `_recheck_07.json` -> `_parsed_v2.json`
-> `llm-agent-efficiency-accuracy-mindmap-ranking.html`.

---

## 1. Bug Class: cp949 bytes stored in a UTF-8 file

### Symptom

A JSON file produced by a subagent passes through `Get-Content` /
`ConvertFrom-Json` and is later written with `Set-Content -Encoding UTF8` or
`[System.IO.File]::WriteAllText(..., [System.Text.Encoding]::UTF8)`. The
output JSON file contains U+FFFD replacement characters (`EF BF BD`) in
places where Korean text should appear.

In the rendered HTML, this shows up as `?쒖쨪` and `?붿빟` mojibake strings
(when viewed in a cp949 console or browser that decodes the wrong way).

### Root cause

1. **Korean Windows + cp949 default codepage.** PowerShell 5.1 on Korean
   Windows defaults its thread encoding to **cp949** (code page 949), also
   called EUC-KR. When a script reads Korean text via `Get-Content -Raw`
   without specifying `-Encoding`, the text is decoded as cp949, then the
   string is re-encoded as UTF-8 when written. If the source had cp949
   single-byte characters in the 0x80-0xFF range (Korean syllable blocks),
   those bytes survive the round trip but get encoded as 3-byte UTF-8
   sequences that represent the *correct* Unicode characters. **This path
   is actually safe.**

2. **The dangerous path: invalid UTF-8 bytes written verbatim.** When a
   subagent writes a heredoc-style payload that contains raw cp949 bytes
   (for example a JSON string with single-byte `0xA1` middle dot, `0xB7`
   Korean `와`, etc.) and saves with `Set-Content -Encoding UTF8`, the bytes
   go straight into the file **without conversion**. The file then has bytes
   that are NOT valid UTF-8 lead bytes (cp949 single bytes 0x80-0xFF are
   not valid UTF-8).

3. **Decoder substitution.** When `_build_v2.ps1` or any later pipeline
   reads this file with `[System.Text.Encoding]::UTF8.GetString(...)`, the
   .NET UTF-8 decoder has `throwOnInvalidBytes=false` by default. It
   substitutes **U+FFFD** (`EF BF BD`) for each invalid byte. The original
   Korean text is now **irreversibly lost**.

4. **Propagation.** The U+FFFD chars survive every subsequent pass because
   they are valid Unicode code points. They make it into `_parsed_v2.json`,
   then into the HTML, where they render as `?쒖쨪` etc. depending on the
   consumer's encoding.

### Why one file was corrupt but not the others

The corruption was localized to `_recheck_07.json` (1266 U+FFFD chars).
That single file was produced by one subagent task that handled Korean text
through a code path that did not respect UTF-8. The other 12 `_recheck_*.json`
files were generated correctly and remain clean to this day.

`_flat_links_partial3.json` (2138 U+FFFD) was a *derivative* file
(rebuilt from a now-deleted intermediate state). It is not consumed by any
build script and was removed.

`_parsed_v2.json` (726 U+FFFD) is the *aggregator output*; it picked up the
corruption via the `_recheck_07.json -> cat 07 entries` lookup path in
`_build_v2.ps1`.

The HTML output (476,369 bytes, 726 U+FFFD) is the *visible* artifact.

### Concrete byte evidence

```
_recheck_07.json, byte 0..15:        7B 0D 0A 20 20 20 20 7B 0D 0A 20 20 20 20 20 20
_parsed_v2.json, byte 0..15:         EF BB BF 5B 0D 0A 20 20 20 20 7B 0D 0A 20 20 20 20
_llm-agent-...html, byte 8894+ :     EC 9D 84 20 EC B8 A1 EC A0 95 ED 95 9C EB 8B A4
                                    (을  측정 한 다 - clean after fix)
_pre_fix _parsed_v2.json around     4D 43 50 EF BF BD EF BF BD 20 EF BF BD EF BF BD
   rationale_extended[0]:           (MCP?? ?? - corrupted with EF BF BD)
```

`EF BF BD` is the UTF-8 encoding of U+FFFD (REPLACEMENT CHARACTER). This is
the smoking gun for "UTF-8 decoder saw invalid bytes and substituted".

---

## 2. Fix Architecture (4 scripts + 1 library)

All scripts live in `research/trend-research/`. They use only PowerShell 5.1
builtins and .NET — no third-party dependencies.

| Script                      | Role                                                            |
| --------------------------- | --------------------------------------------------------------- |
| `_detect_encoding.ps1`      | Read-only scanner that flags files as clean / corrupt / unknown |
| `_reencode_json.ps1`        | Atomic re-encoder: tries multiple decode chains, writes UTF-8 no-BOM |
| `_pre_commit_check.ps1`     | Function library + standalone runner for the build gate          |
| `_safe_build.ps1`           | End-to-end pipeline wrapper (scan -> fix -> build -> rank -> verify) |

### 2.1 `_detect_encoding.ps1`

Reads every `.json`, `.html`, `.htm`, `.md`, `.txt` file in a directory as
**raw bytes via `[System.IO.File]::ReadAllBytes`** (never `Get-Content`),
then classifies:

- `UTF-8 BOM` / `UTF-8 no-BOM` (clean)
- `UTF-16 LE/BE BOM`
- `UTF-8 corrupt (replacement chars)` — strict UTF-8 decode succeeded but
  the resulting string contains U+FFFD chars
- `cp949 (EUC-KR) mislabeled as UTF-8` — strict UTF-8 decode failed AND
  the bytes decode cleanly as cp949 (the bug class that affected us)
- `unknown` — strict decode fails AND no fallback works

Exit code: 0 if all clean, 1 if at least one corrupt file.

```powershell
PS> .\_detect_encoding.ps1                    # scan script directory, human output
PS> .\_detect_encoding.ps1 -Quiet             # only set exit code
PS> .\_detect_encoding.ps1 -PassThru | Where-Object { $_.Status -eq 'CORRUPT' }
```

### 2.2 `_reencode_json.ps1`

For a single corrupt JSON file, tries the following decode chains in order
and scores each by (a) parseable as JSON, (b) fewest U+FFFD, (c) most
Korean characters present:

1. UTF-8 strict (the expected case)
2. cp949 (the recovery case for our bug)
3. Latin-1 / cp1252
4. double-decode (cp949 -> bytes -> UTF-8 string), which catches the rare
   case where bytes were already encoded as UTF-8 of a cp949 string

Selected decoder's output is written atomically (temp file + move) as
**UTF-8 no-BOM**. U+FFFD chars that survive any decode are replaced with
the user-supplied `-Placeholder` (default: `[인코딩 손실]`) so the
downstream consumer can spot the loss.

```powershell
PS> .\_reencode_json.ps1 -Path .\_recheck_07.json -DryRun
PS> .\_reencode_json.ps1 -Path .\_recheck_07.json -InPlace -Force
```

For files where the corruption is mixed (some sections valid UTF-8, others
broken), a single global decode is **not enough**. The right fix is to
regenerate the file from clean upstream sources — which is exactly what the
safe_build wrapper does.

### 2.3 `_pre_commit_check.ps1`

Two modes:

- **Dot-sourced** as a library: `Test-FileEncoding`, `Test-PathEncoding`,
  `Test-HtmlKorean`, `Invoke-PreCommitCheck` are exposed for any build
  script to call.
- **Standalone** runner: `& _pre_commit_check.ps1 -Path . -HtmlPath out.html`
  prints a one-shot report and exits 0 (clean) / 1 (errors).

Detects:

- U+FFFD replacement chars
- literal `??` mojibake marker
- Latin-1 / cp949 bytes mislabeled as UTF-8
- HTML missing `<meta charset="utf-8">`
- HTML `lang` attribute mismatch

### 2.4 `_safe_build.ps1`

The pipeline wrapper. Recommended replacement for direct calls to
`_build_v2.ps1` and `_build_ranking.ps1`.

```powershell
PS> .\_safe_build.ps1 -Step scan         # just check, do nothing
PS> .\_safe_build.ps1 -Step reencode     # scan + auto-fix any cp949 files
PS> .\_safe_build.ps1 -Step build        # reencode + run _build_v2.ps1
PS> .\_safe_build.ps1 -Step full         # reencode + _build_v2 + _build_ranking + verify HTML
```

The wrapper:

1. Runs `_detect_encoding.ps1` (PassThru)
2. For each corrupt file: runs `_reencode_json.ps1 -InPlace -Force`
3. Runs `_build_v2.ps1`
4. Runs `_build_ranking.ps1`
5. Reads the HTML and asserts U+FFFD == 0, exits 0/3 accordingly

Exit codes:

| Code | Meaning                                          |
| ---- | ------------------------------------------------ |
| 0    | Pipeline succeeded, all outputs clean            |
| 1    | Corruption detected but no re-encode attempted   |
| 2    | Build script (`_build_v2` or `_build_ranking`) failed |
| 3    | HTML still contains U+FFFD after the pipeline   |

---

## 3. Usage examples

### Detecting encoding corruption

```powershell
cd research\trend-research
.\_detect_encoding.ps1
```

```
CORRUPT  _recheck_07.json                  cp949 (EUC-KR) mislabeled as UTF-8   794 Korean chars recoverable
CORRUPT  _parsed_v2.json                   UTF-8 corrupt (replacement chars)     U+FFFD=726
$LASTEXITCODE  1
```

### Fixing a single file

```powershell
.\_reencode_json.ps1 -Path .\_recheck_07.json -DryRun        # preview only
.\_reencode_json.ps1 -Path .\_recheck_07.json -InPlace -Force   # write
```

### Adding pre-commit check to a build script

```powershell
. .\_pre_commit_check.ps1

$r = Invoke-PreCommitCheck -Path .\_parsed_v2.json -HtmlPath ..\llm-agent-efficiency-accuracy-mindmap-ranking.html
if (-not $r.AllClean) {
    Write-Host "BLOCKED - encoding issues:" -ForegroundColor Red
    $r.Issues | ForEach-Object { Write-Host ("  [{0}] {1}" -f $_.Severity, $_.Message) }
    exit 1
}
```

### One-shot full pipeline

```powershell
.\_safe_build.ps1 -Step full
```

Runs scan + auto-fix + build + rank + verify. Exits 0 only if everything is
clean.

---

## 4. Common pitfalls (and how to avoid them)

### ❌ `Get-Content -Raw | ConvertFrom-Json`

On Korean Windows this defaults to cp949. If the file contains cp949 single
bytes (the bug class), `ConvertFrom-Json` either errors or silently parses
garbage. **Use `[System.IO.File]::ReadAllBytes` + explicit UTF-8 decode.**

### ❌ `Set-Content -Encoding UTF8` in PowerShell 5.1

Emits a UTF-8 BOM (`EF BB BF`) at the start of the file. This is *usually*
fine but trips tools that don't expect a BOM. **Use
`[System.IO.File]::WriteAllText($path, $text, [System.Text.UTF8Encoding]::new($false))`**
for UTF-8 no-BOM, or `Out-File -Encoding utf8NoBOM` (PS 6+ only).

### ❌ `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8`

This only changes how **PowerShell's console renders output to your
terminal**. It does NOT change how `Get-Content` reads files. If your
script reads a file with `Get-Content` and writes with `Set-Content`, the
encoding you see in the console is decoupled from the encoding on disk.

### ❌ Reading cp949 bytes as UTF-8 then writing back

`[System.Text.Encoding]::UTF8.GetString($cp949Bytes)` produces a string
containing U+FFFD where the bytes are invalid UTF-8. **Always validate
with `New-Object System.Text.UTF8Encoding($false, $true)`** (throw-on-
invalid-bytes) before assuming the bytes are clean.

### ❌ Assuming `ConvertFrom-Json` round-trips bytes

`ConvertFrom-Json` -> `ConvertTo-Json` is lossy for binary content and
silent on encoding errors. If you must edit JSON by hand, read and write
as raw bytes; never let `ConvertFrom-Json` see invalid UTF-8.

### ❌ Allowing subagents to write files with embedded heredoc Korean text

Subagent tasks that produce structured JSON should be told to:

1. Read existing files with explicit UTF-8 (no `Get-Content`)
2. Construct strings from Unicode literals, not embedded heredoc text
3. Write with `Out-File -Encoding utf8NoBOM` (or write raw bytes)

If a subagent must produce Korean text, prefer `ConvertTo-Json` on
PSCustomObject so the output is always valid UTF-8.

### ❌ Trusting "files look fine in Notepad++"

Notepad++ auto-detects encoding. PowerShell 5.1 does not. A file that
renders correctly in Notepad++ (cp949 detected) can still trip every
PowerShell pipeline. Always run `_detect_encoding.ps1` over output
directories before assuming data integrity.

---

## 5. Evidence ledger (this incident)

| Timestamp (UTC) | Action                          | Files                                          | Status   |
| --------------- | ------------------------------- | ---------------------------------------------- | -------- |
| 2026-09-03      | Detection scan                  | 66 files                                       | 3 corrupt |
| 2026-09-03      | `_recheck_07.json` re-encoded   | 13,463 bytes cp949 -> 14,258 bytes UTF-8 no-BOM | clean    |
| 2026-09-03      | `_flat_links_partial3.json` removed (orphan) | 228,985 bytes deleted                  | n/a      |
| 2026-09-03      | `_build_v2.ps1` regenerated `_parsed_v2.json` | 357,521 -> 356,554 bytes, U+FFFD 726 -> 0 | clean    |
| 2026-09-03      | `_build_ranking.ps1` regenerated HTML | 477,336 -> 476,369 bytes, U+FFFD 726 -> 0 | clean    |
| 2026-09-03      | Final pre-commit check          | 49 files + 1 HTML                              | ALL CLEAN |

### Files touched

- **Fixed:** `_recheck_07.json`, `_parsed_v2.json`,
  `..\llm-agent-efficiency-accuracy-mindmap-ranking.html`
- **Removed (orphan):** `_flat_links_partial3.json`, `_projects_backup.html`
- **Created (prevention):** `_detect_encoding.ps1`, `_reencode_json.ps1`,
  `_pre_commit_check.ps1`, `_safe_build.ps1`, `ENCODING.md`
- **Backed up:** originals moved to `..\trend-research_backup_pre_fix\`

### What this run *would* have caught

Running `_safe_build.ps1 -Step scan` BEFORE any subagent writes a JSON file
would have flagged the corruption at write time, with a clear pointer
("`_recheck_07.json` decodes cleanly as cp949 — was it saved with
`Set-Content -Encoding UTF8` from cp949 bytes?").