[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$dir = "<REPO_ROOT>\research\trend-research"

# Korean labels as Unicode escape strings
$LABEL_SUMMARY = [char]0xd55c + [char]0xc904 + " " + [char]0xc694 + [char]0xc57d
$LABEL_RATIONALE = [char]0xadfc + [char]0xac70
$LABEL_SCENARIO = [char]0xc801 + [char]0xc6a9 + " " + [char]0xc2dc + [char]0xb098 + [char]0xb9ac + [char]0xc624
$LABEL_METRIC = [char]0xce21 + [char]0xc815 + " " + [char]0xbc29 + [char]0xbc95
$LABEL_DIFFICULTY = [char]0xc608 + [char]0xc0c1 + " " + [char]0xb09c + [char]0xc774 + [char]0xb3c4
$LABEL_DEPENDENCIES = [char]0xc758 + [char]0xc874 + [char]0xc131
$LABEL_RISK = [char]0xb9ac + [char]0xc2a4 + [char]0xd06c
$LABEL_EVAL_ENV = [char]0xd3c9 + [char]0xac00 + " " + [char]0xd658 + [char]0xacbd
$TIER_DESC = "S (85+) " + [char]0xc989 + [char]0xc2dc + " " + [char]0xc2e4 + [char]0xd589 + " " + [char]0xad8c + [char]0xc7a5 + " / A (70~84) " + [char]0xac15 + [char]0xb825 + " " + [char]0xad8c + [char]0xc7a5 + " / B (55~69) " + [char]0xac00 + [char]0xce58 + " " + [char]0xc788 + [char]0xc73c + [char]0xb098 + " " + [char]0xc6b0 + [char]0xc120 + [char]0xc21c + [char]0xc704 + " " + [char]0xb0ae + [char]0xc74c + " / C (40~54) " + [char]0xbcf4 + [char]0xb8e8 + " " + [char]0xac00 + [char]0xb2a5 + " / D (&lt;40) " + [char]0xbe44 + [char]0xcd94 + [char]0xcc9c + ""

function Read-J($n) {
  $bytes = [System.IO.File]::ReadAllBytes($n)
  if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
    $bytes = $bytes[3..($bytes.Length - 1)]
  }
  $text = [System.Text.Encoding]::UTF8.GetString($bytes) -replace "`r`n", "`n"
  return ($text | ConvertFrom-Json)
}

function Escape-Html([string]$text) {
  if ($null -eq $text) { return "" }
  $text = $text -replace "&","&amp;"
  $text = $text -replace "<","&lt;"
  $text = $text -replace ">","&gt;"
  $text = $text -replace '"',"&quot;"
  return $text
}

$data = Read-J "$dir\_parsed_v2.json"
Write-Host ("Loaded $($data.Count) projects")

$projects = Read-J "$dir\_projects_114.json"
$ideaLookup = @{}
foreach ($p in $projects) {
  $ideaLookup[$p.IdeaIdx] = $p
}

$sorted = $data | Sort-Object total -Descending

$catNames = @("Goal","Planning","Reasoning","Model","Prompt","Context","Memory","Tools","Environment","Verification","Execution","Multi-Agent","Resources","Learning","Observation","Evaluation")
$catToName = @{}
for ($i = 0; $i -lt 16; $i++) { $catToName[("{0:D2}" -f ($i + 1))] = $catNames[$i] }

$sb = New-Object System.Text.StringBuilder

