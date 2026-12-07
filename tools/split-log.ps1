<#
split-log.ps1 - Windows-vriendelijke wrapper rond tools/split-log.py.

De rotatie zelf staat sinds 2026-09-07 in EEN implementatie: tools/split-log.py.
Reden, identiek aan die van brain-check op 24-08: T5 is een bindend alarm en de
voorgeschreven reparatie moet vanaf elk platform bereikbaar zijn. De oude
PowerShell-versie draaide alleen op Windows, dus elke Linux- of macOS-sessie zag
het alarm wel maar kon het niet oplossen. Zij schreef bovendien hard CRLF, wat op
een LF-checkout elke regel van log.md herschreef en de echte wijziging begroef.

Deze wrapper bestaat alleen zodat elk gedocumenteerd commando blijft werken:

  powershell -File tools/split-log.ps1                 # dry-run
  powershell -File tools/split-log.ps1 -Execute        # roteren
  powershell -File tools/split-log.ps1 -MinTekens 800

Nieuwe aanroepen gebruiken bij voorkeur rechtstreeks:

  python tools/split-log.py --execute

LET OP: dit bestand is bewust pure ASCII. PowerShell 5.1 leest een script
zonder BOM als ANSI; accenten of em-dashes breken dan de parser.
#>
[CmdletBinding()]
param(
  [switch]$Execute,
  [int]$MinDagen = 0,
  [int]$MinTekens = 600,
  [int]$TargetKB = 40,
  [bool]$KeepCurrentDay = $true
)

$ErrorActionPreference = 'Stop'
$repo   = Split-Path -Parent $PSScriptRoot
$script = Join-Path (Join-Path $repo 'tools') 'split-log.py'

if (-not (Test-Path -LiteralPath $script -PathType Leaf)) {
  Write-Error "split-log.py niet gevonden op $script"
  exit 2
}

$python = $null
foreach ($candidate in @('python', 'python3')) {
  $resolved = Get-Command $candidate -ErrorAction SilentlyContinue
  if ($resolved) { $python = $resolved.Source; break }
}
if (-not $python) {
  Write-Error 'Geen python op PATH; installeer Python 3 of draai python tools/split-log.py handmatig.'
  exit 2
}

$arguments = @($script, '--min-days', $MinDagen, '--min-chars', $MinTekens, '--target-kb', $TargetKB)
if ($Execute) { $arguments += '--execute' }
if (-not $KeepCurrentDay) { $arguments += '--include-today' }

& $python @arguments
exit $LASTEXITCODE
