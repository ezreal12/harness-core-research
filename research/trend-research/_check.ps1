[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$ranking = "<REPO_ROOT>\research\llm-agent-efficiency-accuracy-mindmap-ranking.html"
$bytes = [System.IO.File]::ReadAllBytes($ranking)
$text = [System.Text.Encoding]::UTF8.GetString($bytes)

$idx = $text.IndexOf("summary-line")
Write-Host ("First 'summary-line' occurrence: $idx")
if ($idx -gt 0) {
  Write-Host $text.Substring([Math]::Max(0, $idx - 50), 200)
}

$cnt = ([regex]::Matches($text, "summary-line")).Count
Write-Host ("'summary-line': $cnt")

$cards = ([regex]::Matches($text, 'class="project-card')).Count
Write-Host ("project-card: $cards")

$mlIdx = $text.IndexOf('class="meta-line"')
$mlEnd = $text.IndexOf('</div>', $mlIdx + 50)
Write-Host ""
Write-Host ("meta-line first 800 chars:")
Write-Host $text.Substring($mlIdx, 800)