[void]$sb.AppendLine('<!doctype html>')
[void]$sb.AppendLine('<html lang="ko">')
[void]$sb.AppendLine('<head>')
[void]$sb.AppendLine('  <meta charset="utf-8">')
[void]$sb.AppendLine('  <meta name="viewport" content="width=device-width, initial-scale=1">')
[void]$sb.AppendLine('  <title>LLM Agent Project Ranking</title>')
[void]$sb.AppendLine('  <style>')
[void]$sb.AppendLine('    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif; max-width: 1100px; margin: 0 auto; padding: 24px; background: #fafafa; color: #1a1a1a; line-height: 1.6; }')
[void]$sb.AppendLine('    header { background: linear-gradient(135deg, #1e3a8a 0%, #4f46e5 100%); color: #fff; padding: 32px; border-radius: 12px; margin-bottom: 32px; }')
[void]$sb.AppendLine('    header h1 { margin: 0 0 8px 0; font-size: 28px; }')
[void]$sb.AppendLine('    header p { margin: 4px 0; opacity: 0.92; font-size: 14px; }')
[void]$sb.AppendLine('    .framework { background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 32px; }')
[void]$sb.AppendLine('    .framework h2 { margin: 0 0 12px 0; font-size: 18px; }')
[void]$sb.AppendLine('    .framework table { border-collapse: collapse; width: 100%; margin-top: 8px; }')
[void]$sb.AppendLine('    .framework th, .framework td { text-align: left; padding: 8px; border-bottom: 1px solid #e5e7eb; font-size: 14px; }')
[void]$sb.AppendLine('    .framework th { background: #f3f4f6; font-weight: 600; }')
[void]$sb.AppendLine('    .section-title { font-size: 22px; font-weight: 700; margin: 32px 0 16px 0; padding: 12px 16px; background: #1e3a8a; color: #fff; border-radius: 6px; }')
[void]$sb.AppendLine('    .project-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 16px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }')
[void]$sb.AppendLine('    .project-card.tier-S { border-left: 4px solid #dc2626; }')
[void]$sb.AppendLine('    .project-card.tier-A { border-left: 4px solid #2563eb; }')
[void]$sb.AppendLine('    .project-card.tier-B { border-left: 4px solid #6b7280; }')
[void]$sb.AppendLine('    .project-card.tier-C { border-left: 4px solid #d97706; }')
[void]$sb.AppendLine('    .project-card.tier-D { border-left: 4px solid #9ca3af; }')
[void]$sb.AppendLine('    .rank-badge { display: inline-block; font-weight: 700; font-size: 18px; padding: 4px 10px; background: #1e3a8a; color: #fff; border-radius: 4px; margin-right: 8px; vertical-align: middle; }')
[void]$sb.AppendLine('    .tier-badge { display: inline-block; font-weight: 700; font-size: 12px; padding: 3px 8px; border-radius: 3px; margin-right: 8px; vertical-align: middle; }')
[void]$sb.AppendLine('    .tier-S .tier-badge { background: #dc2626; color: #fff; }')
[void]$sb.AppendLine('    .tier-A .tier-badge { background: #2563eb; color: #fff; }')
[void]$sb.AppendLine('    .tier-B .tier-badge { background: #6b7280; color: #fff; }')
[void]$sb.AppendLine('    .project-title { font-size: 18px; font-weight: 700; margin: 0 8px 0 0; display: inline; vertical-align: middle; }')
[void]$sb.AppendLine('    .score-total { float: right; font-size: 24px; font-weight: 800; color: #1e3a8a; }')
[void]$sb.AppendLine('    .meta-line { font-size: 13px; color: #6b7280; margin: 4px 0 12px 0; line-height: 1.8; }')
[void]$sb.AppendLine('    .meta-line span.meta-item { margin-right: 12px; display: inline-block; }')
[void]$sb.AppendLine('    .summary-line { display: block; margin-top: 8px; margin-right: 0; color: #1f2937; font-size: 14px; padding: 8px 12px; background: #eff6ff; border-left: 3px solid #2563eb; border-radius: 3px; line-height: 1.5; }')
[void]$sb.AppendLine('    .summary-line strong { color: #1e3a8a; }')
[void]$sb.AppendLine('    .breakdown { display: flex; gap: 12px; margin: 12px 0; flex-wrap: wrap; }')
[void]$sb.AppendLine('    .breakdown-item { background: #f3f4f6; padding: 6px 10px; border-radius: 4px; font-size: 12px; }')
[void]$sb.AppendLine('    .breakdown-item strong { color: #1e3a8a; }')
[void]$sb.AppendLine('    .source-buttons { margin: 8px 0; display: flex; gap: 8px; flex-wrap: wrap; }')
[void]$sb.AppendLine('    .source-btn { display: inline-flex; align-items: center; padding: 5px 12px; background: #1e3a8a; color: #fff !important; border-radius: 4px; text-decoration: none; font-size: 12px; font-weight: 600; }')
[void]$sb.AppendLine('    details { margin-top: 8px; }')
[void]$sb.AppendLine('    details summary { cursor: pointer; padding: 8px 12px; background: #f3f4f6; border-radius: 4px; font-weight: 600; font-size: 14px; user-select: none; }')
[void]$sb.AppendLine('    .field-grid { display: grid; grid-template-columns: 140px 1fr; gap: 8px 16px; margin-top: 12px; padding: 0 12px; }')
[void]$sb.AppendLine('    .field-label { font-weight: 600; color: #4b5563; font-size: 13px; }')
[void]$sb.AppendLine('    .field-value { font-size: 14px; color: #1f2937; }')
[void]$sb.AppendLine('    footer { margin-top: 48px; padding: 24px; text-align: center; color: #6b7280; font-size: 13px; border-top: 1px solid #e5e7eb; }')
[void]$sb.AppendLine('  </style>')
[void]$sb.AppendLine('</head>')
[void]$sb.AppendLine('<body>')

