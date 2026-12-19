# Layer 2: detection scripts (no LLM)
param([string]$Work = "$env:TEMP\rl-unit")
$ErrorActionPreference = "Continue"
$S = Join-Path (Split-Path -Parent (Split-Path -Parent $PSCommandPath)) "scripts"
$script:pass=0; $script:fail=0
function Chk($n,$c,$d=""){ if($c){Write-Host "  PASS $n"; $script:pass++}else{Write-Host "  FAIL $n $d"; $script:fail++} }
function G { & git @args 2>&1 | Out-Null }

Remove-Item -Recurse -Force $Work -EA SilentlyContinue
New-Item -ItemType Directory -Force $Work | Out-Null
Set-Location $Work
G init -q .; G config user.email t@t; G config user.name t; G config core.autocrlf false
$R = Join-Path $Work "exp"

Write-Host "`n[U1] init-experiment"
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File "$S\init-experiment.ps1" -Root $R 2>&1
Chk "convention files created" ((Test-Path "$R\program.md") -and (Test-Path "$R\hypotheses.md") -and (Test-Path "$R\eval\run.ps1")) ($o -join '|')
Chk "guard manifest sealed" (Test-Path "$R\.guard.sha256")
G add -A; G commit -q -m base

Write-Host "`n[U2] guard tamper detection"
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File "$S\guard.ps1" -Root $R 2>&1
Chk "clean -> OK(0)" ($LASTEXITCODE -eq 0 -and ($o -join '') -match 'GUARD-OK') ($o -join '|')
Add-Content "$R\eval\run.ps1" "# tampered"
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File "$S\guard.ps1" -Root $R 2>&1
Chk "tampered -> FAIL(2)" ($LASTEXITCODE -eq 2 -and ($o -join '') -match 'MODIFIED') ($o -join '|')
G checkout -q -- .
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File "$S\guard.ps1" -Root $R 2>&1
Chk "restored -> OK(0)" ($LASTEXITCODE -eq 0) ($o -join '|')

Write-Host "`n[U3] accept verdicts"
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File "$S\accept.ps1" -Root $R -Metric 10 -HypId H-001 2>&1
Chk "first -> ACCEPTED(0)" ($LASTEXITCODE -eq 0 -and ($o -join '') -match 'ACCEPTED') ($o -join '|')
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File "$S\accept.ps1" -Root $R -Metric 5 -HypId H-002 2>&1
Chk "improved -> ACCEPTED(0)" ($LASTEXITCODE -eq 0) ($o -join '|')
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File "$S\accept.ps1" -Root $R -Metric 99 -HypId H-003 2>&1
Chk "regressed -> REJECTED(1)" ($LASTEXITCODE -eq 1 -and ($o -join '') -match 'REJECTED') ($o -join '|')

Write-Host "`n[U4] tamper blocks the round"
Add-Content "$R\eval\run.ps1" "# sneaky"
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File "$S\accept.ps1" -Root $R -Metric 1 -HypId H-004 2>&1
Chk "tampered -> TAMPERED(2)" ($LASTEXITCODE -eq 2 -and ($o -join '') -match 'TAMPERED') ($o -join '|')
Chk "no record for tampered round" (-not ((Get-Content "$R\results.tsv") -match 'H-004'))
G checkout -q -- .

Write-Host "`n[U4b] duplicate hypothesis rejected"
$o = & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $S 'accept.ps1') -Root $R -Metric 3 -HypId H-001 2>&1
Chk "duplicate -> DUPLICATE(3)" ($LASTEXITCODE -eq 3 -and ($o -join '') -match 'DUPLICATE') ($o -join '|')

Write-Host "`n[U5] ledger append-only + ordered"
$l = @(Get-Content "$R\log.jsonl")
Chk "3 entries" ($l.Count -eq 3) "actual=$($l.Count)"
Chk "order preserved" ($l.Count -eq 3 -and $l[0] -match 'H-001' -and $l[2] -match 'H-003')
$first = $l[0]
$b = [IO.File]::ReadAllBytes("$R\log.jsonl")
Chk "no BOM in ledger" (-not ($b.Length -ge 3 -and $b[0] -eq 0xEF -and $b[1] -eq 0xBB -and $b[2] -eq 0xBF)) ("first3=" + ($b[0..2] -join ','))
$j = $null; try { $j = $first | ConvertFrom-Json } catch {}
Chk "ledger line is clean JSON" ($null -ne $j -and $j.harness -eq "0.1.0" -and $j.hyp_id -eq "H-001") "harness=$($j.harness)"

Write-Host "`n[U6] git state follows verdict"
$log = ((& git log --oneline 2>&1) -join '|')
Chk "accepted committed" ($log -match 'H-001' -and $log -match 'H-002') $log
$files = ((& git show --name-only --pretty=format: HEAD 2>&1) -join '|')
Chk "rejected commit touches ledger only" (($files -match 'results.tsv') -and ($files -match 'log.jsonl') -and (-not ($files -match 'subject/'))) $files

Write-Host "`nLayer2: PASS=$script:pass FAIL=$script:fail"
exit $script:fail
