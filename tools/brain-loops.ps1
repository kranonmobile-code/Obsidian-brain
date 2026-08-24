<#
brain-loops.ps1 - de onderhoudsloops B, C en E uit brein-architectuur.md.

brain-check.py MEET (T1..T8). Dit script STELT VOOR en kan uitvoeren.
Alles is bestandswerk en regex: nul API-tokens.

  B  Compressor      welke log-entries en notities te zwaar zijn geworden
  C  Benuttingsaudit welke notities niemand gebruikt (nuttigheid en benutting)
  E  Linksnoeier     welke voettekst-links pure ruis zijn

Gebruik:
  powershell -File tools\brain-loops.ps1                 # alle loops, alleen rapport
  powershell -File tools\brain-loops.ps1 -Loop E -Apply  # snoei de redundante voettekst-links
  powershell -File tools\brain-loops.ps1 -Loop C         # alleen de benuttingsaudit

LET OP: pure ASCII. PowerShell 5.1 leest een script zonder BOM als ANSI.
#>
[CmdletBinding()]
param(
  [ValidateSet('B','C','E','all')]
  [string]$Loop = 'all',
  [switch]$Apply
)

$ErrorActionPreference = 'Stop'
$repo  = Split-Path -Parent $PSScriptRoot
$vault = Join-Path $repo 'obsidian brain'
$wiki  = Join-Path $vault 'wiki'
$today = Get-Date

if (-not (Test-Path $wiki)) { Write-Error "Vault niet gevonden op $wiki"; exit 2 }

$files = Get-ChildItem $wiki -Recurse -File -Filter *.md |
         Where-Object { $_.FullName -notlike '*\.obsidian\*' -and $_.FullName -notlike '*\archief\*' }

# I/O-regel voor dit hele script: ALTIJD expliciet UTF-8 lezen en schrijven.
# Get-Content/Set-Content gebruiken bij een bestand zonder BOM de ANSI-codepage,
# en dat heeft op 18-08 36 notities dubbel gecodeerd. Zie tools\fix-encoding.ps1.
$Utf8NoBom = New-Object Text.UTF8Encoding($false)
$Utf8Strict = New-Object Text.UTF8Encoding($false, $true)
function Read-Note([string]$p)  { [IO.File]::ReadAllText($p, $Utf8Strict).TrimStart([char]0xFEFF) }
function Write-Note([string]$p, [string]$s) { [IO.File]::WriteAllText($p, $s, $Utf8NoBom) }
$SEP = [char]0x00B7   # het middenpunt-scheidingsteken, nooit letterlijk in dit bestand

$notes = @{}
foreach ($f in $files) {
  $raw  = Read-Note $f.FullName
  $name = [IO.Path]::GetFileNameWithoutExtension($f.Name)
  $idx  = $raw.LastIndexOf('## Gerelateerd')
  if ($idx -ge 0) { $body = $raw.Substring(0,$idx); $foot = $raw.Substring($idx) }
  else            { $body = $raw; $foot = '' }
  $notes[$name] = [PSCustomObject]@{
    Name      = $name
    Path      = $f.FullName
    Modified  = $f.LastWriteTime
    Tokens    = [int]($raw.Length / 3.6)
    Lookup    = ([regex]::Match($raw,'(?m)^lookup:\s*true\s*$').Success)
    Body      = $body
    Foot      = $foot
    FootStart = $idx
    BodyLinks = @([regex]::Matches($body,'\[\[([^\]\|#]+)') | ForEach-Object { $_.Groups[1].Value.Trim() } | Select-Object -Unique)
    FootLinks = @([regex]::Matches($foot,'\[\[([^\]\|#]+)') | ForEach-Object { $_.Groups[1].Value.Trim() } | Select-Object -Unique)
  }
}

