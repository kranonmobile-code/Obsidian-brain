<#
fix-encoding.ps1 - herstelt dubbel-gecodeerde UTF-8 (mojibake) in de vault.

OORZAAK (18-08, zelf veroorzaakt door tools\brain-loops.ps1 -Loop E -Apply)
  PowerShell 5.1 leest een bestand ZONDER BOM met de ANSI-codepage (hier 1252).
  De vaultnotities staan in UTF-8 zonder BOM. Get-Content las dus elke
  multibyte-tekst verkeerd, en Set-Content -Encoding utf8 schreef die verkeerde
  interpretatie terug als echte UTF-8. Resultaat: "-" werd "a", "u" werd "A0",
  emoji werden onleesbaar, en er kwam een BOM bij.

HERSTEL
  De schade is deterministisch en dus omkeerbaar:
    juist = UTF8.GetString( CP1252.GetBytes( UTF8.GetString(bestandsbytes) ) )
  Er wordt altijd teruggeschreven als UTF-8 ZONDER BOM, zoals Obsidian ze schrijft.

  Er wordt alleen hersteld wanneer de round-trip aantoonbaar verbetert: het
  aantal mojibake-patronen moet dalen en er mag geen inhoud verloren gaan.

Gebruik:
  powershell -File tools\fix-encoding.ps1              # dry-run
  powershell -File tools\fix-encoding.ps1 -Execute

LET OP: pure ASCII. Non-ASCII in dit script zou exact dezelfde fout opnieuw maken.
#>
[CmdletBinding()]
param(
  [switch]$Execute,
  [string]$Pad
)

$ErrorActionPreference = 'Stop'
$repo  = Split-Path -Parent $PSScriptRoot
if ($Execute -and -not $PSBoundParameters.ContainsKey('Pad')) {
  Write-Error 'Veiligheidsstop: -Execute vereist een expliciet -Pad; vaultbrede automatische reparatie is geblokkeerd.'
  exit 2
}
if (-not $Pad) { $Pad = Join-Path $repo 'obsidian brain' }

$cp1252 = [Text.Encoding]::GetEncoding(1252, [Text.EncoderFallback]::ExceptionFallback, [Text.DecoderFallback]::ExceptionFallback)
$utf8Strict = New-Object Text.UTF8Encoding($false, $true)
$utf8NoBom = New-Object Text.UTF8Encoding($false)

# Patronen die alleen ontstaan bij UTF-8-als-ANSI: C3xx, C2xx, E280xx.
$mojiRx = '[\u00C3\u00C2][\u0080-\u00BF]|\u00E2[\u0080-\u00BF]'

$rapport = @()
foreach ($f in (Get-ChildItem $Pad -Recurse -File -Filter *.md | Where-Object { $_.FullName -notlike '*\.obsidian\*' })) {
  $bytes = [IO.File]::ReadAllBytes($f.FullName)
  if ($bytes.Length -eq 0) { continue }
  $hadBom = ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF)

  try { $huidig = $utf8Strict.GetString($bytes) }
  catch { continue }
  if ($huidig.Length -gt 0 -and $huidig[0] -eq [char]0xFEFF) { $huidig = $huidig.Substring(1) }

  $voor = ([regex]::Matches($huidig, $mojiRx)).Count
  if ($voor -eq 0 -and -not $hadBom) { continue }

  $convertible = $true
  try { $hersteld = $utf8Strict.GetString($cp1252.GetBytes($huidig)) }
  catch { $convertible = $false; $hersteld = $huidig }
  $na = ([regex]::Matches($hersteld, $mojiRx)).Count
  $verliesVoor = ([regex]::Matches($huidig, [char]0xFFFD)).Count
  $verlies = ([regex]::Matches($hersteld, [char]0xFFFD)).Count
  $vragenVoor = ([regex]::Matches($huidig, '\?')).Count
  $vragenNa = ([regex]::Matches($hersteld, '\?')).Count

  # Veiligheidsregel: alleen schrijven als het aantoonbaar beter wordt.
  $beter = ($convertible -and $na -lt $voor -and $verlies -le $verliesVoor -and $vragenNa -le $vragenVoor)
  $actie =
    if ($voor -eq 0 -and $hadBom) { 'alleen BOM weghalen' }
    elseif ($beter)               { 'herstellen' }
    else                          { 'OVERGESLAGEN - niet verliesvrij aantoonbaar' }

  $rapport += [PSCustomObject]@{
    Bestand  = $f.FullName.Substring($Pad.Length+1)
    BOM      = $hadBom
    Voor     = $voor
    Na       = $na
    Verlies  = $verlies
    Actie    = $actie
  }

  if ($Execute -and $actie -ne 'OVERGESLAGEN - niet verliesvrij aantoonbaar') {
    $uit = if ($beter) { $hersteld } else { $huidig }
    [IO.File]::WriteAllText($f.FullName, $uit, $utf8NoBom)
  }
}

Write-Output "==================================================================="
Write-Output (" FIX-ENCODING  {0}   modus: {1}" -f (Get-Date).ToString('yyyy-MM-dd HH:mm'), $(if($Execute){'UITVOEREN'}else{'DRY-RUN'}))
Write-Output ("  pad: {0}" -f $Pad)
Write-Output ("  geraakt: {0} bestanden" -f $rapport.Count)
Write-Output "==================================================================="
$rapport | Sort-Object Voor -Descending | Format-Table -AutoSize | Out-String -Width 120 | Write-Output
Write-Output ("totaal mojibake voor: {0}   na: {1}   niet-herstelbaar: {2}" -f
  ($rapport | Measure-Object Voor -Sum).Sum,
  ($rapport | Measure-Object Na -Sum).Sum,
  ($rapport | Measure-Object Verlies -Sum).Sum)
if (-not $Execute) { Write-Output ""; Write-Output "DRY-RUN. Draai opnieuw met -Execute." }
exit 0
