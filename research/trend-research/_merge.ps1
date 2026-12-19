[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$dir = "<REPO_ROOT>\research\trend-research"

function Read-JsonNoBom($path) {
  $bytes = [System.IO.File]::ReadAllBytes($path)
  if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
    $bytes = $bytes[3..($bytes.Length - 1)]
  }
  $text = [System.Text.Encoding]::UTF8.GetString($bytes) -replace "`r`n", "`n"
  return ($text | ConvertFrom-Json)
}

# 10 completed files (Cat 04 and 07 still pending)
$completedFiles = @('_recheck_02.json','_recheck_03.json','_recheck_05.json','_recheck_06.json','_recheck_08.json','_recheck_09.json','_recheck_10.json','_recheck_13.json','_recheck_15.json','_recheck_16.json')

# Build flat lookup keyed by "cat-idea_idx"
$merged = @{}
$totalIdeas = 0
$withLinks = 0
$totalLinks = 0

foreach ($f in $completedFiles) {
  $path = Join-Path $dir $f
  if (-not (Test-Path $path)) { continue }
  $obj = Read-JsonNoBom $path
  foreach ($idea in $obj) {
    $key = "$($idea.cat)-$($idea.idea_idx)"
    $merged[$key] = @{
      rationale_extended = $idea.rationale_extended
      source_links = $idea.source_links
    }
    $totalIdeas++
    if ($idea.source_links.Count -gt 0) { $withLinks++ }
    $totalLinks += $idea.source_links.Count
  }
}

Write-Host ("Merged: $totalIdeas ideas, $withLinks with links, $totalLinks total links")
Write-Host ("Unique keys: $($merged.Count)")

# Save as _flat_links.json (full lookup)
$flatPath = Join-Path $dir "_flat_links.json"
$merged | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $flatPath -Encoding UTF8 -NoNewline
Write-Host ("Saved: $flatPath ({0} bytes)" -f (Get-Item $flatPath).Length)