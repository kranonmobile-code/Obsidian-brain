<#
fix-footers.ps1 - herstelt de "## Gerelateerd"-voetteksten die op 18-08 zijn
beschadigd door de eerste versie van brain-loops.ps1 -Loop E -Apply.

WAT ER MIS GING
  Die versie knipte links weg met een regex die een letterlijk middenpunt bevatte.
  Doordat het script als ANSI werd gelezen, matchte dat teken verkeerd en bleven
  losse scheidingstekens en onherstelbare bytes achter, zoals:
      ## Gerelateerd ? ? ? ? ? . [[sources]]

WAT DIT DOET
  Per notitie: neem de voettekst, gooi alles weg wat geen geldige wikilink is,
  en bouw de regel opnieuw op als  [[a]] . [[b]] . [[c]]  met het juiste teken.
  Regels met echte uitleg (prozavoetteksten) blijven ongemoeid - die worden
  herkend doordat er tekst naast de links staat.

  Links die al in de body voorkomen worden NIET teruggezet: het snoeien zelf was
  correct, alleen de schrijfwijze niet.

Gebruik:
  powershell -File tools\fix-footers.ps1              # dry-run
  powershell -File tools\fix-footers.ps1 -Execute

LET OP: pure ASCII.
#>
[CmdletBinding()]
param([switch]$Execute)

$ErrorActionPreference = 'Stop'
$repo  = Split-Path -Parent $PSScriptRoot
$wiki  = Join-Path (Join-Path $repo 'obsidian brain') 'wiki'

$Utf8NoBom = New-Object Text.UTF8Encoding($false)
$SEP  = [char]0x00B7          # middenpunt
$FFFD = [char]0xFFFD          # verliesteken uit de mislukte round-trip
$NBSP = [char]0x00A0

$rapport = @()
foreach ($f in (Get-ChildItem $wiki -Recurse -File -Filter *.md | Where-Object { $_.FullName -notlike '*\.obsidian\*' })) {
  $raw = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8).TrimStart([char]0xFEFF)
  $idx = $raw.LastIndexOf('## Gerelateerd')
  if ($idx -lt 0) { continue }

  $body = $raw.Substring(0, $idx)
  $foot = $raw.Substring($idx)
  if ($foot -notmatch [regex]::Escape([string]$FFFD)) { continue }   # alleen beschadigde

  $bodyLinks = @([regex]::Matches($body,'\[\[([^\]\|#]+)') | ForEach-Object { $_.Groups[1].Value.Trim() } | Select-Object -Unique)

  $uit = New-Object System.Collections.Generic.List[string]
  foreach ($regel in ($foot -split "`r?`n")) {
    if ($regel -like '## Gerelateerd*') { $uit.Add('## Gerelateerd'); continue }

    $links = @([regex]::Matches($regel,'\[\[([^\]\|#]+)') | ForEach-Object { $_.Groups[1].Value.Trim() })
    if ($links.Count -eq 0) {
      # regel zonder links: alleen als er nog echte tekst in staat behouden
      $rest = ($regel -replace [regex]::Escape([string]$FFFD),'') -replace "[\s$NBSP]",''
      $rest = $rest -replace [regex]::Escape([string]$SEP),''
      if ($rest.Length -gt 0) { $uit.Add($regel) } else { $uit.Add('') }
      continue
    }

    # prozavoettekst herkennen: staat er tekst naast de links?
    $kaal = ($regel -replace '\[\[[^\]]*\]\]','')
    $kaal = $kaal -replace [regex]::Escape([string]$FFFD),''
    $kaal = $kaal -replace [regex]::Escape([string]$SEP),''
    $kaal = $kaal -replace "[\s$NBSP|,\-]",''
    if ($kaal.Length -gt 0) {
      # proza: alleen de verliestekens en dubbele spaties opruimen
      $schoon = $regel -replace [regex]::Escape([string]$FFFD),''
      $schoon = $schoon -replace "[$NBSP]+",' '
      $schoon = $schoon -replace '  +',' '
      $uit.Add($schoon.TrimEnd())
      continue
    }

    # kale linkregel: opnieuw opbouwen
    $uniek = @($links | Select-Object -Unique)
    if ($uniek.Count -eq 0) { continue }
    $uit.Add((($uniek | ForEach-Object { "[[$_]]" }) -join " $SEP "))
  }

  $nieuwFoot = ($uit -join "`r`n")
  $nieuwFoot = [regex]::Replace($nieuwFoot, '(\r?\n){3,}', "`r`n`r`n")
  $nieuwFoot = $nieuwFoot.TrimEnd() + "`r`n"

  # Blijft er niets over dan de kop? Dan hoort de kop er ook niet te staan.
  # Alle relaties van deze notitie worden al in de lopende tekst uitgelegd -
  # precies het doel van het snoeien. Een lege kop is de ruis die overblijft.
  if (($nieuwFoot -notmatch '\[\[') -and ($nieuwFoot -replace '## Gerelateerd','').Trim().Length -eq 0) {
    $nieuwFoot = ''
  }

  $rapport += [PSCustomObject]@{
    Notitie = $f.Name
    Voor    = ($foot -replace "`r?`n",' | ').Trim()
    Na      = ($nieuwFoot -replace "`r?`n",' | ').Trim()
  }

  if ($Execute) { [IO.File]::WriteAllText($f.FullName, ($body + $nieuwFoot), $Utf8NoBom) }
}

Write-Output "==================================================================="
Write-Output (" FIX-FOOTERS  modus: {0}   beschadigde voetteksten: {1}" -f $(if($Execute){'UITVOEREN'}else{'DRY-RUN'}), $rapport.Count)
Write-Output "==================================================================="
foreach ($r in $rapport) {
  Write-Output ("`n{0}" -f $r.Notitie)
  Write-Output ("  voor: {0}" -f $r.Voor)
  Write-Output ("  na  : {0}" -f $r.Na)
}
if (-not $Execute) { Write-Output ""; Write-Output "DRY-RUN. Draai opnieuw met -Execute." }
exit 0
