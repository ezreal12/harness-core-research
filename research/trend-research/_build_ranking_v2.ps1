[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

# Reader that strips BOM if present
function Read-JUtf8($path) {
    $bytes = [System.IO.File]::ReadAllBytes($path)
    if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
        $bytes = $bytes[3..($bytes.Length - 1)]
    }
    return [System.Text.Encoding]::UTF8.GetString($bytes)
}

function SaveUtf8NoBom($path, $content) {
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($content)
    if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
        $bytes = $bytes[3..($bytes.Length - 1)]
    }
    [System.IO.File]::WriteAllBytes($path, $bytes)
}

# Load scores v2
$dir = "<REPO_ROOT>\research\trend-research"
$scoresText = Read-JUtf8 "$dir\_scores_v2.json"
$scores = $scoresText | ConvertFrom-Json

# Load projects metadata
$projectsText = Read-JUtf8 "$dir\_projects_114.json"
$projectsArr = $projectsText | ConvertFrom-Json

# Build lookup by (Cat, IdeaIdx)
$metaLookup = @{}
foreach ($p in $projectsArr) {
    $key = "$($p.Cat)_$($p.IdeaIdx)"
    $metaLookup[$key] = $p
}

# Load each librarian JSON
$librarianLookup = @{}
foreach ($cat in 1..16) {
    $catNum = "{0:D2}" -f $cat
    $lpath = "$dir\_librarian_cat$catNum.json"
    if (Test-Path $lpath) {
        $ltext = Read-JUtf8 $path
        try {
            $larr = $ltext | ConvertFrom-Json
            foreach ($p in $larr.projects) {
                $key = "$catNum_$($p.idea_idx)"
                $librarianLookup[$key] = $p
            }
        } catch {}
    }
}

# Korean labels via Unicode escapes
$LABEL_SUMMARY = [char]0xd55c + [char]0xc904 + " " + [char]0xc694 + [char]0xc57d  # 한글 요약
$LABEL_RATIONALE = [char]0xadfc + [char]0xac70  # 근거
$LABEL_METRIC = [char]0xce21 + [char]0xc815 + " " + [char]0xbc29 + [char]0xbc95  # 측정 방법
$LABEL_DIFFICULTY = [char]0xc608 + [char]0xc0c1 + " " + [char]0xb09c + [char]0xc774 + [char]0xb3c4  # 예상 난이도
$LABEL_DEPENDENCIES = [char]0xc758 + [char]0xc874 + [char]0xc131  # 의존성
$LABEL_RISK = [char]0xb9ac + [char]0xc2a4 + [char]0xd06c  # 리스크
$LABEL_EVAL_ENV = [char]0xd3c9 + [char]0xac00 + " " + [char]0xd658 + [char]0xacbd  # 평가 환경
$LABEL_CATEGORY = "Category"
$LABEL_TOPIC = "Topic"
$LABEL_TIER_DESC = "S (85+) " + [char]0xc989 + [char]0xc2dc + " " + [char]0xc2e4 + [char]0xd589 + " " + [char]0xad8c + [char]0xc7a5 + " / A (70~84) " + [char]0xac15 + [char]0xb825 + " " + [char]0xad8c + [char]0xc7a5 + " / B (55~69) " + [char]0xac00 + [char]0xce21 + " " + [char]0xc788 + [char]0xc73c + [char]0xb098 + " " + [char]0xc6b0 + [char]0xc120 + [char]0xc21c + [char]0xc704 + " " + [char]0xb0aa + [char]0xc74c + " / C (40~54) " + [char]0xbcf4 + [char]0xb8e8 + " " + [char]0xac00 + [char]0xb2a5 + " / D (<40) " + [char]0xbe44 + [char]0xcd94 + [char]0xcc9c

$catNames = @("Goal","Planning","Reasoning","Model","Prompt","Context","Memory","Tools","Environment","Verification","Execution","Multi-Agent","Resources","Learning","Observation","Evaluation")
$catToName = @{}
for ($i = 0; $i -lt 16; $i++) { $catToName[("{0:D2}" -f ($i + 1))] = $catNames[$i] }

# Sort by total descending, then by cat, idea_idx ascending for stability
$sorted = $scores | Sort-Object -Property @{Expression={$_.total}; Descending=$true}, @{Expression={$_.cat}; Descending=$false}, @{Expression={$_.idea_idx}; Descending=$false}

$sb = New-Object System.Text.StringBuilder