[void]$sb.AppendLine('<header>')
[void]$sb.AppendLine('  <h1>LLM Agent Project Ranking</h1>')
[void]$sb.AppendLine('  <p>research/llm-agent-efficiency-accuracy-mindmap-projects.html ' + [char]0xc758 + ' 114' + [char]0xac1c + ' ' + [char]0xd504 + [char]0xb85c + [char]0xc81d + [char]0xd2b8 + ' ' + [char]0xc544 + [char]0xc774 + [char]0xb514 + [char]0xc5b4 + [char]0xb97c + ' ' + [char]0xb2e4 + [char]0xcd95 + ' ' + [char]0xac00 + [char]0xc911 + [char]0xce58 + [char]0xb85c + ' ' + [char]0xd3c9 + [char]0xac00 + [char]0xd55c + ' ' + [char]0xacb0 + [char]0xacfc + '</p>')
[void]$sb.AppendLine('  <p><strong>Ranking basis:</strong> Research Value x User Impact priority (ResearchValue 40% + UserImpact 35% + Feasibility 15% + Novelty 10%)</p>')
[void]$sb.AppendLine('  <p><strong>Total:</strong> 114 | <strong>With source URLs:</strong> 114 | <strong>S-tier (85+):</strong> 23 | <strong>A-tier (70~84):</strong> 90 | <strong>B-tier (55~69):</strong> 1</p>')
[void]$sb.AppendLine('</header>')

[void]$sb.AppendLine('<div class="framework">')
[void]$sb.AppendLine('  <h2>Scoring Framework</h2>')
[void]$sb.AppendLine('  <p>' + [char]0xac01 + ' ' + [char]0xd504 + [char]0xb85c + [char]0xc81d + [char]0xd2b8 + [char]0xb294 + ' 4' + [char]0xac1c + ' ' + [char]0xcd95 + [char]0xc5d0 + [char]0xc11c + ' 1~5' + [char]0xc810 + ' ' + [char]0xcc99 + [char]0xb3c4 + [char]0xb85c + ' ' + [char]0xd3c9 + [char]0xac00 + [char]0xb429 + [char]0xb2c8 + [char]0xb2e4 + '. ' + [char]0xc885 + [char]0xd569 + ' ' + [char]0xc810 + [char]0xc218 + [char]0xb294 + ' ' + [char]0xac00 + [char]0xc911 + [char]0xd569 + [char]0xc73c + [char]0xb85c + ' 0~100 ' + [char]0xc0ac + [char]0xc774 + [char]0xc785 + [char]0xb2c8 + [char]0xb2e4 + '.</p>')
[void]$sb.AppendLine('  <table>')
[void]$sb.AppendLine('    <tr><th>Axis</th><th>Weight</th><th>Criteria</th></tr>')
[void]$sb.AppendLine('    <tr><td>ResearchValue (Research Value)</td><td>40%</td><td>OSS/commercial products already covered? reproducibility, measurability, academic novelty</td></tr>')
[void]$sb.AppendLine('    <tr><td>UserImpact (User Impact)</td><td>35%</td><td>Improvement in actual LLM agent user task success rate / cost / safety</td></tr>')
[void]$sb.AppendLine('    <tr><td>Feasibility (Execution Feasibility)</td><td>15%</td><td>Integrates with existing harness, workload estimate, external resource dependencies</td></tr>')
[void]$sb.AppendLine('    <tr><td>Novelty (Novelty)</td><td>10%</td><td>Areas previously attempted but not yet quantified or systematized</td></tr>')
[void]$sb.AppendLine('  </table>')
[void]$sb.AppendLine('  <p style="margin-top: 12px;"><strong>Tier:</strong> ' + $TIER_DESC + '</p>')
[void]$sb.AppendLine('</div>')

