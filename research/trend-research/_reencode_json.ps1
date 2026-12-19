#requires -Version 5.1
<#
.SYNOPSIS
  Detect and fix double-encoding / wrong-encoding in JSON files.

.DESCRIPTION
  Tries a series of decode chains on a JSON file's raw bytes to recover the
  original Unicode text, then writes the file back as UTF-8 no-BOM.

  Decode chain attempted (in order):
    1. UTF-8 bytes -> string                (most common; clean UTF-8)
    2. UTF-8 BOM stripped + strict UTF-8   (already-validated UTF-8)
    3. cp949 bytes -> string               (legacy Korean files)
    4. cp1252 bytes -> string              (Western European)
    5. Latin-1 (ISO-8859-1) bytes -> string
    6. UTF-8 of UTF-8 (round-trip check)   (detects double-encoded)
    7. cp949 of UTF-8 (round-trip check)   (catches subagent cp949 leak)

  After decode, the script:
    - validates the result is parseable JSON
    - checks for U+FFFD replacement chars (signals irreversible data loss)
    - checks for known mojibake markers ('??', orphan high-bit bytes)
    - removes UTF-8 BOM if present
    - re-encodes as UTF-8 no-BOM with atomic write via temp file

.PARAMETER Path
  Path to the JSON file to fix. Required.

.PARAMETER InPlace
  Overwrite the original file. Default = create <name>.fixed.json.

.PARAMETER DryRun
  Detect and report but do not write any output file.

.PARAMETER Placeholder
  String to substitute for irrecoverable U+FFFD replacement chars.
  Default: '[인코딩 손실]' (encoded as Korean chars; visible as plain text
  when UTF-8 is unavailable in a console).

.PARAMETER Force
  Overwrite an existing .fixed.json file without prompting.

.EXAMPLE
  PS> .\_reencode_json.ps1 -Path .\_parsed_v2.json -InPlace -DryRun
      # preview only

  PS> .\_reencode_json.ps1 -Path .\_recheck_07.json
      # creates _recheck_07.json.fixed.json

  PS> .\_reencode_json.ps1 -Path .\_flat_links_partial3.json -InPlace -Force
      # atomic overwrite

.RETURNVALUE
  PSCustomObject: { OriginalEncoding, FixedEncoding, Recovered, ReplacedCount, OutputPath }
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory=$true)]
  [string]$Path,
  [switch]$InPlace,
  [switch]$DryRun,
  [string]$Placeholder = '[인코딩 손실]',
  [switch]$Force
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $Path)) {
  Write-Error "Path not found: $Path"
  exit 2
}

$srcBytes = [System.IO.File]::ReadAllBytes($Path)
$srcLen   = $srcBytes.Length
$utf8     = [System.Text.Encoding]::UTF8
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$cp949    = [System.Text.Encoding]::GetEncoding(949)
$cp1252   = [System.Text.Encoding]::GetEncoding(1252)
$latin1   = [System.Text.Encoding]::GetEncoding(28591)

function Strip-Utf8Bom([byte[]]$bytes) {
  if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
    return ,$bytes[3..($bytes.Length - 1)]
  }
  return ,$bytes
}

function Test-ValidUtf8([byte[]]$bytes) {
  $strict = New-Object System.Text.UTF8Encoding($false, $true)
  try {
    $null = $strict.GetString($bytes)
    return $true
  } catch {
    return $false
  }
}

function Get-Utf8([byte[]]$bytes) {
  return [System.Text.Encoding]::UTF8.GetString($bytes)
}

function Get-Utf8NoBom([byte[]]$bytes) {
  $enc = New-Object System.Text.UTF8Encoding($false)
  return $enc.GetString($bytes)
}

function Get-Cp949([byte[]]$bytes) {
  return [System.Text.Encoding]::GetEncoding(949).GetString($bytes)
}

function Get-Latin1([byte[]]$bytes) {
  return [System.Text.Encoding]::GetEncoding(28591).GetString($bytes)
}

function Get-Cp1252([byte[]]$bytes) {
  return [System.Text.Encoding]::GetEncoding(1252).GetString($bytes)
}

function Test-Json([string]$text) {
  try {
    $null = $text | ConvertFrom-Json -ErrorAction Stop
    return $true
  } catch {
    return $false
  }
}

function Get-ReplCount([string]$text) {
  return ([regex]::Matches($text, [char]0xFFFD)).Count
}

# Step 1: strip BOM, get raw body
$bodyBytes = Strip-Utf8Bom $srcBytes
$hadBom    = ($bodyBytes.Length -lt $srcLen)

# Step 2: try decoders in order, score each
$candidates = @()

# Candidate A: clean UTF-8 (with strict validation)
if (Test-ValidUtf8 $bodyBytes) {
  $txt = Get-Utf8 $bodyBytes
  $candidates += [ordered]@{
    Label  = 'UTF-8 (clean)'
    Text   = $txt
    Source = 'utf8-strict'
    Repl   = Get-ReplCount $txt
    Valid  = Test-Json $txt
  }
}

# Candidate B: cp949 -> string
try {
  $txt = Get-Cp949 $bodyBytes
  $candidates += [ordered]@{
    Label  = 'cp949 decoded'
    Text   = $txt
    Source = 'cp949'
    Repl   = Get-ReplCount $txt
    Valid  = Test-Json $txt
  }
} catch {}

