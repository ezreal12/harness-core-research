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

# Build category offset map (idea count per cat)
$parsedObj = Read-JsonNoBom "$dir\_parsed.json"
$catOrder = @("01","02","03","04","05","06","07","08","09","10","11","12","13","14","15","16")
$offsets = @{}
$cumOffset = 0
foreach ($cat in $catOrder) {
  $count = $parsedObj.$cat.Count
  $offsets[$cat] = $cumOffset
  $cumOffset += $count
}

Write-Host "Category offsets:"
foreach ($cat in $catOrder) {
  Write-Host ("  $cat : offset={0} count={1}" -f $offsets[$cat], $parsedObj.$cat.Count)
}
Write-Host ("Total: $cumOffset")

# Verify scores
$scores = Read-JsonNoBom "$dir\_scores_all.json"
Write-Host ""
Write-Host "First 5 scores:"
for ($i = 0; $i -lt 5; $i++) {
  $p = $scores[$i]
  Write-Host ("  cat={0} idea_idx={1} name={2}" -f $p.cat, $p.idea_idx, $p.idea_name)
}