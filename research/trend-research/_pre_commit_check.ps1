#requires -Version 5.1
<#
.SYNOPSIS
  Validation function library: check encoding/Korean integrity of files
  and HTML output. Dot-source this from any build script.

.DESCRIPTION
  Exports:
    Test-FileEncoding        - single file
    Test-PathEncoding        - directory of files
    Test-HtmlKorean          - validate generated HTML for broken Korean
    Invoke-PreCommitCheck    - all-in-one (run as part of build)

.EXAMPLE
  PS> . .\_pre_commit_check.ps1
  PS> $r = Invoke-PreCommitCheck -Path .\_parsed_v2.json -HtmlPath .\_out.html
  PS> if (-not $r.AllClean) { Write-Host "FAILED"; $r.Issues }

.EXITCODE when run as a script
  0  clean
  1  at least one error
  2  bad arguments
#>

[CmdletBinding()]
param(
  [Parameter(Mandatory = $true, Position = 0)][string]$Path,
  [string]$HtmlPath,
  [switch]$AllowReplacement
)

Set-StrictMode -Version 2.0

$utf8Enc = [System.Text.Encoding]::UTF8
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$cp949 = [System.Text.Encoding]::GetEncoding(949)

function Get-MojibakePatterns {
  return @(
    @{ Pattern = [char]0xFFFD; Name = 'U+FFFD replacement char' },
    @{ Pattern = '\?\?{2,}';   Name = 'literal ?? mojibake marker' },
    @{ Pattern = '[ÃÂ][\u0080-\u00BF]'; Name = 'UTF-8 interpreted as Latin-1' }
  )
}

function Test-FileEncoding {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)][string]$Path,
        [switch]$AllowReplacement
    )
    $issues = @()
    if (-not (Test-Path -LiteralPath $Path)) {
        return [pscustomobject]@{
            Path = $Path; Clean = $false; ReplacementCount = 0
            MojibakeMarkers = @(); BOM = 'unknown'; ValidUtf8 = $false
            Issues = @(@{ File=$Path; Severity='error'; Message='File not found' })
        }
    }
    $bytes = [System.IO.File]::ReadAllBytes($Path)
    $bom = 'none'
    if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
        $bom = 'UTF-8 BOM'
    } elseif ($bytes.Length -ge 2) {
        if ($bytes[0] -eq 0xFF -and $bytes[1] -eq 0xFE) { $bom = 'UTF-16 LE BOM' }
        elseif ($bytes[0] -eq 0xFE -and $bytes[1] -eq 0xFF) { $bom = 'UTF-16 BE BOM' }
    }
    $strict = New-Object System.Text.UTF8Encoding($false, $true)
    $validUtf8 = $true
    try { $null = $strict.GetString($bytes) } catch { $validUtf8 = $false }
    $text = $null
    $replCount = 0
    $mojibakeMarkers = @()
    if ($validUtf8) {
        $enc = New-Object System.Text.UTF8Encoding($false)
        if ($bom -eq 'UTF-8 BOM') { $text = $enc.GetString($bytes, 3, $bytes.Length - 3) }
        else { $text = $enc.GetString($bytes) }
        $replCount = ([regex]::Matches($text, [char]0xFFFD)).Count
        foreach ($p in (Get-MojibakePatterns)) {
            $count = ([regex]::Matches($text, ([string]$p.Pattern))).Count
            if ($count -gt 0) { $mojibakeMarkers += @($p.Name + " ($count)") }
        }
    } else {
        $issues += @{ File=$Path; Severity='error'; Message='Invalid UTF-8 - file may be cp949, cp1252, or Latin-1 mislabeled' }
    }
    if (-not $AllowReplacement -and $replCount -gt 0) {
        $issues += @{ File=$Path; Severity='error'; Message="$replCount U+FFFD replacement chars present (irreversible Korean text corruption)" }
    } elseif ($replCount -gt 0) {
        $issues += @{ File=$Path; Severity='warn'; Message="$replCount U+FFFD replacement chars present (allowed)" }
    }
    foreach ($m in $mojibakeMarkers) {
        $issues += @{ File=$Path; Severity='warn'; Message="mojibake pattern: $m" }
    }
    $clean = -not ($issues | Where-Object { $_.Severity -eq 'error' })
    [pscustomobject]@{
        Path = $Path; Clean = $clean
        ReplacementCount = $replCount
        MojibakeMarkers = $mojibakeMarkers
        BOM = $bom; ValidUtf8 = $validUtf8
        Issues = $issues
    }
}

