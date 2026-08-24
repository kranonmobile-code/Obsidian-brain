<#
split-log.ps1 - rotate verbose log entries without losing history.

The active log keeps every original header plus a pointer. Full text moves to a
new, immutable part archive. Existing archives are never overwritten. Writes are
UTF-8 without BOM and the active log is replaced atomically with a recoverable
backup after validation.

Usage:
  powershell -File tools\split-log.ps1
  powershell -File tools\split-log.ps1 -Execute

This source is intentionally pure ASCII for Windows PowerShell 5.1.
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
$repo    = Split-Path -Parent $PSScriptRoot
$vault   = Join-Path $repo 'obsidian brain'
$wiki    = Join-Path $vault 'wiki'
$logFile = Join-Path $wiki 'log.md'
$archief = Join-Path $vault 'archief'
$today   = Get-Date

if (-not (Test-Path -LiteralPath $logFile -PathType Leaf)) { Write-Error 'log.md niet gevonden'; exit 2 }
if ($TargetKB -lt 10) { Write-Error 'TargetKB moet minstens 10 zijn'; exit 2 }

$Utf8Strict = New-Object Text.UTF8Encoding($false, $true)
$Utf8NoBom  = New-Object Text.UTF8Encoding($false)
function Read-Utf8([string]$Path) {
  $text = [IO.File]::ReadAllText($Path, $Utf8Strict)
  if ($text.Length -gt 0 -and $text[0] -eq [char]0xFEFF) { return $text.Substring(1) }
  return $text
}
function Write-NewUtf8([string]$Path, [string]$Text) {
  $bytes = $Utf8NoBom.GetBytes($Text)
  $stream = New-Object IO.FileStream($Path, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
  try { $stream.Write($bytes, 0, $bytes.Length) } finally { $stream.Dispose() }
}
function Unique-PartPath([string]$Month) {
  $part = 1
  while ($true) {
    $suffix = if ($part -eq 1) { '' } else { "-part$part" }
    $candidate = Join-Path $archief ("log-detail-$Month$suffix.md")
    if (-not (Test-Path -LiteralPath $candidate)) { return $candidate }
    $part++
  }
}
function Unique-BackupPath {
  $stamp = (Get-Date).ToString('yyyyMMdd-HHmmss')
  $n = 1
  while ($true) {
    $suffix = if ($n -eq 1) { '' } else { "-$n" }
    $candidate = Join-Path $archief ("log-pre-rotation-$stamp$suffix.bak")
    if (-not (Test-Path -LiteralPath $candidate)) { return $candidate }
    $n++
  }
}

$initialHash = (Get-FileHash -LiteralPath $logFile -Algorithm SHA256).Hash
$raw = Read-Utf8 $logFile
$entryMatches = [regex]::Matches($raw, '(?m)^## \[(\d{4}-\d{2}-\d{2})\]([^\r\n]*)')
if ($entryMatches.Count -eq 0) { Write-Error 'geen logentries herkend'; exit 2 }
$preamble = $raw.Substring(0, $entryMatches[0].Index)

$entries = @()
for ($i = 0; $i -lt $entryMatches.Count; $i++) {
  $start = $entryMatches[$i].Index
  $end = if ($i + 1 -lt $entryMatches.Count) { $entryMatches[$i + 1].Index } else { $raw.Length }
  $full = $raw.Substring($start, $end - $start)
  $date = [datetime]::MinValue
  [void][datetime]::TryParse($entryMatches[$i].Groups[1].Value, [ref]$date)
  $entries += [PSCustomObject]@{
    Index = $i
    Datum = $entryMatches[$i].Groups[1].Value
    Maand = $entryMatches[$i].Groups[1].Value.Substring(0, 7)
    Kop = $entryMatches[$i].Value.TrimEnd()
    Volledig = $full
    Tekens = $full.Length
    Ouderdom = ($today.Date - $date.Date).Days
    IsPointer = ($full -match 'Volledige tekst:\s*\[\[log-detail-')
    Splits = $false
    DoelStem = $null
  }
}

$selected = @(
  foreach ($entry in $entries) {
    if ($entry.IsPointer) { continue }
    if ($entry.Tekens -le $MinTekens) { continue }
    if ($KeepCurrentDay -and $entry.Ouderdom -le $MinDagen) { continue }
    if (-not $KeepCurrentDay -and $entry.Ouderdom -lt $MinDagen) { continue }
    $entry
  }
) | Sort-Object Index
foreach ($entry in $selected) { $entry.Splits = $true }
if (-not $selected.Count) {
  $nonPointers = @($entries | Where-Object { -not $_.IsPointer }).Count
  $longEntries = @($entries | Where-Object { $_.Tekens -gt $MinTekens }).Count
  Write-Output ("Geen veilige rotatiekandidaten gevonden. entries={0}; nonPointers={1}; long={2}; keepToday={3}; minDays={4}" -f $entries.Count, $nonPointers, $longEntries, $KeepCurrentDay, $MinDagen)
  exit 0
}

if (-not (Test-Path -LiteralPath $archief) -and $Execute) {
  New-Item -ItemType Directory -Path $archief | Out-Null
}

$targetByMonth = @{}
foreach ($group in ($selected | Group-Object Maand)) {
  $target = Unique-PartPath $group.Name
  $targetByMonth[$group.Name] = $target
  $stem = [IO.Path]::GetFileNameWithoutExtension($target)
  foreach ($entry in $group.Group) { $entry.DoelStem = $stem }
}

$archiveTexts = @{}
foreach ($group in ($selected | Group-Object Maand)) {
  $target = $targetByMonth[$group.Name]
  $stem = [IO.Path]::GetFileNameWithoutExtension($target)
  $header = @(
    '---'
    'tags: [archief, log-detail]'
    'project_id: serhat-second-brain'
    ("knowledge_id: " + $stem)
    'type: log-detail'
    'status: historical'
    'fact_carrier: false'
    'lookup: true'
    ("updated: " + $today.ToString('yyyy-MM-dd'))
    '---'
    ''
    ("# Logdetail " + $group.Name + ' - ' + $stem)
    ''
    '> [!info] Immutable detail archive. The active [[log]] keeps every original header and points here.'
    ''
    '---'
    ''
  ) -join "`r`n"
  $body = ($group.Group | Sort-Object Index | ForEach-Object { $_.Volledig.TrimEnd() }) -join "`r`n`r`n"
  $archiveTexts[$target] = $header + $body + "`r`n"
}

$builder = New-Object Text.StringBuilder
[void]$builder.Append($preamble.TrimEnd())
[void]$builder.Append("`r`n`r`n")
foreach ($entry in ($entries | Sort-Object Index)) {
  if ($entry.Splits) {
    [void]$builder.Append(("{0}`r`n`r`nVolledige tekst: [[{1}]]`r`n`r`n" -f $entry.Kop, $entry.DoelStem))
  } else {
    [void]$builder.Append($entry.Volledig.TrimEnd())
    [void]$builder.Append("`r`n`r`n")
  }
}
$newLog = $builder.ToString().TrimEnd() + "`r`n"
$projectedBytes = $Utf8NoBom.GetByteCount($newLog)
$newCount = ([regex]::Matches($newLog, '(?m)^## \[\d{4}-\d{2}-\d{2}\]')).Count
if ($newCount -ne $entries.Count) { Write-Error 'entry count changed during projection'; exit 3 }
foreach ($entry in $selected) {
  $target = $targetByMonth[$entry.Maand]
  if (-not $archiveTexts[$target].Contains($entry.Volledig.TrimEnd())) { Write-Error "archive projection mist entry $($entry.Index)"; exit 3 }
  if ($newLog -notmatch [regex]::Escape("Volledige tekst: [[$($entry.DoelStem)]]")) { Write-Error "pointer projection mist entry $($entry.Index)"; exit 3 }
}

Write-Output '==================================================================='
Write-Output (" SPLIT-LOG  {0}" -f $today.ToString('yyyy-MM-dd HH:mm'))
Write-Output ("  modus: {0}" -f $(if ($Execute) { 'UITVOEREN' } else { 'DRY-RUN' }))
Write-Output ("  voor: {0} KB, {1} entries" -f [math]::Round((Get-Item $logFile).Length / 1KB, 1), $entries.Count)
Write-Output ("  selectie: {0} lange, niet-gesplitste entries" -f $selected.Count)
Write-Output ("  projectie: {0} KB, {1} entries; target <= {2} KB" -f [math]::Round($projectedBytes / 1KB, 1), $newCount, $TargetKB)
Write-Output '==================================================================='
foreach ($target in $archiveTexts.Keys) {
  $count = @($selected | Where-Object { $targetByMonth[$_.Maand] -eq $target }).Count
  Write-Output ("  nieuw archief: {0} ({1} entries)" -f $target, $count)
}

if ($projectedBytes -gt ($TargetKB * 1KB)) { Write-Error 'Projectie blijft boven TargetKB; verruim de veilige selectie expliciet.'; exit 3 }
if (-not $Execute) { Write-Output 'DRY-RUN. Draai opnieuw met -Execute.'; exit 0 }

$currentHash = (Get-FileHash -LiteralPath $logFile -Algorithm SHA256).Hash
if ($currentHash -ne $initialHash) { Write-Error 'log.md veranderde na preflight; afgebroken wegens andere writer'; exit 4 }

foreach ($target in $archiveTexts.Keys) { Write-NewUtf8 $target $archiveTexts[$target] }

$tempLog = Join-Path $wiki ('.log-rotation-' + [guid]::NewGuid().ToString('N') + '.tmp')
[IO.File]::WriteAllText($tempLog, $newLog, $Utf8NoBom)
$tempCheck = Read-Utf8 $tempLog
$tempCount = ([regex]::Matches($tempCheck, '(?m)^## \[\d{4}-\d{2}-\d{2}\]')).Count
if ($tempCount -ne $entries.Count -or $Utf8NoBom.GetByteCount($tempCheck) -gt ($TargetKB * 1KB)) {
  Write-Error 'temp-log validatie faalde; originele log is niet vervangen'
  exit 4
}

$backup = Unique-BackupPath
[IO.File]::Replace($tempLog, $logFile, $backup, $true)
$final = Read-Utf8 $logFile
$finalCount = ([regex]::Matches($final, '(?m)^## \[\d{4}-\d{2}-\d{2}\]')).Count
if ($finalCount -ne $entries.Count) { Write-Error "post-commit entry count fout; herstelbaar via $backup"; exit 5 }

Write-Output ("backup: {0}" -f $backup)
Write-Output ("log.md nu: {0} KB, {1} entries, UTF-8 zonder BOM" -f [math]::Round((Get-Item $logFile).Length / 1KB, 1), $finalCount)
Write-Output 'Controleer met python tools/brain-check.py en tools/brain-loops.ps1 -Loop B.'
exit 0
