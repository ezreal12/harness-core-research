[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$ranking = "<REPO_ROOT>\research\llm-agent-efficiency-accuracy-mindmap-ranking.html"
$bytes = [System.IO.File]::ReadAllBytes($ranking)
$text = [System.Text.Encoding]::UTF8.GetString($bytes)

# Find ?? corrupted patterns (Korean text is being lost)
$matches = [regex]::Matches($text, '\?\?')
Write-Host ("Total '??' patterns: $($matches.Count)")

# Show first 5 contexts
$count = 0
foreach ($m in $matches) {
  if ($count -ge 5) { break }
  $start = [Math]::Max(0, $m.Index - 20)
  $len = [Math]::Min(80, $text.Length - $start)
  $ctx = $text.Substring($start, $len)
  Write-Host ("At $($m.Index): ...$ctx...")
  $count++
}

# Source JSON size comparison
$srcJson = "<REPO_ROOT>\research\trend-research\_scores_all.json"
$srcBytes = [System.IO.File]::ReadAllBytes($srcJson)
$srcSize = $srcBytes.Length
Write-Host ""
Write-Host ("Source JSON: $srcSize bytes")
Write-Host ("HTML output: $($text.Length) bytes")
Write-Host ("Ratio: $([Math]::Round($text.Length / $srcSize, 2))x")
