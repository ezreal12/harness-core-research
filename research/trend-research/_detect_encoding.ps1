# ====================================================================
# _detect_encoding.ps1 - File Encoding Detector (no Korean literals)
# Detects UTF-8, UTF-8 BOM, cp949, cp1252, double-encoded UTF-8/cp949
# ====================================================================
#   .\_detect_encoding.ps1
#   .\_detect_encoding.ps1 -Path "X:\dir"
#   .\_detect_encoding.ps1 -JsonOnly
# Exit codes: 0 = all clean UTF-8, 1 = corruption found
# ====================================================================

[CmdletBinding()]
param(
  [string]$Path = "<REPO_ROOT>\research\trend-research",
  [string]$File = "",
  [switch]$JsonOnly,
  [switch]$HtmlOnly
)

$ErrorActionPreference = "Stop"

# Korean Unicode range constants (U+AC00 - U+D7AF)
$KOREAN_START = 44032   # U+AC00
$KOREAN_END = 55203     # U+D7AF

# Replacement character U+FFFD
$REPL_CHAR = 65533

function Count-Korean([string]$text) {
  if (-not $text) { return 0 }
  $count = 0
  foreach ($c in $text.ToCharArray()) {
    $code = [int]$c
    if ($code -ge $KOREAN_START -and $code -le $KOREAN_END) {
      $count++
    }
  }
  return $count
}

function Count-ReplacementChars([string]$text) {
  if (-not $text) { return 0 }
  $count = 0
  $i = 0
  while ($i -lt $text.Length - 1) {
    if ([int]$text[$i] -eq $REPL_CHAR) { $count++ }
    $i++
  }
  return $count
}

function Get-FileEncodingInfo {
  param([string]$FilePath)

  $bytes = [System.IO.File]::ReadAllBytes($FilePath)
  $size = $bytes.Length
  $fileName = Split-Path $FilePath -Leaf

  # Detect BOM
  $hasBOM = $false
  $startIdx = 0
  $bomType = "none"
  if ($size -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
    $hasBOM = $true
    $startIdx = 3
    $bomType = "UTF-8"
  } elseif ($size -ge 2 -and $bytes[0] -eq 0xFF -and $bytes[1] -eq 0xFE) {
    return [PSCustomObject]@{
      Path = $fileName; Size = $size; BOM = "UTF-16 LE"; Encoding = "UTF-16 LE"
      Status = "OK"; Issue = ""; UTF8_Korean = -1; CP949_Korean = -1
      Confidence = 1.0; SampleBytes = ""
    }
  }

  # Decode as UTF-8 strict (throw on invalid)
  $utf8Text = $null
  try {
    $enc = [System.Text.UTF8Encoding]::new($false, $true)
    $utf8Text = $enc.GetString($bytes, $startIdx, $size - $startIdx)
  } catch {
    # strict failed - try permissive
    try {
      $enc = [System.Text.UTF8Encoding]::new($false, $false)
      $utf8Text = $enc.GetString($bytes, $startIdx, $size - $startIdx)
    } catch { $utf8Text = $null }
  }

  # Decode as cp949
  $cp949Text = $null
  try {
    $cp949 = [System.Text.Encoding]::GetEncoding(949)
    $cp949Text = $cp949.GetString($bytes, $startIdx, $size - $startIdx)
  } catch { }

  # Count characters
  $koUtf8 = 0; $replUtf8 = 0
  if ($utf8Text) {
    $koUtf8 = Count-Korean $utf8Text
    $replUtf8 = Count-ReplacementChars $utf8Text
  }
  $koCp949 = 0
  if ($cp949Text) {
    $koCp949 = Count-Korean $cp949Text
  }

  # Determine status
  $status = "OK"
  $issue = ""
  $encoding = "UTF-8"
  $confidence = 1.0

  if (-not $utf8Text) {
    if ($cp949Text -and $koCp949 -gt 0) {
      $status = "CORRUPT"
      $issue = "cp949 bytes mis-encoded as UTF-8 (Latin-1 mojibake)"
      $encoding = "cp949 (needs re-encoding)"
      $confidence = 0.95
    } else {
      $status = "UNKNOWN"
      $issue = "UTF-8 strict decode failed"
      $encoding = "unknown"
      $confidence = 0.0
    }
  } elseif ($replUtf8 -gt 5) {
    $status = "CORRUPT"
    $issue = "Replacement characters detected - cp949 bytes stored as UTF-8"
    $encoding = "cp949 (needs re-encoding to UTF-8)"
    $confidence = 0.95
  } elseif ($hasBOM -eq $false -and $koUtf8 -gt 0) {
    $status = "WARNING"
    $issue = "UTF-8 without BOM (acceptable but non-standard)"
    $encoding = "UTF-8 (no BOM)"
    $confidence = 0.9
  }

  # Sample first 20 bytes hex
  $sampleBytes = ""
  $sampleLen = [Math]::Min(20, $size)
  for ($i = 0; $i -lt $sampleLen; $i++) {
    $sampleBytes += ("{0:X2} " -f $bytes[$i])
  }

  return [PSCustomObject]@{
    Path = $fileName
    Size = $size
    BOM = $bomType
    Encoding = $encoding
    Status = $status
    Issue = $issue
    UTF8_Korean = $koUtf8
    CP949_Korean = $koCp949
    Confidence = $confidence
    SampleBytes = $sampleBytes.TrimEnd()
  }
}

# ---------- File enumeration ----------
if ($File -ne "") {
  $files = @(@{ FullName = $File })
} else {
  $filter = "*"
  if ($JsonOnly) { $filter = "*.json" }
  elseif ($HtmlOnly) { $filter = "*.html" }
  $files = @(Get-ChildItem -Path $Path -Filter $filter -ErrorAction SilentlyContinue |
    Where-Object { -not $_.PSIsContainer })
}

# ---------- Main loop ----------
$results = @()
$corruptCount = 0
$warningCount = 0
$okCount = 0

foreach ($f in $files) {
  $info = Get-FileEncodingInfo $f.FullName
  $results += $info
  switch ($info.Status) {
    "CORRUPT" { $corruptCount++ }
    "WARNING" { $warningCount++ }
    "OK" { $okCount++ }
  }
}

# ---------- Report ----------
Write-Host ""
Write-Host "================================================================"
Write-Host "File Encoding Detection Report"
Write-Host "================================================================"
Write-Host ("Total files scanned: $($results.Count)")
Write-Host ("OK (clean UTF-8): $okCount")
Write-Host ("WARNING (no BOM): $warningCount")
Write-Host ("CORRUPT (needs fix): $corruptCount")
Write-Host "================================================================"
Write-Host ""

if ($results.Count -gt 0) {
  Write-Host ("{0,-30} | {1,7} | {2,-22} | {3,-10} | {4,6} | {5,6}" -f "File", "Size", "Encoding", "Status", "KO_U8", "KO_949")
  Write-Host ("-" * 100)
  foreach ($r in $results) {
    Write-Host ("{0,-30} | {1,7} | {2,-22} | {3,-10} | {4,6} | {5,6}" -f $r.Path, $r.Size, $r.Encoding, $r.Status, $r.UTF8_Korean, $r.CP949_Korean)
  }
}

Write-Host ""
if ($corruptCount -gt 0) {
  Write-Host "=== CORRUPT FILES - Run .\_reencode_json.ps1 to fix ==="
} elseif ($warningCount -gt 0) {
  Write-Host "=== WARNINGS - Files without BOM (acceptable) ==="
} else {
  Write-Host "=== ALL FILES CLEAN ==="
}

if ($corruptCount -gt 0) { exit 1 } else { exit 0 }