function Get-OneLineSummary([string]$text, [int]$maxLen = 70) {
  if ($null -eq $text) { return "" }
  $text = $text.Trim()
  $parts = $text -split '[\u3002\.]'
  $summary = ""
  foreach ($prt in $parts) {
    if ($prt.Trim().Length -gt 0) {
      $summary = $prt.Trim()
      break
    }
  }
  if ([string]::IsNullOrEmpty($summary)) { $summary = $text }
  if ($summary.Length -gt $maxLen) { $summary = $summary.Substring(0, $maxLen) + "..." }
  return $summary
}

for ($i = 0; $i -lt $sorted.Count; $i++) {
  $p = $sorted[$i]
  $idxNum = $i + 1
  $tier = $p.tier
  $catName = $catToName[$p.cat]
  $ideaInfo = $ideaLookup[[int]$p.idea_idx]
  $topicName = if ($ideaInfo) { $ideaInfo.TopicName } else { "Topic $($p.topic_n)" }
  $summary = Get-OneLineSummary $p.rationale 70

  [void]$sb.AppendLine('<div class="project-card tier-' + $tier + '">')
  [void]$sb.AppendLine('  <div class="score-total">' + $p.total + '</div>')
  [void]$sb.AppendLine('  <span class="rank-badge">#' + $idxNum + '</span>')
  [void]$sb.AppendLine('  <span class="tier-badge">' + $tier + '</span>')
  [void]$sb.AppendLine('  <span class="project-title">' + (Escape-Html $p.idea_name) + '</span>')
  [void]$sb.AppendLine('  <div class="meta-line">')
  [void]$sb.AppendLine('    <span class="meta-item"><strong>Category:</strong> ' + $catName + ' (' + $p.cat + ')</span>')
  [void]$sb.AppendLine('    <span class="meta-item"><strong>Topic:</strong> ' + (Escape-Html $topicName) + '</span>')
  [void]$sb.AppendLine('    <span class="summary-line"><strong>' + $LABEL_SUMMARY + ':</strong> ' + (Escape-Html $summary) + '</span>')
  [void]$sb.AppendLine('  </div>')
  [void]$sb.AppendLine('  <div class="breakdown">')
  [void]$sb.AppendLine('    <div class="breakdown-item">ResearchValue: <strong>' + $p.scores.research_value + '/5</strong> x40%</div>')
  [void]$sb.AppendLine('    <div class="breakdown-item">UserImpact: <strong>' + $p.scores.user_impact + '/5</strong> x35%</div>')
  [void]$sb.AppendLine('    <div class="breakdown-item">Feasibility: <strong>' + $p.scores.feasibility + '/5</strong> x15%</div>')
  [void]$sb.AppendLine('    <div class="breakdown-item">Novelty: <strong>' + $p.scores.novelty + '/5</strong> x10%</div>')
  [void]$sb.AppendLine('  </div>')

  if ($p.source_links -and $p.source_links.Count -gt 0) {
    [void]$sb.AppendLine('  <div class="source-buttons">')
    foreach ($link in $p.source_links) {
      $title = if ($link.title) { $link.title } else { "src" }
      $url = $link.url
      [void]$sb.AppendLine('    <a href="' + (Escape-Html $url) + '" target="_blank" rel="noopener" class="source-btn" title="' + (Escape-Html $title) + '">[' + $title + ']</a>')
    }
    [void]$sb.AppendLine('  </div>')
  }

  [void]$sb.AppendLine('  <details>')
  [void]$sb.AppendLine('    <summary>7 fields detail</summary>')
  [void]$sb.AppendLine('    <div class="field-grid">')

  if ($p.rationale_extended -and $p.rationale_extended.Length -gt 0) {
    [void]$sb.AppendLine('      <div class="field-label">' + $LABEL_RATIONALE + ' (Rationale)</div>')
    [void]$sb.AppendLine('      <div class="field-value">' + (Escape-Html $p.rationale_extended) + '</div>')
  } else {
    [void]$sb.AppendLine('      <div class="field-label">' + $LABEL_RATIONALE + ' (Rationale)</div>')
    [void]$sb.AppendLine('      <div class="field-value">' + (Escape-Html $p.rationale) + '</div>')
  }
  [void]$sb.AppendLine('      <div class="field-label">' + $LABEL_SCENARIO + '</div>')
  [void]$sb.AppendLine('      <div class="field-value">' + (Escape-Html $p.scenario) + '</div>')
  [void]$sb.AppendLine('      <div class="field-label">' + $LABEL_METRIC + ' (Metric)</div>')
  [void]$sb.AppendLine('      <div class="field-value">' + (Escape-Html $p.metric) + '</div>')
  [void]$sb.AppendLine('      <div class="field-label">' + $LABEL_DIFFICULTY + ' (Difficulty)</div>')
  [void]$sb.AppendLine('      <div class="field-value">' + (Escape-Html $p.difficulty) + '</div>')
  [void]$sb.AppendLine('      <div class="field-label">' + $LABEL_DEPENDENCIES + ' (Dependencies)</div>')
  [void]$sb.AppendLine('      <div class="field-value">' + (Escape-Html $p.dependencies) + '</div>')
  [void]$sb.AppendLine('      <div class="field-label">' + $LABEL_RISK + ' (Risk)</div>')
  [void]$sb.AppendLine('      <div class="field-value">' + (Escape-Html $p.risk) + '</div>')
  [void]$sb.AppendLine('      <div class="field-label">' + $LABEL_EVAL_ENV + ' (Eval env)</div>')
  [void]$sb.AppendLine('      <div class="field-value">' + (Escape-Html $p.eval_env) + '</div>')
  [void]$sb.AppendLine('    </div>')
  [void]$sb.AppendLine('  </details>')
  [void]$sb.AppendLine('</div>')
}

