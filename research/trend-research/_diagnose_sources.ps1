[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$parsedFile = "<REPO_ROOT>\research\trend-research\_parsed.json"
$bytes = [System.IO.File]::ReadAllBytes($parsedFile)
if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
  $bytes = $bytes[3..($bytes.Length - 1)]
}
$text = [System.Text.Encoding]::UTF8.GetString($bytes) -replace "`r`n", "`n"
$obj = $text | ConvertFrom-Json

$totalIdeas = 0
$hasSourceLinksHeader = 0
$hasCitationMarkers = 0
$hasInlineURLs = 0
$noSourceAtAll = 0

$perCat = @{}

foreach ($prop in $obj.PSObject.Properties) {
  $cat = $prop.Name
  $catTotal = 0
  $catSL = 0
  $catCM = 0
  $catIU = 0
  $catNone = 0

  foreach ($idea in $prop.Value) {
    $totalIdeas++
    $catTotal++
    $def = $idea.Definition

    $hasSL = $false
    $hasCM = $false
    $hasIU = $false

    if ($def -match '\*\*SOURCE_LINKS\*\*') { $hasSL = $true; $hasSourceLinksHeader++ }
    if ($def -match '\[s\d+\][^\n]*?https?://') { $hasCM = $true; $hasCitationMarkers++ }
    if ($def -match 'https?://\S+') { $hasIU = $true; $hasInlineURLs++ }

    if ($hasSL) { $catSL++ }
    elseif ($hasCM) { $catCM++ }
    elseif ($hasIU) { $catIU++ }
    else { $catNone++; $noSourceAtAll++ }
  }

  $perCat[$cat] = @{
    total = $catTotal
    SOURCE_LINKS = $catSL
    CitationMarkers = $catCM
    InlineURLs = $catIU
    NoSource = $catNone
  }
}

Write-Host "=== TOTAL ==="
Write-Host ("Total ideas: $totalIdeas")
Write-Host ("SOURCE_LINKS header: $hasSourceLinksHeader")
Write-Host ("Citation markers [sN]: $hasCitationMarkers")
Write-Host ("Inline URLs only: $hasInlineURLs")
Write-Host ("NO SOURCE AT ALL: $noSourceAtAll")
Write-Host ("")
Write-Host "=== Per category ==="
Write-Host "Cat | Total | SL | CM | IU | None"
foreach ($cat in ($perCat.Keys | Sort-Object)) {
  $s = $perCat[$cat]
  Write-Host ("$cat | $($s.total) | $($s.SOURCE_LINKS) | $($s.CitationMarkers) | $($s.InlineURLs) | $($s.NoSource)")
}