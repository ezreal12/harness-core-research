[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$dir = "<REPO_ROOT>\research\trend-research"

function Read-JsonNoBom($path) {
  $bytes = [System.IO.File]::ReadAllBytes($path)
  if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) { $bytes = $bytes[3..($bytes.Length - 1)] }
  $text = [System.Text.Encoding]::UTF8.GetString($bytes) -replace "`r`n", "`n"
  return ($text | ConvertFrom-Json)
}

# Load _parsed.json and extract SOURCE_LINKS for Cat 01, 12, 14 using TWO patterns
$parsed = Read-JsonNoBom "$dir\_parsed.json"

function Get-SourceLinks($def) {
  $links = @()
  if ($def -match '(?s)\*\*SOURCE_LINKS\*\*:(.*?)(?:\n-|\Z)') {
    $sec = $matches[1]
    # Pattern A: "- Title. Venue — URL"
    $lm1 = [regex]::Matches($sec, '^\s*-\s*(.+?)\s+(https?://\S+)\s*$', 'Multiline')
    foreach ($m in $lm1) {
      $title = $m.Groups[1].Value.Trim() -replace '\s+-\s*$', ''
      $links += @{title = $title; url = $m.Groups[2].Value.Trim()}
    }
    # Pattern B: "URL (venue)" or "URL, URL" or "URL\n URL"
    if ($links.Count -eq 0) {
      $um = [regex]::Matches($sec, '(https?://\S+)')
      foreach ($m in $um) {
        $url = $m.Groups[1].Value.TrimEnd('.,)')
        $links += @{title = "arXiv paper"; url = $url}
      }
    }
  }
  return $links
}

# Build enrichment for Cat 01, 12, 14
$enrichment = @{}
foreach ($cat in @('01','12','14')) {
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

Write-Host ("Enrichment entries (Cat 01+12+14): $($enrichment.Count)")
$byCat = $enrichment.Keys | Group-Object { ($_ -split '-')[0] }
foreach ($g in $byCat) {
  Write-Host ("  $($g.Name): $($g.Count)")
}

# Sample Cat 12 first
Write-Host ""
Write-Host "Cat 12 first enrichment:"
if ($enrichment.ContainsKey('12-0')) {
  $e = $enrichment['12-0']
  Write-Host "  Name: $($e.name)"
  Write-Host "  Links: $($e.source_links.Count)"
  foreach ($l in $e.source_links) {
    Write-Host "    - $($l.title) :: $($l.url)"
  }
}

# Load existing _flat_links.json and merge
$flatObj = Read-JsonNoBom "$dir\_flat_links.json"
$flat = @{}
foreach ($p in $flatObj.PSObject.Properties) {
  $flat[$p.Name] = $p.Value
}

# Add new entries (only if not already present)
$added = 0
$overwritten = 0
foreach ($k in $enrichment.Keys) {
  if ($flat.ContainsKey($k)) {
    # Already exists from _recheck_NN.json - keep existing
    $overwritten++
  } else {
    $flat[$k] = $enrichment[$k]
    $added++
  }
}
Write-Host ""
Write-Host ("Added new: $added / overwritten (kept existing): $overwritten")
Write-Host ("Total flat entries: $($flat.Count)")

$flat | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath "$dir\_flat_links.json" -Encoding UTF8 -NoNewline
Write-Host ("Saved: _flat_links.json ({0} bytes)" -f (Get-Item "$dir\_flat_links.json").Length)