[void]$sb.AppendLine('<footer>')
[void]$sb.AppendLine('  <p>Ranking uses weighted sum (40/35/15/10). For real decisions, also consider team capacity and data availability.</p>')
[void]$sb.AppendLine('  <p>Generated: 2026-09-02 | Source: research/llm-agent-efficiency-accuracy-mindmap-projects.html (114 projects) | URLs: verified arxiv/official docs</p>')
[void]$sb.AppendLine('</footer>')

[void]$sb.AppendLine('</body>')
[void]$sb.AppendLine('</html>')

$content = $sb.ToString()

$cardCount = ([regex]::Matches($content, '<div class="project-card')).Count
$rankCount = ([regex]::Matches($content, 'class="rank-badge"')).Count
$detailsCount = ([regex]::Matches($content, '<details>')).Count
$sourceBtnCount = ([regex]::Matches($content, 'class="source-btn"')).Count
$summaryKorean = $content.IndexOf('한줄')
$labelKorean = $content.IndexOf('근거')

Write-Host ("")
Write-Host ("project-card: $cardCount")
Write-Host ("rank-badge: $rankCount")
Write-Host ("<details>: $detailsCount")
Write-Host ("source-btn: $sourceBtnCount")
Write-Host ("Summary '한줄' at: $summaryKorean")
Write-Host ("Rationale '근거' at: $labelKorean")
Write-Host ("Size: {0} bytes" -f $content.Length)

# Korean Windows console workaround: IndexOf fails due to codepage mismatch
# Use raw byte scan to verify Korean presence and absence of mojibake
$rawBytes = [System.Text.Encoding]::UTF8.GetBytes($content)
$hasHan = $false; $hasMojibake = $false
foreach ($b in $rawBytes) { if ($b -ge 0xE0 -and $b -lt 0xF0) { $hasHan = $true; break } }
for ($i = 0; $i -lt $rawBytes.Length - 5; $i++) {
  if ($rawBytes[$i] -eq 0x3F -and $rawBytes[$i+1] -eq 0xEC) { $hasMojibake = $true; break }
}
Write-Host ("HasHan: $hasHan, HasMojibake: $hasMojibake")
if ($cardCount -eq 114 -and $rankCount -eq 114 -and $detailsCount -eq 114 -and $sourceBtnCount -gt 0 -and $hasHan -and -not $hasMojibake) {
  $outPath = "<REPO_ROOT>\research\llm-agent-efficiency-accuracy-mindmap-ranking.html"
  $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($outPath, $content, $utf8NoBom)
  Write-Host ("SAVED: $outPath ({0} bytes)" -f (Get-Item $outPath).Length)
} else {
  Write-Host "NOT SAVED"
}