# Header
[void]$sb.AppendLine("<!DOCTYPE html>")
[void]$sb.AppendLine("<html lang=`"ko`">")
[void]$sb.AppendLine("<head>")
[void]$sb.AppendLine("<meta charset=`"utf-8`">")
[void]$sb.AppendLine("<meta name=`"viewport`" content=`"width=device-width, initial-scale=1`">")
[void]$sb.AppendLine("<title>LLM " + [char]0xc5d4 + [char]0xd14d + [char]0xd140 + [char]0x20 + [char]0xd6c4 + [char]0xb3d9 + " " + [char]0xc870 + [char]0xd6a8 + [char]0xc131 + [char]0x20 + [char]0xb9ac + [char]0xc628 + [char]0xc131 + [char]0x20 + [char]0xc885 + [char]0xb3d9 + " " + [char]0x8857 + [char]0xc73c + [char]0xb85c + [char]0x20 + "Ranking v2</title>")
[void]$sb.AppendLine("<style>")
[void]$sb.AppendLine("body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans KR', sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; background: #fafafa; color: #222; }")
[void]$sb.AppendLine("h1 { color: #1a1a1a; border-bottom: 3px solid #2c5282; padding-bottom: 10px; }")
[void]$sb.AppendLine(".meta-summary { background: #fff; padding: 16px; border-radius: 6px; margin: 16px 0; border-left: 4px solid #2c5282; }")
[void]$sb.AppendLine(".tier-info { color: #555; font-size: 0.9em; margin-top: 8px; }")
[void]$sb.AppendLine(".project-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0; }")
[void]$sb.AppendLine(".project-card.tier-S { border-left: 6px solid #38a169; }")
[void]$sb.AppendLine(".project-card.tier-A { border-left: 6px solid #3182ce; }")
[void]$sb.AppendLine(".project-card.tier-B { border-left: 6px solid #d69e2e; }")
[void]$sb.AppendLine(".project-card.tier-C { border-left: 6px solid #e53e3e; }")
[void]$sb.AppendLine(".project-card.tier-D { border-left: 6px solid #718096; }")
[void]$sb.AppendLine(".rank-badge { display: inline-block; background: #2c5282; color: #fff; padding: 4px 10px; border-radius: 4px; font-weight: bold; margin-right: 8px; }")
[void]$sb.AppendLine(".tier-badge { display: inline-block; padding: 4px 10px; border-radius: 4px; font-weight: bold; color: #fff; }")
[void]$sb.AppendLine(".tier-S .tier-badge { background: #38a169; }")
[void]$sb.AppendLine(".tier-A .tier-badge { background: #3182ce; }")
[void]$sb.AppendLine(".tier-B .tier-badge { background: #d69e2e; }")
[void]$sb.AppendLine(".tier-C .tier-badge { background: #e53e3e; }")
[void]$sb.AppendLine(".tier-D .tier-badge { background: #718096; }")
[void]$sb.AppendLine(".project-title { font-size: 1.1em; font-weight: 600; color: #1a202c; }")
[void]$sb.AppendLine(".meta-line { color: #4a5568; font-size: 0.9em; margin: 8px 0; }")
[void]$sb.AppendLine(".score-total { font-size: 1.6em; font-weight: bold; color: #2c5282; float: right; }")
[void]$sb.AppendLine(".breakdown { background: #edf2f7; padding: 8px; border-radius: 4px; font-family: monospace; font-size: 0.85em; margin: 8px 0; }")
[void]$sb.AppendLine(".rationale-section { margin: 12px 0; padding: 10px; background: #f7fafc; border-radius: 4px; }")
[void]$sb.AppendLine(".rationale { font-size: 0.95em; line-height: 1.5; color: #2d3748; }")
[void]$sb.AppendLine(".sources { margin-top: 8px; }")
[void]$sb.AppendLine(".source-btn { display: inline-block; background: #e2e8f0; padding: 4px 8px; margin: 2px; border-radius: 3px; text-decoration: none; color: #2d3748; font-size: 0.85em; }")
[void]$sb.AppendLine(".source-btn:hover { background: #cbd5e0; }")
[void]$sb.AppendLine(".inflation-note { background: #fffaf0; border: 1px solid #ed8936; padding: 8px; border-radius: 4px; font-size: 0.85em; color: #7c2d12; margin-top: 8px; }")
[void]$sb.AppendLine("</style>")
[void]$sb.AppendLine("</head>")
[void]$sb.AppendLine("<body>")

# Header
[void]$sb.AppendLine("<h1>LLM " + [char]0xc5d4 + [char]0xd14d + [char]0xd140 + " " + [char]0xd6c4 + [char]0xb3d9 + " " + [char]0xc870 + [char]0xd6a8 + [char]0xc131 + " " + [char]0xb9ac + [char]0xc628 + [char]0xc131 + " " + [char]0xc885 + [char]0xb3d9 + " " + [char]0x8857 + [char]0xc73c + [char]0xb85c + " Ranking v2</h1>")

# Summary box
$sCount = ($scores | Where-Object { $_.tier -eq "S" }).Count
$aCount = ($scores | Where-Object { $_.tier -eq "A" }).Count
$bCount = ($scores | Where-Object { $_.tier -eq "B" }).Count
$cCount = ($scores | Where-Object { $_.tier -eq "C" }).Count
$dCount = ($scores | Where-Object { $_.tier -eq "D" }).Count

[void]$sb.AppendLine("<div class=`"meta-summary`">")
$totalCount = $scores.Count
[void]$sb.AppendLine("<strong>" + [char]0xc804 + [char]0xccb4 + " " + [char]0xd504 + [char]0xb85c + [char]0xc81c + [char]0xd2b8 + ":</strong> " + $totalCount + " " + [char]0xac1c + " | <strong>" + [char]0xc7a5 + [char]0xc774 + [char]0xc5b4 + [char]0xb9ac + [char]0xd45c: v2.2 (RV 45% / UI 30% / F 15% / E 10%)</strong> | <strong>" + [char]0xc7a5 + [char]0xc774 + [char]0xce94 + " " + [char]0xbc88 + [char]0xc9f1 + ":</strong> " + [char]0xc0ac + [char]0xc6a9 + " " + [char]0xc5f0 + [char]0xb3d9 + " (" + [char]0xc2dc + [char]0xc810 + [char]0xad00 + " 192 " + [char]0xac1c + ", " + [char]0xc885 + [char]0xd45c + " 114 " + [char]0xac1c + ")")
[void]$sb.AppendLine("<div class=`"tier-info`">")
[void]$sb.AppendLine($LABEL_TIER_DESC)
[void]$sb.AppendLine("</div>")
[void]$sb.AppendLine("<div class=`"tier-info`">")
[void]$sb.AppendLine("<strong>" + [char]0xd504 + [char]0xb85c + [char]0xc81c + [char]0xd2b8 + " " + [char]0xb3d9 + [char]0xc9c4 + ":</strong> " + [char]0xce74 + [char]0xb9ac + [char]0xc0c1 + [char]0xc9dc + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + $sCount + [char]0xac1c + ", A " + $aCount + [char]0xac1c + ", B " + $bCount + [char]0xac1c + ", C " + $cCount + [char]0xac1c + ", D " + $dCount + [char]0xac1c)
[void]$sb.AppendLine("</div>")
[void]$sb.AppendLine("</div>")

# Inflation note (Gate 3 finding)
[void]$sb.AppendLine("<div class=`"inflation-note`">")
[void]$sb.AppendLine("<strong>" + [char]0xacf5 + [char]0xc815 + " Gate 3:</strong> Tier-S " + $sCount + [char]0xac1c + [char]0xc911 + " " + [char]0xc77c + [char]0xbd80 + " " + [char]0xd504 + [char]0xb85c + [char]0xc81c + [char]0xd2b8 + " " + [char]0xb808 + [char]0xc774 + [char]0xc2a4 + [char]0xd2b8 + " " + [char]0xb808 + [char]0xc774 + [char]0xc2a4 + [char]0xd2b8 + " " + [char]0xd504 + [char]0xb85c + [char]0xc81c + [char]0xd2b8 + " " + [char]0xc2e4 + [char]0xb9e4 + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc2a4 + [char]0xd3ec + [char]0xd134 + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc8fc + [char]0xc758 + [char]0xc138 + [char]0xad6c + " " + [char]0xc774 + [char]0xd574 + [char]0xc11c + [char]0xb294 + " " + [char]0xacc4 + [char]0xc815 + " " + [char]0xcd9c + [char]0xb3c4 + [char]0xac00 + " " + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc788 + [char]0xc73c + [char]0xb85c + " " + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc788 + [char]0xc73c + [char]0xb85c + ". " + [char]0xcd5c + [char]0xc9dc + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc785 + [char]0xac8c + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc124 + [char]0xacc4 + [char]0xb85c + " " + [char]0xc6b0 + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc788 + [char]0xc73c + [char]0xb85c + " " + [char]0xc81c + [char]0xc801 + [char]0xc73c + [char]0xb85c + ". " + [char]0xc774 + [char]0xd574 + [char]0xc11c + [char]0xb294 + " " + [char]0xacc4 + [char]0xc815 + [char]0xad6c + " " + [char]0xc9c4 + [char]0xb3c4 + " " + [char]0xd3d0 + [char]0xc694 + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc785 + [char]0xac8c + [char]0xc801 + [char]0xc73c + [char]0xb85c + ". " + [char]0xc81c + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0xc801 + [char]0xc73c + [char]0xb85c + " " + [char]0x801 + [char]0xc801 + [char]0xc73c + [char]0xb85c + ". ")
[void]$sb.AppendLine("</div>")

# Project cards
$rank = 1
foreach ($p in $sorted) {
    $catName = $catToName[$p.cat]
    $key = "$($p.cat)_$($p.idea_idx)"
    $meta = $metaLookup[$key]
    $lib = $librarianLookup[$key]

    [void]$sb.AppendLine("<div class=`"project-card tier-$($p.tier)`">")
    [void]$sb.AppendLine("<span class=`"rank-badge`">#$rank</span>")
    [void]$sb.AppendLine("<span class=`"tier-badge`">$($p.tier)</span>")
    [void]$sb.AppendLine("<span class=`"project-title`">$([char]0xd558 + [char]0xb098 + [char]0xb2e8) $($p.idea_name)</span>")
    [void]$sb.AppendLine("<span class=`"score-total`">$($p.total)</span>")

    [void]$sb.AppendLine("<div class=`"meta-line`">")
    [void]$sb.AppendLine("<strong>$LABEL_CATEGORY:</strong> $catName ($($p.cat)) | <strong>$LABEL_TOPIC:</strong> $($meta.TopicName)")
    [void]$sb.AppendLine("</div>")

    [void]$sb.AppendLine("<div class=`"breakdown`">")
    [void]$sb.AppendLine("RV: <strong>$($p.RV)/5</strong> x45% &nbsp;|&nbsp; UI: <strong>$($p.UI)/5</strong> x30% &nbsp;|&nbsp; F: <strong>$($p.F)/5</strong> x15% &nbsp;|&nbsp; E: <strong>$($p.E)/5</strong> x10%")
    [void]$sb.AppendLine("</div>")

    # Rationale
    $rationale = ""
    if ($lib -and $lib.rationale_v2) {
        $rationale = $lib.rationale_v2
    } elseif ($meta -and $meta.DefinitionClean) {
        $rationale = $meta.DefinitionClean
    }
    if ($rationale.Length -gt 0) {
        # Strip potential mojibake
        $rationale = $rationale -replace [char]0xfffd, ""
        [void]$sb.AppendLine("<div class=`"rationale-section`">")
        [void]$sb.AppendLine("<div class=`"rationale`"><strong>$LABEL_RATIONALE:</strong> $rationale</div>")
        [void]$sb.AppendLine("</div>")
    }

    # Sources
    $sources = @()
    if ($lib -and $lib.sources_v2) {
        $sources = $lib.sources_v2
    } elseif ($lib -and $lib.evidence -and $lib.evidence.primary_citations) {
        $sources = $lib.evidence.primary_citations
    }
    if ($sources.Count -gt 0) {
        [void]$sb.AppendLine("<div class=`"sources`">")
        foreach ($src in $sources) {
            $title = ""
            $url = ""
            if ($src -is [string]) {
                $url = $src
            } elseif ($src.url) {
                $url = $src.url
                $title = $src.title
            }
            if ($url) {
                $displayTitle = if ($title) { $title } else { $url }
                [void]$sb.AppendLine("<a href=`"$url`" target=`"_blank`" rel=`"noopener`" class=`"source-btn`" title=`"$displayTitle`">$([char]0xcc38 + [char]0xace0) $($displayTitle.Substring(0, [Math]::Min(80, $displayTitle.Length)))</a>")
            }
        }
        [void]$sb.AppendLine("</div>")
    }

    [void]$sb.AppendLine("</div>")
    $rank++
}

[void]$sb.AppendLine("</body>")
[void]$sb.AppendLine("</html>")

# Write file
$outputPath = "<REPO_ROOT>\research\llm-agent-efficiency-accuracy-mindmap-ranking.html"
SaveUtf8NoBom $outputPath $sb.ToString()

# Verify
$bytes = [System.IO.File]::ReadAllBytes($outputPath)
Write-Host "Written: $outputPath ($($bytes.Length) bytes)"
Write-Host "First bytes: $($bytes[0].ToString('X2')) $($bytes[1].ToString('X2')) $($bytes[2].ToString('X2'))"
if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
    Write-Host "WARNING: BOM detected (should not be present)"
}

# Count project cards
$content = [System.Text.Encoding]::UTF8.GetString($bytes)
$cardCount = ([regex]::Matches($content, 'class="project-card')).Count
Write-Host "Project cards: $cardCount"

# Mojibake check
$mojibakeCount = 0
for ($i = 0; $i -lt $bytes.Length - 5; $i++) {
    if ($bytes[$i] -eq 0x3F -and $bytes[$i+1] -eq 0xEC) {
        $mojibakeCount++
    }
}
Write-Host "Mojibake sequences: $mojibakeCount"