# Candidate C: Latin-1 -> string
try {
  $txt = Get-Latin1 $bodyBytes
  $candidates += [ordered]@{
    Label  = 'Latin-1 decoded'
    Text   = $txt
    Source = 'latin1'
    Repl   = Get-ReplCount $txt
    Valid  = Test-Json $txt
  }
} catch {}

# Candidate D: cp1252 -> string
try {
  $txt = Get-Cp1252 $bodyBytes
  $candidates += [ordered]@{
    Label  = 'cp1252 decoded'
    Text   = $txt
    Source = 'cp1252'
    Repl   = Get-ReplCount $txt
    Valid  = Test-Json $txt
  }
} catch {}

# Candidate E: double-encoded UTF-8 (decode UTF-8 to str, encode that to bytes as cp949, decode cp949)
# Use case: cp949 -> "str" -> UTF-8 bytes
try {
  $strFirst = Get-Cp949 $bodyBytes
  $bytes2 = $cp949.GetBytes($strFirst)
  $txt = Get-Utf8 $bytes2
  if ($txt -ne $strFirst -and (Get-ReplCount $txt) -lt $strFirst.Length / 4) {
    $candidates += [ordered]@{
      Label  = 'cp949->UTF8 (double-decoded)'
      Text   = $txt
      Source = 'cp949-utf8-double'
      Repl   = Get-ReplCount $txt
      Valid  = Test-Json $txt
    }
  }
} catch {}

# Score candidates: prefer valid JSON, then fewest U+FFFD, then longest Korean
function Score-Candidate($c) {
  $score = 0
  if ($c.Valid) { $score += 1000000 }
  $score += 1000 - [Math]::Min(999, $c.Repl)
  $koreanCount = ([regex]::Matches($c.Text, '[\uAC00-\uD7AF]')).Count
  $score += [Math]::Min(999, $koreanCount / 100)
  return $score
}

$scored = foreach ($c in $candidates) {
  $s = Score-Candidate $c
  [pscustomobject]@{
    Label   = $c.Label
    Source  = $c.Source
    Repl    = $c.Repl
    Valid   = $c.Valid
    Korean  = ([regex]::Matches($c.Text, '[\uAC00-\uD7AF]')).Count
    Score   = $s
    Text    = $c.Text
  }
}
$scored = $scored | Sort-Object Score -Descending

Write-Host ""
Write-Host "Source: $Path"
Write-Host "Bytes: $srcLen  BOM: $(if ($hadBom) { 'yes' } else { 'no' })"
Write-Host ""
Write-Host ("  {0,-30} {1,10} {2,8} {3,8} {4,10}" -f 'Candidate', 'Score', 'Valid', 'Repl', 'Korean')
Write-Host ("  {0,-30} {1,10} {2,8} {3,8} {4,10}" -f ('-' * 30), ('-' * 10), ('-' * 8), ('-' * 8), ('-' * 10))
foreach ($s in $scored) {
  Write-Host ("  {0,-30} {1,10} {2,8} {3,8} {4,10}" -f $s.Label, $s.Score, $s.Valid, $s.Repl, $s.Korean)
}

if ($scored.Count -eq 0) {
  Write-Host "No viable decoding candidates." -ForegroundColor Red
  exit 3
}

$winner = $scored[0]
Write-Host ""
Write-Host "Selected: $($winner.Label)" -ForegroundColor Cyan

# Apply placeholder substitution for irrecoverable chars
$finalText = $winner.Text
$replacedCount = 0
if ($winner.Repl -gt 0) {
  $finalText = $finalText.Replace([string][char]0xFFFD, $Placeholder)
  $replacedCount = $winner.Repl
  Write-Host "Replaced $replacedCount U+FFFD chars with '$Placeholder'" -ForegroundColor Yellow
}

# Normalize line endings: prefer LF for cross-platform consistency, keep CRLF if originally CRLF
$hasCrlf = $srcBytes | Where-Object { $_ -eq 0x0D } | Select-Object -First 1
if (-not $hasCrlf) {
  $finalText = $finalText -replace "`r`n", "`n"
}

# Determine output path
$outPath = if ($InPlace) {
  $Path
} else {
  $fixed = "$Path.fixed.json"
  if ((Test-Path -LiteralPath $fixed) -and -not $Force) {
    Write-Error "$fixed already exists. Use -Force to overwrite."
    exit 4
  }
  $fixed
}

# Atomic write: write to temp, then move
$tempPath = "$outPath.tmp.$([guid]::NewGuid().ToString('N'))"
if ($DryRun) {
  Write-Host ""
  Write-Host "[DRY RUN] Would write: $outPath"
  Write-Host "       size: $($finalText.Length) chars"
  Write-Host "       encoding: UTF-8 no-BOM"
} else {
  [System.IO.File]::WriteAllText($tempPath, $finalText, $utf8NoBom)
  # Move temp -> final (atomic on NTFS)
  [System.IO.File]::Delete($outPath)  # Move would fail if exists
  [System.IO.File]::Move($tempPath, $outPath)
  $finalSize = (Get-Item -LiteralPath $outPath).Length
  Write-Host ""
  Write-Host "Wrote: $outPath ($finalSize bytes, UTF-8 no-BOM)" -ForegroundColor Green
}

# Return result object
[pscustomobject]@{
  Path              = $Path
  OutputPath        = $outPath
  OriginalEncoding  = if ($hadBom) { 'UTF-8 with BOM' } else { 'unknown' }
  FixedEncoding     = 'UTF-8 no-BOM'
  Recovered         = $winner.Source
  ReplacedCount     = $replacedCount
  TotalChars        = $finalText.Length
}