# ============================================================ LOOP B
function Invoke-LoopB {
  Write-Output ""
  Write-Output "############ LOOP B - COMPRESSOR ############"

  $logFile = Join-Path $wiki 'log.md'
  if (Test-Path $logFile) {
    $raw = Read-Note $logFile
    $kb  = [math]::Round((Get-Item $logFile).Length/1KB,1)
    # entries opknippen op de vaste kop
    $ms = [regex]::Matches($raw,'(?m)^## \[(\d{4}-\d{2}-\d{2})\][^\r\n]*')
    $entries = @()
    for ($i=0; $i -lt $ms.Count; $i++) {
      $start = $ms[$i].Index
      $end   = if ($i+1 -lt $ms.Count) { $ms[$i+1].Index } else { $raw.Length }
      $len   = $end - $start
      $d = [datetime]::MinValue
      [void][datetime]::TryParse($ms[$i].Groups[1].Value, [ref]$d)
      $entries += [PSCustomObject]@{
        Datum   = $ms[$i].Groups[1].Value
        Ouderdom= ($today.Date - $d.Date).Days
        Tekens  = $len
        Kop     = $ms[$i].Value.Trim()
      }
    }
    Write-Output ("log.md: {0} KB, {1} entries, gemiddeld {2} tekens" -f $kb, $entries.Count, [math]::Round(($entries | Measure-Object Tekens -Average).Average,0))
    Write-Output ""

    # Trend is het echte signaal: een log die per week uitdijt, dijt volgende week harder uit.
    Write-Output "  BREEDSPRAKIGHEID PER DAG (tekens per entry):"
    $perDag = $entries | Group-Object Datum | Sort-Object Name | ForEach-Object {
      [PSCustomObject]@{ Datum=$_.Name; Entries=$_.Count; GemTekens=[int](($_.Group | Measure-Object Tekens -Average).Average) }
    }
    foreach ($d in $perDag) {
      $bar = '#' * [math]::Min(60, [int]($d.GemTekens / 60))
      Write-Output ("   {0}  {1,2} entries  {2,5} tekens  {3}" -f $d.Datum, $d.Entries, $d.GemTekens, $bar)
    }
    $eerste = ($perDag | Select-Object -First 3 | Measure-Object GemTekens -Average).Average
    $laatste = ($perDag | Select-Object -Last 3 | Measure-Object GemTekens -Average).Average
    if ($eerste -gt 0) {
      $factor = [math]::Round($laatste / $eerste, 1)
      Write-Output ""
      Write-Output ("  Eerste drie dagen: {0} tekens/entry. Laatste drie: {1}. Factor {2}x." -f [int]$eerste, [int]$laatste, $factor)
      if ($factor -gt 2) {
        Write-Output "  ALARM: de log wordt structureel breedsprakiger. Dit is geen opslagprobleem maar"
        Write-Output "  een leesbaarheidsprobleem: hoe langer de entry, hoe kleiner de kans dat de LES"
        Write-Output "  ooit nog wordt teruggevonden. Schrijf de les naar de duurzame notitie en laat"
        Write-Output "  hier een one-liner staan."
      }
    }
    Write-Output ""

    # Leeftijdsdrempel op 7 dagen: deze vault beweegt per dag, niet per maand.
    $kandidaten = @($entries | Where-Object { $_.Ouderdom -gt 7 -and $_.Tekens -gt 600 } | Sort-Object Tekens -Descending)
    if ($kandidaten.Count) {
      $winst = ($kandidaten | Measure-Object Tekens -Sum).Sum - ($kandidaten.Count * 300)
      Write-Output ("COMPRIMEERBAAR: {0} entries ouder dan 7 dagen en langer dan 600 tekens" -f $kandidaten.Count)
      Write-Output ("Geschatte winst bij inkorten naar ~300 tekens: {0} tekens (~{1} tokens)" -f $winst, [int]($winst/3.6))
      Write-Output ""
      Write-Output "  De 12 zwaarste:"
      $kandidaten | Select-Object -First 12 | ForEach-Object {
        Write-Output ("   {0,6} tekens  {1,4}d  {2}" -f $_.Tekens, $_.Ouderdom, $_.Kop)
      }
      Write-Output ""
      Write-Output "  Werkwijze: verplaats de LES naar de duurzame notitie, laat in de log"
      Write-Output "  een one-liner staan met datum, type, titel en een wikilink."
    } else {
      Write-Output "log: geen comprimeerbare entries."
    }
  }

  Write-Output ""
  $zwaar = @($notes.Values | Where-Object { $_.Name -ne 'log' -and -not $_.Lookup -and $_.Tokens -gt 4000 } | Sort-Object Tokens -Descending)
  if ($zwaar.Count) {
    Write-Output ("TE ZWARE NOTITIES ({0}): elke sessie die deze opent betaalt de volle prijs" -f $zwaar.Count)
    $zwaar | ForEach-Object { Write-Output ("   {0,6} tokens  {1}" -f $_.Tokens, $_.Name) }
    Write-Output "  Werkwijze: splitsen op een natuurlijke grens, of het naslagdeel naar een aparte notitie."
  } else {
    Write-Output "Notitiegrootte: alles onder 4.000 tokens."
  }
}