function Test-PathEncoding {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)][string]$Path,
        [switch]$Recurse,
        [switch]$AllowReplacement,
        [string[]]$Extensions = @('json','html','htm','md','txt')
    )
    $allIssues = @()
    $checked = 0; $corrupt = 0; $withRepl = 0
    $files = Get-ChildItem -LiteralPath $Path -File -Recurse:$Recurse |
        Where-Object { $_.Extension -in ($Extensions | ForEach-Object { ".$_" }) }
    foreach ($f in $files) {
        $r = Test-FileEncoding -Path $f.FullName -AllowReplacement:$AllowReplacement
        $checked++
        if (-not $r.Clean) { $corrupt++ }
        if ($r.ReplacementCount -gt 0) { $withRepl++ }
        $allIssues += $r.Issues
    }
    $errCount = @($allIssues | Where-Object { $_.Severity -eq 'error' }).Count
    [pscustomobject]@{
        AllClean = ($errCount -eq 0)
        Issues = $allIssues
        FilesChecked = $checked
        FilesCorrupt = $corrupt
        FilesWithReplacement = $withRepl
    }
}

function Test-HtmlKorean {
    [CmdletBinding()]
    param([Parameter(Mandatory=$true)][string]$Path)
    $issues = @()
    $bytes = [System.IO.File]::ReadAllBytes($Path)
    $enc = New-Object System.Text.UTF8Encoding($false)
    $text = $enc.GetString($bytes)
    $replCount = ([regex]::Matches($text, [char]0xFFFD)).Count
    if ($replCount -gt 0) {
        $issues += @{ File=$Path; Severity='error'; Message="$replCount U+FFFD replacement chars in HTML output" }
    }
    $hasCharset = $text -match 'charset\s*=\s*["\u0027]?utf-?8'
    $langMatch = [regex]::Match($text, '<html[^>]*lang\s*=\s*["\u0027]?([a-zA-Z\-]+)')
    $lang = if ($langMatch.Success) { $langMatch.Groups[1].Value } else { '' }
    if (-not $hasCharset) {
        $issues += @{ File=$Path; Severity='warn'; Message='No <meta charset="utf-8"> declaration' }
    }
    if ($lang -ne 'ko') {
        $issues += @{ File=$Path; Severity='info'; Message="html lang attribute is '$lang', expected 'ko'" }
    }
    $clean = -not ($issues | Where-Object { $_.Severity -eq 'error' })
    [pscustomobject]@{
        Path = $Path; Clean = $clean
        ReplacementCount = $replCount
        HasCharset = [bool]$hasCharset
        Lang = $lang
        Issues = $issues
    }
}

function Invoke-PreCommitCheck {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)][string]$Path,
        [string]$HtmlPath,
        [switch]$AllowReplacement,
        [switch]$Json
    )
    $r = Test-PathEncoding -Path $Path -Recurse -AllowReplacement:$AllowReplacement
    if ($HtmlPath) {
        $h = Test-HtmlKorean -Path $HtmlPath
        if ($r.PSObject.Properties.Name -notcontains 'HtmlCheck') {
            $r | Add-Member -MemberType NoteProperty -Name HtmlCheck -Value $h -Force
        }
        foreach ($i in $h.Issues) { $r.Issues += $i }
        $err = @($h.Issues | Where-Object { $_.Severity -eq 'error' }).Count
        if ($err -gt 0) { $r.AllClean = $false }
    }
    if ($Json) { $r | ConvertTo-Json -Depth 6 } else { $r }
}

# Run as script (not dot-sourced) -> exit code reflects health
if ($MyInvocation.InvocationName -ne '.' -and $MyInvocation.MyCommand.Path -eq $PSCommandPath) {
    $r = Invoke-PreCommitCheck -Path $Path -HtmlPath $HtmlPath -AllowReplacement:$AllowReplacement
    Write-Host ""
    Write-Host "Path:             $Path"
    Write-Host "Files checked:    $($r.FilesChecked)"
    Write-Host "Files corrupt:    $($r.FilesCorrupt)"
    Write-Host "Files with U+FFFD: $($r.FilesWithReplacement)"
    if ($r.PSObject.Properties.Name -contains 'HtmlCheck' -and $r.HtmlCheck) {
        Write-Host "HTML:             $($r.HtmlCheck.Path)"
        Write-Host "  U+FFFD:         $($r.HtmlCheck.ReplacementCount)"
        Write-Host "  charset ok:     $($r.HtmlCheck.HasCharset)"
        Write-Host "  lang:           $($r.HtmlCheck.Lang)"
    }
    Write-Host ""
    if ($r.AllClean) {
        Write-Host "ALL CLEAN" -ForegroundColor Green
        exit 0
    } else {
        Write-Host "ISSUES FOUND:" -ForegroundColor Red
        foreach ($i in $r.Issues) {
            $color = if ($i.Severity -eq 'error') { 'Red' } elseif ($i.Severity -eq 'warn') { 'Yellow' } else { 'Cyan' }
            Write-Host ("  [{0}] {1}" -f $i.Severity.ToUpper(), $i.Message) -ForegroundColor $color
        }
        exit 1
    }
}