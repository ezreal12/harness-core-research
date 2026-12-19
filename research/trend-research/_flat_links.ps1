[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$outFile = "<REPO_ROOT>\research\trend-research\_idea_links.json"
$obj = Get-Content $outFile -Raw | ConvertFrom-Json

# Distribution by cat
foreach ($prop in $obj.PSObject.Properties) {
  $cat = $prop.Name
  $ideas = $prop.Value
  $withLinks = ($ideas | Where-Object { $_.Links.Count -gt 0 }).Count
  Write-Host ("Cat $cat : $withLinks / $($ideas.Count)")
}

# Save as flat list keyed by "cat-idea_idx"
$flat = @{}
foreach ($prop in $obj.PSObject.Properties) {
  $cat = $prop.Name
  foreach ($idea in $prop.Value) {
    $key = "$cat-$($idea.IdeaIdx)"
    $flat[$key] = $idea.Links
  }
}
$flatFile = "<REPO_ROOT>\research\trend-research\_flat_links.json"
$flat | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $flatFile -Encoding UTF8 -NoNewline
Write-Host ""
Write-Host ("Flat: $flatFile")
Write-Host ("Total keys: $($flat.Count)")