# ============================================================ LOOP C
function Invoke-LoopC {
  Write-Output ""
  Write-Output "############ LOOP C - BENUTTINGSAUDIT ############"
  Write-Output "Nuttigheid = wordt er inhoudelijk naar verwezen. Benutting = is het recent aangeraakt."
  Write-Output ""

  $inBody = @{}
  foreach ($n in $notes.Values) {
    foreach ($l in $n.BodyLinks) {
      if (-not $inBody.ContainsKey($l)) { $inBody[$l] = New-Object System.Collections.Generic.List[string] }
      $inBody[$l].Add($n.Name)
    }
  }

  $rows = foreach ($n in $notes.Values) {
    $inb = if ($inBody.ContainsKey($n.Name)) { $inBody[$n.Name].Count } else { 0 }
    $stil = ($today.Date - $n.Modified.Date).Days
    $oordeel =
      if     ($inb -eq 0 -and $stil -gt 30) { 'ARCHIEFKANDIDAAT' }
      elseif ($inb -eq 0)                   { 'WEES - link hem of schrap hem' }
      elseif ($inb -eq 1 -and $stil -gt 45) { 'ZWAK - een verwijzing, lang stil' }
      elseif ($inb -ge 5)                   { 'KNOOPPUNT' }
      else                                  { 'gezond' }
    [PSCustomObject]@{ Notitie=$n.Name; InkomendeBodyLinks=$inb; DagenStil=$stil; Tokens=$n.Tokens; Oordeel=$oordeel }
  }

  $problemen = @($rows | Where-Object { $_.Oordeel -notin @('gezond','KNOOPPUNT') } | Sort-Object InkomendeBodyLinks, DagenStil -Descending)
  if ($problemen.Count) {
    Write-Output ("AANDACHT ({0}):" -f $problemen.Count)
    $problemen | Format-Table -AutoSize | Out-String -Width 110 | Write-Output
  } else {
    Write-Output "Geen wezen of archiefkandidaten."
  }

  Write-Output "KNOOPPUNTEN (waar het brein echt om draait):"
  $rows | Where-Object { $_.Oordeel -eq 'KNOOPPUNT' } | Sort-Object InkomendeBodyLinks -Descending |
    Select-Object Notitie, InkomendeBodyLinks, DagenStil | Format-Table -AutoSize | Out-String -Width 80 | Write-Output
}

