[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$dir = "<REPO_ROOT>\research\trend-research"

function Read-JsonNoBom($path) {
  $bytes = [System.IO.File]::ReadAllBytes($path)
  if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) { $bytes = $bytes[3..($bytes.Length - 1)] }
  $text = [System.Text.Encoding]::UTF8.GetString($bytes) -replace "`r`n", "`n"
  return ($text | ConvertFrom-Json)
}

# Load _parsed.json to extract SOURCE_LINKS for Cat 01 and Cat 14
$parsed = Read-JsonNoBom "$dir\_parsed.json"

# Extract SOURCE_LINKS from each idea's Definition
function Get-SourceLinks($def) {
  $links = @()
  # Pattern 1: SOURCE_LINKS section
  if ($def -match '(?s)\*\*SOURCE_LINKS\*\*:(.*?)(?:-{3,}|$)') {
    $sec = $matches[1]
    $lm = [regex]::Matches($sec, '^\s*-\s*(.+?)\s+(https?://\S+)\s*$', 'Multiline')
    foreach ($m in $lm) {
      $title = $m.Groups[1].Value.Trim() -replace '\s+-\s*$', ''
      $links += @{title = $title; url = $m.Groups[2].Value.Trim()}
    }
  }
  return $links
}

# Build enrichment for Cat 01 and Cat 14
$enrichment = @{}
foreach ($cat in @('01','14')) {
  $ideas = $parsed.$cat
  for ($i = 0; $i -lt $ideas.Count; $i++) {
    $idea = $ideas[$i]
    $links = Get-SourceLinks $idea.Definition
    if ($links.Count -gt 0) {
      $key = "$cat-$i"
      $enrichment[$key] = @{
        name = $idea.Name
        rationale_extended = $idea.RATIONALE
        source_links = $links
      }
    }
  }
}

Write-Host ("Enrichment entries: $($enrichment.Count)")
Write-Host ("Sample Cat 01 idx 0:")
if ($enrichment.ContainsKey('01-0')) {
  Write-Host ("  Name: $($enrichment['01-0'].name)")
  Write-Host ("  Links: $($enrichment['01-0'].source_links.Count)")
}

# Load existing _flat_links.json and merge
$flatObj = Read-JsonNoBom "$dir\_flat_links.json"
$flat = @{}
foreach ($p in $flatObj.PSObject.Properties) {
  $flat[$p.Name] = $p.Value
}

# Add new entries (only if not already present)
$added = 0
foreach ($k in $enrichment.Keys) {
  if (-not $flat.ContainsKey($k)) {
    $flat[$k] = $enrichment[$k]
    $added++
  }
}
Write-Host ("")
Write-Host ("Added new entries: $added")
Write-Host ("Total flat entries: $($flat.Count)")

# Save updated _flat_links.json
$flat | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath "$dir\_flat_links.json" -Encoding UTF8 -NoNewline
Write-Host ("Saved: _flat_links.json ({0} bytes)" -f (Get-Item "$dir\_flat_links.json").Length)