#requires -Version 5.1
<#
.SYNOPSIS
  Encoding-safe build wrapper.

.PARAMETER Step
    scan     - encoding scan only
    reencode - scan + auto-fix corrupt files
    build    - scan + reencode + run _build_v2.ps1
    rank     - scan + reencode + run _build_v2.ps1 + run _build_ranking.ps1
    full     - alias for 'rank'

.PARAMETER DryRun
  Don't write anything; just report.

.PARAMETER Force
  Overwrite .fixed.json without prompting.

.EXITCODE
  0  all clean
  1  corruption detected but not fixed
  2  build script failed
  3  HTML validation failed
#>

[CmdletBinding()]
param(
  [ValidateSet('scan','reencode','build','rank','full')]
  [string]$Step = 'full',
  [switch]$DryRun,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $PSCommandPath
$detectScript = Join-Path $dir '_detect_encoding.ps1'
$reencodeScript = Join-Path $dir '_reencode_json.ps1'
$buildV2Script = Join-Path $dir '_build_v2.ps1'
$rankScript = Join-Path $dir '_build_ranking.ps1'
$preCommitScript = Join-Path $dir '_pre_commit_check.ps1'

function Write-Section($title) {
  Write-Host ""
  Write-Host ('=' * 78)
  Write-Host " $title"
  Write-Host ('=' * 78)
}

function Get-CorruptFiles {
  $r = & $detectScript -Path $dir -PassThru -ErrorAction SilentlyContinue 2>$null
  if ($LASTEXITCODE -in 0,1) {
    return @($r | Where-Object { $_.Status -eq 'CORRUPT' })
  }
  return @()
}

# ===== STEP 1: SCAN =====
Write-Section "STEP 1: ENCODING SCAN ($dir)"
$scan = & $detectScript -Path $dir -PassThru 2>$null
$corrupt = $scan | Where-Object { $_.Status -eq 'CORRUPT' }
Write-Host ""
Write-Host ("Total files: {0}  Corrupt: {1}" -f $scan.Count, $corrupt.Count)

foreach ($s in $corrupt) { Write-Host ("  CORRUPT  {0}  {1}  U+FFFD={2}" -f $s.Name, $s.Encoding, $s.ReplCount) -ForegroundColor Yellow }

if ($Step -eq 'scan') {
  if (@($corrupt).Count -gt 0) { exit 1 } else { exit 0 }
}

# ===== STEP 2: AUTO-FIX =====
if (@($corrupt).Count -gt 0) {
  Write-Section "STEP 2: AUTO-FIX CORRUPT FILES"
  foreach ($f in $corrupt) {
    Write-Host ("Re-encoding: {0}" -f $f.Name)
    $args = @{ Path = $f.Path }
    if ($DryRun) {
      $args.DryRun = $true
    } else {
      $args.InPlace = $true
      if ($Force) { $args.Force = $true }
    }
    & $reencodeScript @args | Out-Null
  }
}

# ===== STEP 3: BUILD_V2 =====
if ($Step -in 'build','rank','full') {
  Write-Section "STEP 3: _build_v2.ps1"
  if ($DryRun) {
    Write-Host "[DRY RUN] would run $buildV2Script"
  } else {
    & $buildV2Script 2>&1 | ForEach-Object { Write-Host $_ }
    if ($LASTEXITCODE -ne 0) {
      Write-Host "build_v2 failed: $LASTEXITCODE" -ForegroundColor Red
      exit 2
    }
  }
}

# ===== STEP 4: BUILD_RANKING =====
if ($Step -in 'rank','full') {
  Write-Section "STEP 4: _build_ranking.ps1"
  if ($DryRun) {
    Write-Host "[DRY RUN] would run $rankScript"
  } else {
    & $rankScript 2>&1 | ForEach-Object { Write-Host $_ }
    if ($LASTEXITCODE -ne 0) {
      Write-Host "build_ranking failed: $LASTEXITCODE" -ForegroundColor Red
      exit 2
    }
  }
}

# ===== STEP 5: VERIFY HTML =====
$htmlOut = Join-Path (Split-Path -Parent $dir) 'llm-agent-efficiency-accuracy-mindmap-ranking.html'
if (Test-Path -LiteralPath $htmlOut) {
  Write-Section "STEP 5: VERIFY HTML OUTPUT"
  Write-Host ("HTML: {0}" -f $htmlOut)
  $bytes = [System.IO.File]::ReadAllBytes($htmlOut)
  $enc = New-Object System.Text.UTF8Encoding($false)
  $text = $enc.GetString($bytes)
  $repl = ([regex]::Matches($text, [char]0xFFFD)).Count
  Write-Host ("U+FFFD chars: $repl")
  if ($repl -eq 0) {
    Write-Host "HTML CLEAN" -ForegroundColor Green
    exit 0
  } else {
    Write-Host "HTML STILL HAS CORRUPTION" -ForegroundColor Red
    exit 3
  }
}

exit 0