<#
brain-check.ps1 - Windows-vriendelijke wrapper rond tools/brain-check.py.

De meting zelf staat sinds 2026-08-24 in EEN implementatie: tools/brain-check.py.
Dat was nodig omdat de oude PowerShell-meting Windows-padscheidingstekens
hardcodeerde ('projects\veyr\...', '*\archief\*'). Onder PowerShell 7 op
Linux/macOS classificeerde die versie archief-notities stil als levend en vond
zij de canonical kernel niet, waardoor de gezondheidspoort alleen op Windows
klopte en CI op een dubbel zo dure windows-latest runner moest draaien.

Deze wrapper bestaat alleen zodat elk gedocumenteerd commando blijft werken:

  powershell -File tools/brain-check.ps1              # volledig rapport
  powershell -File tools/brain-check.ps1 -Brief       # max. 6 regels
  powershell -File tools/brain-check.ps1 -Json        # machineleesbaar
  powershell -File tools/brain-check.ps1 -Scope catalog

Nieuwe aanroepen gebruiken bij voorkeur rechtstreeks:

  python tools/brain-check.py --json

LET OP: dit bestand is bewust pure ASCII. PowerShell 5.1 leest een script
zonder BOM als ANSI; accenten of em-dashes breken dan de parser.
#>
[CmdletBinding()]
param(
  [switch]$Brief,
  [switch]$Json,
  [string[]]$Scope
)

$ErrorActionPreference = 'Stop'
$repo   = Split-Path -Parent $PSScriptRoot
$script = Join-Path (Join-Path $repo 'tools') 'brain-check.py'

if (-not (Test-Path -LiteralPath $script -PathType Leaf)) {
  Write-Error "brain-check.py niet gevonden op $script"
  exit 2
}

$python = $null
foreach ($candidate in @('python', 'python3')) {
  $resolved = Get-Command $candidate -ErrorAction SilentlyContinue
  if ($resolved) { $python = $resolved.Source; break }
}
if (-not $python) {
  Write-Error 'Geen python op PATH; installeer Python 3 of draai python tools/brain-check.py handmatig.'
  exit 2
}

$arguments = @($script)
if ($Brief) { $arguments += '--brief' }
if ($Json)  { $arguments += '--json' }
foreach ($name in @($Scope | Where-Object { $_ -and $_.Trim() })) {
  $arguments += @('--scope', $name.Trim())
}

& $python @arguments
exit $LASTEXITCODE
