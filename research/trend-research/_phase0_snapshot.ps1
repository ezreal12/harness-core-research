$src = "<REPO_ROOT>"
$snapDir = "$src\research\trend-research\_baseline_snapshot_2026-09-03"

if (-not (Test-Path $snapDir)) {
    New-Item -ItemType Directory -Path $snapDir | Out-Null
    Write-Host "Created $snapDir"
}

# Copy all 32 JSON files
$jsonFiles = Get-ChildItem -Path "$src\research\trend-research" -Filter "*.json" | Where-Object { -not $_.PSIsContainer }
$count = 0
foreach ($f in $jsonFiles) {
    $dest = "$snapDir\$($f.Name)"
    Copy-Item -LiteralPath $f.FullName -Destination $dest -Force
    $count++
}
Write-Host "Copied $count JSON files to baseline snapshot"

# Backup build scripts
$ps1Files = Get-ChildItem -Path "$src\research\trend-research" -Filter "_build*.ps1" | Where-Object { -not $_.PSIsContainer }
$ps1Count = 0
foreach ($f in $ps1Files) {
    $dest = "$snapDir\$($f.Name).snapshot"
    Copy-Item -LiteralPath $f.FullName -Destination $dest -Force
    $ps1Count++
}
Write-Host "Copied $ps1Count build scripts (snapshot suffix)"

# Backup HTML files
$htmlDir = "$src\research\_html_snapshot_2026-09-03"
if (-not (Test-Path $htmlDir)) {
    New-Item -ItemType Directory -Path $htmlDir | Out-Null
}

$htmlFiles = Get-ChildItem -Path "$src\research" -Filter "*.html"
$htmlCount = 0
foreach ($f in $htmlFiles) {
    $dest = "$htmlDir\$($f.Name).backup-v1"
    Copy-Item -LiteralPath $f.FullName -Destination $dest -Force
    $htmlCount++
}
Write-Host "Copied $htmlCount HTML files to backup-v1"

Write-Host ""
Write-Host "=== Baseline snapshot summary ==="
Write-Host "JSON files: $count"
Write-Host "Build scripts: $ps1Count"
Write-Host "HTML backups: $htmlCount"
Write-Host "Snapshot dir: $snapDir"
Write-Host "HTML backup dir: $htmlDir"

# Save baseline manifest
$manifest = @{
    snapshot_date = "2026-09-03"
    snapshot_dir = $snapDir
    html_backup_dir = $htmlDir
    json_files = ($jsonFiles | ForEach-Object { @{ name = $_.Name; size = $_.Length; last_modified = $_.LastWriteTime.ToString("o") } })
    html_files = ($htmlFiles | ForEach-Object { @{ name = $_.Name; size = $_.Length; last_modified = $_.LastWriteTime.ToString("o") } })
    ps1_files = ($ps1Files | ForEach-Object { @{ name = $_.Name; size = $_.Length; last_modified = $_.LastWriteTime.ToString("o") } })
}

$manifestJson = $manifest | ConvertTo-Json -Depth 5
$manifestPath = "$snapDir\_manifest.json"
[System.IO.File]::WriteAllText($manifestPath, $manifestJson, [System.Text.UTF8Encoding]::new($false))
Write-Host ""
Write-Host "Manifest saved: $manifestPath"
Write-Host "Manifest size: $((Get-Item $manifestPath).Length) bytes"