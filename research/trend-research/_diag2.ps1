[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$dir = "<REPO_ROOT>\research\trend-research"

function Read-J($n) {
  $bytes = [System.IO.File]::ReadAllBytes($n)
  if ($bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
    $bytes = $bytes[3..($bytes.Length - 1)]
  }
  $text = [System.Text.Encoding]::UTF8.GetString($bytes) -replace "`r`n", "`n"
  return ($text | ConvertFrom-Json)
}

$r03 = Read-J "$dir\_recheck_03.json"
Write-Host "_recheck_03:"
for ($i = 0; $i -lt $r03.Count; $i++) {
  $p = $r03[$i]
  Write-Host ("  $($p.idea_idx) : $($p.name)")
}

Write-Host ""
$parsed = Read-J "$dir\_parsed.json"
$c03 = $parsed.'03'
Write-Host "Cat 03 in _parsed:"
for ($i = 0; $i -lt $c03.Count; $i++) {
  Write-Host ("  $i : $($c03[$i].Name)")
}

Write-Host ""
$scores = Read-J "$dir\_scores_all.json"
$target = "Iteration 구조의 구조·비용 frontier"
$found = $scores | Where-Object { $_.idea_name -eq $target -and $_.cat -eq '03' } | Select-Object -First 1
if ($found) {
  Write-Host "Score match: idx=$($found.idea_idx)"
} else {
  Write-Host "NOT FOUND"
}