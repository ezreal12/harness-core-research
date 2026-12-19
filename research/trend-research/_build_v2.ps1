[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$dir = "<REPO_ROOT>\research\trend-research"

function Read-J($n) {
  $bytes = [System.IO.File]::ReadAllBytes($n)
  if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) { $bytes = $bytes[3..($bytes.Length - 1)] }
  $text = [System.Text.Encoding]::UTF8.GetString($bytes) -replace "`r`n", "`n"
  return ($text | ConvertFrom-Json)
}

# Load all 13 _recheck files
$recheckFiles = @('_recheck_02.json','_recheck_03.json','_recheck_04.json','_recheck_05.json','_recheck_06.json','_recheck_07.json','_recheck_08.json','_recheck_09.json','_recheck_10.json','_recheck_11.json','_recheck_13.json','_recheck_15.json','_recheck_16.json')

$catNameLookup = @{}
$catIdxLookup = @{}
foreach ($f in $recheckFiles) {
  $path = Join-Path $dir $f
  if (-not (Test-Path $path)) { continue }
  $obj = Read-J $path
  foreach ($idea in $obj) {
    $entry = @{
      rationale_extended = $idea.rationale_extended
      source_links = $idea.source_links
    }
    $catNameLookup["$($idea.cat)|$($idea.name)"] = $entry
    $catIdxLookup["$($idea.cat)-$([int]$idea.idea_idx)"] = $entry
  }
}

$parsed = Read-J "$dir\_parsed.json"