# ============================================================ LOOP E
function Invoke-LoopE {
  Write-Output ""
  Write-Output "############ LOOP E - LINKSNOEIER ############"
  Write-Output "Een voettekst-link die hetzelfde doel al in de body heeft, voegt niets toe:"
  Write-Output "de body legt de relatie uit, de voettekst herhaalt alleen de naam."
  Write-Output ""

  $totBody = 0; $totFoot = 0; $totRedundant = 0
  $plan = @()
  foreach ($n in $notes.Values) {
    $totBody += $n.BodyLinks.Count
    $totFoot += $n.FootLinks.Count
    $redundant = @($n.FootLinks | Where-Object { $n.BodyLinks -contains $_ })
    $totRedundant += $redundant.Count
    if ($redundant.Count) {
      $plan += [PSCustomObject]@{ Notitie=$n.Name; Redundant=$redundant.Count; Uniek=($n.FootLinks.Count - $redundant.Count); Links=($redundant -join ', ') }
    }
  }

  $pctVoor = if (($totBody+$totFoot) -gt 0) { [math]::Round(100*$totFoot/($totBody+$totFoot),1) } else { 0 }
  $naFoot  = $totFoot - $totRedundant
  $pctNa   = if (($totBody+$naFoot) -gt 0) { [math]::Round(100*$naFoot/($totBody+$naFoot),1) } else { 0 }

  Write-Output ("Nu:  {0} body-edges + {1} voettekst-edges = {2}% ceremonieel" -f $totBody,$totFoot,$pctVoor)
  Write-Output ("Na snoeien van {0} redundante links: {1}% ceremonieel (grens 20%)" -f $totRedundant,$pctNa)
  Write-Output ""
  if ($plan.Count) {
    $plan | Sort-Object Redundant -Descending | Format-Table -AutoSize -Wrap | Out-String -Width 150 | Write-Output
  }

  if (-not $Apply) {
    Write-Output "RAPPORT-MODUS. Draai met -Loop E -Apply om de redundante voettekst-links te verwijderen."
    return
  }

  $gewijzigd = 0
  foreach ($n in $notes.Values) {
    if ($n.FootStart -lt 0) { continue }
    $redundant = @($n.FootLinks | Where-Object { $n.BodyLinks -contains $_ })
    if (-not $redundant.Count) { continue }

    $regels = $n.Foot -split "`r?`n"
    $uit = New-Object System.Collections.Generic.List[string]
    foreach ($regel in $regels) {
      $linksHier = @([regex]::Matches($regel, '\[\[([^\]\|#]+)') | ForEach-Object { $_.Groups[1].Value.Trim() })
      if ($linksHier.Count -eq 0) { $uit.Add($regel); continue }

      # Een regel met uitleg eromheen is geen ceremonie: die blijft ongemoeid.
      $kaal = ($regel -replace '\[\[[^\]]*\]\]', '') -replace '[\s\u00A0]', ''
      $kaal = $kaal -replace [regex]::Escape([string]$SEP), '' -replace '[|,\-]', ''
      if ($kaal.Length -gt 0) { $uit.Add($regel); continue }

      # Kale linkregel: herbouw hem uit de overblijvers in plaats van knippen.
      $blijft = @($linksHier | Where-Object { $redundant -notcontains $_ })
      if ($blijft.Count -eq 0) { continue }
      $uit.Add((($blijft | ForEach-Object { "[[$_]]" }) -join " $SEP "))
    }

    $foot = ($uit -join "`r`n")
    $foot = [regex]::Replace($foot, '(?m)[ \t]+$', '')
    $foot = [regex]::Replace($foot, '(\r?\n){3,}', "`r`n`r`n")
    if ($foot -ne $n.Foot) {
      Write-Note $n.Path ($n.Body + $foot.TrimEnd() + "`r`n")
      $gewijzigd++
    }
  }
  Write-Output ("GESNOEID: {0} notities aangepast." -f $gewijzigd)
  Write-Output "Controleer met python tools/brain-check.py of T4 nu onder 20% zit."
}

Write-Output "==================================================================="
Write-Output (" BRAIN-LOOPS  {0}   ({1} levende notities)" -f $today.ToString('yyyy-MM-dd HH:mm'), $notes.Count)
Write-Output "==================================================================="

switch ($Loop) {
  'B'   { Invoke-LoopB }
  'C'   { Invoke-LoopC }
  'E'   { Invoke-LoopE }
  'all' { Invoke-LoopB; Invoke-LoopC; Invoke-LoopE }
}

# Stempel voor T9 in brain-check.py: alleen een volledige ronde telt.
if ($Loop -eq 'all') {
  $stamp = Join-Path $PSScriptRoot '.last-loops'
  Set-Content -LiteralPath $stamp -Value (Get-Date).ToString('s') -Encoding ascii
  Write-Output ""
  Write-Output "Onderhoudsronde gestempeld. T9 in brain-check is hiermee gereset."
}
exit 0