function Get-SourceLinks($def) {
  $links = @()
  if ($def -match '(?s)\*\*SOURCE_LINKS\*\*:(.*?)(?:\n-|\Z)') {
    $sec = $matches[1]
    $lm1 = [regex]::Matches($sec, '^\s*-\s*(.+?)\s+(https?://\S+)\s*$', 'Multiline')
    foreach ($m in $lm1) {
      $title = $m.Groups[1].Value.Trim() -replace '\s+-\s*$', ''
      $links += @{title = $title; url = $m.Groups[2].Value.Trim()}
    }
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

# Add Cat 01, 11, 12, 14 fallback from _parsed.json SOURCE_LINKS
foreach ($cat in @('01','11','12','14')) {
  $ideas = $parsed.$cat
  for ($i = 0; $i -lt $ideas.Count; $i++) {
    $idea = $ideas[$i]
    $links = Get-SourceLinks $idea.Definition
    if ($links.Count -gt 0) {
      $nameKey = "$cat|$($idea.Name)"
      $idxKey = "$cat-$i"
      $entry = @{
        rationale_extended = $idea.RATIONALE
        source_links = $links
      }
      if (-not $catNameLookup.ContainsKey($nameKey)) {
        $catNameLookup[$nameKey] = $entry
        $catIdxLookup[$idxKey] = $entry
      }
    }
  }
}

# Load aliases (Cat 03 + Cat 14 score-name)
$aliasFiles = @('_extra_aliases.json','_cat14_score_aliases.json')
foreach ($aliasFile in $aliasFiles) {
  $aliasPath = "$dir\$aliasFile"
  if (-not (Test-Path $aliasPath)) { continue }
  $extraAliases = Read-J $aliasPath
  foreach ($a in $extraAliases) {
    $cat = $a.cat
    $scoreName = $a.score_name
    $src = $a.src
    $srcIdx = $a.src_idx
    $parsedIdx = $a.parsed_idx
    $extracted = $null
    if ($src -and ($null -ne $srcIdx)) {
      $srcObj = Read-J "$dir\$src"
      $extracted = $srcObj | Where-Object { $_.idea_idx -eq $srcIdx }
    } elseif ($null -ne $parsedIdx) {
      $idea = $parsed.$cat[$parsedIdx]
      $extLinks = Get-SourceLinks $idea.Definition
      if ($extLinks.Count -gt 0) {
        $extracted = [PSCustomObject]@{
          rationale_extended = $idea.RATIONALE
          source_links = $extLinks
        }
      }
    }
    if ($null -ne $extracted -and $extracted.source_links.Count -gt 0) {
      $key = "$cat|$scoreName"
      $catNameLookup[$key] = @{
        rationale_extended = $extracted.rationale_extended
        source_links = $extracted.source_links
      }
    }
  }
}

# Apply boost files (Cat 12, Cat 14) - OVERWRITE if better data
$boostFiles = @('_boost_cat01.json','_boost_cat12.json','_boost_cat14.json')
foreach ($boostFile in $boostFiles) {
  $boostPath = "$dir\$boostFile"
  if (-not (Test-Path $boostPath)) { continue }
  $boostData = Read-J $boostPath
  foreach ($idea in $boostData) {
    if ($idea.rationale_extended -and $idea.rationale_extended.Length -gt 0 -and $idea.source_links.Count -gt 0) {
      # Match against scores by idea_name
      $key = "$($idea.cat)|$($idea.name)"
      $catNameLookup[$key] = @{
        rationale_extended = $idea.rationale_extended
        source_links = $idea.source_links
      }
    }
  }
}

Write-Host ("catNameLookup total: $($catNameLookup.Count)")

# Build enriched
$scores = Read-J "$dir\_scores_all.json"
$enriched = @()
$matched = 0
$unmatched = 0
$unmatchedNames = @()

foreach ($p in $scores) {
  $nameKey = "$($p.cat)|$($p.idea_name)"
  $idxKey = "$($p.cat)-$([int]$p.idea_idx)"

  $ext = $null
  if ($catNameLookup.ContainsKey($nameKey) -and $catNameLookup[$nameKey].source_links.Count -gt 0) {
    $ext = $catNameLookup[$nameKey]
  } elseif ($catIdxLookup.ContainsKey($idxKey) -and $catIdxLookup[$idxKey].source_links.Count -gt 0) {
    $ext = $catIdxLookup[$idxKey]
  }

  if ($ext) {
    $matched++
    $enriched += [PSCustomObject]@{
      cat = $p.cat
      topic_n = $p.topic_n
      idea_idx = $p.idea_idx
      idea_name = $p.idea_name
      scores = $p.scores
      total = $p.total
      tier = $p.tier
      rationale = $p.rationale
      scenario = $p.scenario
      metric = $p.metric
      difficulty = $p.difficulty
      dependencies = $p.dependencies
      risk = $p.risk
      eval_env = $p.eval_env
      rationale_extended = $ext.rationale_extended
      source_links = $ext.source_links
    }
  } else {
    $unmatched++
    $unmatchedNames += "$($p.cat)|$($p.idea_name)"
    $enriched += [PSCustomObject]@{
      cat = $p.cat
      topic_n = $p.topic_n
      idea_idx = $p.idea_idx
      idea_name = $p.idea_name
      scores = $p.scores
      total = $p.total
      tier = $p.tier
      rationale = $p.rationale
      scenario = $p.scenario
      metric = $p.metric
      difficulty = $p.difficulty
      dependencies = $p.dependencies
      risk = $p.risk
      eval_env = $p.eval_env
      rationale_extended = $null
      source_links = @()
    }
  }
}

Write-Host ("")
Write-Host ("Matched: $matched / $($scores.Count)")
Write-Host ("Unmatched: $unmatched")
foreach ($n in $unmatchedNames) { Write-Host ("  $n") }

# Stats
$withExt = 0
$totalLinks = 0
$minLen = 999999
$maxLen = 0
$totalExt = 0
foreach ($p in $enriched) {
  if ($p.rationale_extended -and $p.rationale_extended.Length -gt 0) {
    $withExt++
    $totalExt += $p.rationale_extended.Length
    if ($p.rationale_extended.Length -lt $minLen) { $minLen = $p.rationale_extended.Length }
    if ($p.rationale_extended.Length -gt $maxLen) { $maxLen = $p.rationale_extended.Length }
  }
  $totalLinks += $p.source_links.Count
}
Write-Host ("")
Write-Host ("With rationale_extended: $withExt / $($enriched.Count)")
Write-Host ("Total URLs: $totalLinks")
Write-Host ("rationale_extended length: min=$minLen max=$maxLen total=$totalExt")

$outPath = "$dir\_parsed_v2.json"
$enriched | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $outPath -Encoding UTF8 -NoNewline
Write-Host ("")
Write-Host ("Saved: $outPath ({0} bytes)" -f (Get-Item $outPath).Length)