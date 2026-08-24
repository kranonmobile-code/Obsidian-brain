<#
brain-check.ps1 - deterministische gezondheidsmeting van het tweede brein.

Meet T1..T8 uit "obsidian brain/wiki/kennis/brein-architectuur.md".
Kost nul API-tokens: alles is bestandsmeting en regex.

Gebruik:
  powershell -File tools\brain-check.ps1              # volledig rapport
  powershell -File tools\brain-check.ps1 -Brief       # max. 6 regels, voor de SessionStart-hook
  powershell -File tools\brain-check.ps1 -Json        # machineleesbaar

Scope-regel: alleen LEVENDE notities tellen mee voor feitenspreiding.
Levend = wiki/**.md, exclusief archief/ en log.md.
Bronnen (sources/) zijn immutabel en tellen nooit als feitendrager.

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
$repo  = Split-Path -Parent $PSScriptRoot
$vault = Join-Path $repo 'obsidian brain'
$wiki  = Join-Path $vault 'wiki'
$today = Get-Date

if (-not (Test-Path $wiki)) { Write-Error "Vault niet gevonden op $wiki"; exit 2 }

$Utf8Strict = New-Object System.Text.UTF8Encoding($false, $true)
function Read-Utf8Text([string]$Path) {
  $text = [IO.File]::ReadAllText($Path, $Utf8Strict)
  if ($text.Length -gt 0 -and $text[0] -eq [char]0xFEFF) { return $text.Substring(1) }
  return $text
}

$alarms = New-Object System.Collections.Generic.List[object]
function Add-Alarm($t,$sev,$msg,$detail) {
  $alarms.Add([PSCustomObject]@{ T=$t; Sev=$sev; Msg=$msg; Detail=$detail })
}
$encodingErrors = New-Object System.Collections.Generic.List[string]

# ---------------------------------------------------------------- verzamelen
$allMd = Get-ChildItem $vault -Recurse -File -Filter *.md |
         Where-Object { $_.FullName -notlike '*\.obsidian\*' }

$live = $allMd | Where-Object {
  $_.FullName.StartsWith($wiki) -and
  $_.FullName -notlike '*\archief\*' -and
  $_.Name -ne 'log.md'
}
$livePaths = @($live | ForEach-Object { $_.FullName })

$notes = @{}
$noteRecords = New-Object System.Collections.Generic.List[object]
foreach ($f in $allMd) {
  try { $raw = Read-Utf8Text $f.FullName }
  catch {
    $encodingErrors.Add($f.FullName)
    continue
  }
  $name = [IO.Path]::GetFileNameWithoutExtension($f.Name)
  # Link examples in code fences or HTML comments are not graph edges.
  $linkRaw = [regex]::Replace($raw, '(?s)<!--.*?-->', '')
  $linkRaw = [regex]::Replace($linkRaw, '(?ms)^[ \t]*```.*?^[ \t]*```[ \t]*$', '')
  $linkRaw = [regex]::Replace($linkRaw, '(?ms)^[ \t]*~~~.*?^[ \t]*~~~[ \t]*$', '')
  $idx  = $linkRaw.LastIndexOf('## Gerelateerd')
  if ($idx -ge 0) { $body = $linkRaw.Substring(0,$idx); $foot = $linkRaw.Substring($idx) }
  else            { $body = $linkRaw; $foot = '' }
  $record = [PSCustomObject]@{
    Name      = $name
    Path      = $f.FullName
    Modified  = $f.LastWriteTime
    Raw       = $raw
    IsLive    = ($livePaths -contains $f.FullName)
    Tokens    = [int]($raw.Length / 3.6)
    Updated   = [regex]::Match($raw,'(?m)^updated:\s*(\S+)').Groups[1].Value
    Verified  = [regex]::Match($raw,'(?m)^verified_at:\s*(\S+)').Groups[1].Value
    Review    = [regex]::Match($raw,'(?m)^review_after:\s*(\S+)').Groups[1].Value
    # fact_carrier: false = deze notitie CITEERT feiten als bewijs (diagnose,
    # audit, tombstone) in plaats van ze te BEWEREN. Telt niet mee in T1.
    NoFacts   = ([regex]::Match($raw,'(?m)^fact_carrier:\s*false\s*$').Success)
    # lookup: true = naslagwerk dat je selectief opent, niet in het vaste leespad.
    # Zulke notities mogen groot zijn; ze kosten alleen iets als je ze nodig hebt.
    Lookup    = ([regex]::Match($raw,'(?m)^lookup:\s*true\s*$').Success)
    BodyLinks = @([regex]::Matches($body,'\[\[([^\]\|#]+)') | ForEach-Object { $_.Groups[1].Value.Trim() } | Select-Object -Unique)
    FootLinks = @([regex]::Matches($foot,'\[\[([^\]\|#]+)') | ForEach-Object { $_.Groups[1].Value.Trim() } | Select-Object -Unique)
  }
  $noteRecords.Add($record)
  $notes[$name] = $record
}
if ($encodingErrors.Count) {
  Add-Alarm 'ENC' 'HOOG' ("{0} bestand(en) zijn geen geldige UTF-8" -f $encodingErrors.Count) ($encodingErrors -join ', ')
}

# --------------------------------------------- T1 feitenspreiding (drift)
# Een vluchtig feit hoort in precies EEN levende notitie: de eigenaar.
# Elke andere levende notitie die de waarde BEWEERT is een driftkopie.
#
# De meting is regelgebaseerd, niet bestandsgebaseerd, zodat context meetelt:
#   Rx   = het patroon van de waarde zelf (verplicht).
#   Ctx  = optioneel; de regel moet dit OOK bevatten, anders is het een
#          toevallige woordtreffer. Nodig omdat 'Basic'/'Advanced' ook gewone
#          Engelse woorden zijn ("basic tee", "basic outfit"): zonder een
#          plan-/Shopify-context in dezelfde regel is er geen planbewering.
#   Neg  = optioneel; een regel die dit bevat WAARSCHUWT voor de waarde of
#          citeert haar als verboden, in plaats van haar te beweren. De vault
#          MOET over 316L/waterproof kunnen schrijven om te zeggen dat ze niet
#          bewezen zijn (Hard Rule 1); zulke regels zijn geen drift.
# Let op: accenten worden als \uXXXX geschreven zodat dit bestand pure ASCII
# blijft; PowerShell 5.1 leest een script zonder BOM anders als ANSI.
$negClaim = '\b(niet|n\u00ED\u00E9t|geen|nooit|onbewezen|onbevestigd|ongetest|unverified|contradicted|onderbouwd|verboden|claimruimte|weghalen|schrappen)\b'
$ctxPlan  = '(Shopify|\bplan\w*\b|Billing|abonnement|tarief)'
$activeProductRx = '\b28\s*(actieve\s*)?producten\b'
if ($notes.ContainsKey('current-state')) {
  $activeMatch = [regex]::Match($notes['current-state'].Raw, '(?m)^\|\s*\*\*Actieve producten\*\*\s*\|\s*\*\*(\d+)\*\*')
  if ($activeMatch.Success) {
    $activeProductRx = '\b' + [regex]::Escape($activeMatch.Groups[1].Value) + '\s*(actieve\s*)?producten\b'
  }
}

$volatile = @(
  @{ Key='shopify-plan';      Owner='current-state'; Rx='\bAdvanced\b|\bBasic\b'; Ctx=$ctxPlan }
  @{ Key='retourtermijn';     Owner='current-state'; Rx='\b(14|60)[- ]?(dag|dagen|day|days)\b' }
  @{ Key='actieve-producten'; Owner='current-state'; Rx=$activeProductRx }
  @{ Key='theme-ids';         Owner='current-state'; Rx='\b20(1|2)\d{10}\b' }
  @{ Key='materiaalclaim';    Owner='veyr-brand';    Rx='\b316L\b|\bwaterproof\b|\bimplant[- ]grade\b'; Neg=$negClaim }
  @{ Key='social-proof';      Owner='current-state'; Rx='\b1[.,]200\b|\b4[.,]9\s*/\s*5\b' }
  @{ Key='orders';            Owner='current-state'; Rx='#1001' }
)
$t1rows = @()
foreach ($v in $volatile) {
  $hits = @()
  foreach ($n in $notes.Values) {
    if (-not $n.IsLive) { continue }
    if ($n.NoFacts) { continue }
    if ($n.Name -eq $v.Owner) { continue }
    $count = 0
    foreach ($line in ($n.Raw -split "`r?`n")) {
      if ($line -notmatch $v.Rx) { continue }
      if ($v.Ctx -and ($line -notmatch $v.Ctx)) { continue }
      if ($v.Neg -and ($line -match $v.Neg))    { continue }
      $count += ([regex]::Matches($line, $v.Rx, 'IgnoreCase')).Count
    }
    if ($count -gt 0) { $hits += ('{0}({1})' -f $n.Name, $count) }
  }
  $t1rows += [PSCustomObject]@{ Feit=$v.Key; Eigenaar=$v.Owner; Kopieen=$hits.Count; Waar=($hits -join ', ') }
  if ($hits.Count -gt 0) {
    Add-Alarm 'T1' 'HOOG' ("{0}: {1} driftkopie(en) buiten {2}" -f $v.Key, $hits.Count, $v.Owner) ($hits -join ', ')
  }
}

# ------------------------------------------------ T2 scoped freshness current-state
# verified_at is only the newest measurement anywhere in Current State. External
# mutations must use the timestamp of the scope they actually depend on.
$cs = $notes['current-state']
$t2 = $null
$scopeRows = @()
$staleScopes = @()
$missingScopes = @()
$invalidScopes = @()
$futureScopes = @()
$globalTimestampProblem = $null
$futureToleranceHours = 0
$nowUtc = [datetimeoffset]::UtcNow
$style = [Globalization.DateTimeStyles]::AssumeUniversal -bor [Globalization.DateTimeStyles]::AdjustToUniversal
$dateRx = '^\d{4}-\d{2}-\d{2}$'
$fullTimestampRx = '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,7})?)?(?:Z|[+-]\d{2}:\d{2})$'

function Read-VerificationStamp([string]$Value) {
  if ($Value -match $dateRx) {
    $date = [datetime]::MinValue
    if (-not [datetime]::TryParseExact($Value, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None, [ref]$date)) {
      return [PSCustomObject]@{ State='invalid'; AgeHours=$null }
    }
    $age = [math]::Round(($today.Date - $date.Date).TotalHours, 1)
    $state = if ($date.Date -gt $today.Date) { 'future' } else { 'valid' }
    return [PSCustomObject]@{ State=$state; AgeHours=$age }
  }
  if ($Value -match $fullTimestampRx) {
    $stamp = [datetimeoffset]::MinValue
    if ([datetimeoffset]::TryParse($Value, [Globalization.CultureInfo]::InvariantCulture, $style, [ref]$stamp)) {
      $age = [math]::Round(($nowUtc - $stamp).TotalHours, 1)
      $state = if ($age -lt -$futureToleranceHours) { 'future' } else { 'valid' }
      return [PSCustomObject]@{ State=$state; AgeHours=$age }
    }
  }
  return [PSCustomObject]@{ State='invalid'; AgeHours=$null }
}
$scopeLimits = [ordered]@{
  target_theme      = 72
  installed_apps    = 72
  shopify_admin     = 72
  public_storefront = 72
  catalog           = 72
  policies          = 72
  discounts         = 72
  channel_publication = 72
}
$requestedScopes = @($Scope | Where-Object { $null -ne $_ -and $_.Trim() } | ForEach-Object { $_.Trim() })

if ($cs -and $cs.Verified) {
  $globalStamp = Read-VerificationStamp $cs.Verified
  $t2 = $globalStamp.AgeHours
  if ($globalStamp.State -ne 'valid') { $globalTimestampProblem = $globalStamp.State }
} elseif ($cs) {
  $globalTimestampProblem = 'missing'
}
if ($globalTimestampProblem) {
  Add-Alarm 'T2' 'HOOG' ("current-state verified_at is {0}" -f $globalTimestampProblem) ("verified_at={0}" -f $cs.Verified)
}

$scopeValues = @{}
if ($cs) {
  $front = [regex]::Match($cs.Raw, '\A(?:\uFEFF)?---\r?\n(?<fm>.*?)\r?\n---(?:\r?\n|$)', 'Singleline')
  if ($front.Success) {
    $block = [regex]::Match($front.Groups['fm'].Value, '(?ms)^verified_scopes:\s*\r?\n(?<rows>(?:^ {2}[A-Za-z0-9_-]+:\s*[^\r\n]*\r?\n?)+)')
    if ($block.Success) {
      foreach ($m in [regex]::Matches($block.Groups['rows'].Value, '(?m)^ {2}(?<name>[A-Za-z0-9_-]+):\s*(?<value>\S+)\s*$')) {
        $scopeValues[$m.Groups['name'].Value] = $m.Groups['value'].Value
      }
    }
  }
}

foreach ($scopeName in $scopeLimits.Keys) {
  if (-not $scopeValues.ContainsKey($scopeName)) {
    $missingScopes += $scopeName
    $scopeRows += [PSCustomObject]@{ Scope=$scopeName; Value=$null; AgeHours=$null; LimitHours=$scopeLimits[$scopeName]; State='missing' }
    continue
  }
  $value = $scopeValues[$scopeName]
  $parsed = Read-VerificationStamp $value
  if ($parsed.State -eq 'invalid') {
    $invalidScopes += $scopeName
    $scopeRows += [PSCustomObject]@{ Scope=$scopeName; Value=$value; AgeHours=$null; LimitHours=$scopeLimits[$scopeName]; State='invalid' }
    continue
  }
  $age = $parsed.AgeHours
  $state = if ($parsed.State -eq 'future') { 'future' } elseif ($age -gt $scopeLimits[$scopeName]) { 'stale' } else { 'fresh' }
  if ($state -eq 'future') { $futureScopes += $scopeName }
  if ($state -eq 'stale') { $staleScopes += $scopeName }
  $scopeRows += [PSCustomObject]@{ Scope=$scopeName; Value=$value; AgeHours=$age; LimitHours=$scopeLimits[$scopeName]; State=$state }
}

$scopeProblems = @($staleScopes + $missingScopes + $invalidScopes + $futureScopes | Select-Object -Unique)
if ($scopeProblems.Count) {
  $requestedProblem = @($scopeProblems | Where-Object { $requestedScopes -contains $_ })
  $structuralProblem = @($missingScopes + $invalidScopes + $futureScopes | Select-Object -Unique)
  $severity = if ($requestedProblem.Count -or $structuralProblem.Count) { 'HOOG' } else { 'MIDDEL' }
  $msg = if ($structuralProblem.Count) {
    'verified_scope ontbreekt, is ongeldig of ligt in de toekomst: ' + ($structuralProblem -join ', ')
  } elseif ($requestedProblem.Count) {
    'gevraagde verified_scope is stale, ontbreekt of is ongeldig: ' + ($requestedProblem -join ', ')
  } else {
    'verified_scopes vragen herverificatie: ' + ($scopeProblems -join ', ')
  }
  Add-Alarm 'T2' $severity $msg (($scopeRows | Where-Object { $_.State -ne 'fresh' } | ForEach-Object { "$($_.Scope)=$($_.State) age=$($_.AgeHours)h" }) -join ', ')
}

# ---------------------------------------------------- T3 review_after over
$t3 = @()
foreach ($n in $notes.Values) {
  if (-not $n.IsLive -or -not $n.Review) { continue }
  $rd = [datetime]::MinValue
  if ([datetime]::TryParse($n.Review, [ref]$rd) -and $rd -lt $today.Date) {
    $t3 += [PSCustomObject]@{ Notitie=$n.Name; ReviewAfter=$n.Review; DagenOver=($today.Date - $rd).Days }
  }
}
if ($t3.Count) {
  Add-Alarm 'T3' 'MIDDEL' ("{0} notitie(s) over reviewdatum heen" -f $t3.Count) (($t3 | ForEach-Object { "$($_.Notitie) +$($_.DagenOver)d" }) -join ', ')
}

# ---------------------------------------------------- T4 voettekst-edges
$eb = ($notes.Values | Where-Object { $_.IsLive } | ForEach-Object { $_.BodyLinks.Count } | Measure-Object -Sum).Sum
$ef = ($notes.Values | Where-Object { $_.IsLive } | ForEach-Object { $_.FootLinks.Count } | Measure-Object -Sum).Sum
$footPct = if (($eb + $ef) -gt 0) { [math]::Round(100 * $ef / ($eb + $ef), 1) } else { 0 }
if ($footPct -gt 20) {
  Add-Alarm 'T4' 'MIDDEL' ("{0}% van de edges is ceremonieel (grens 20%)" -f $footPct) ("body $eb / voettekst $ef")
}

# ---------------------------------------------------------- T5 logomvang
$logFile = Join-Path $wiki 'log.md'
$t5kb = 0; $t5avg = 0; $t5n = 0
$logRaw = ''
if (Test-Path $logFile) {
  $logRaw = [IO.File]::ReadAllText($logFile, [Text.Encoding]::UTF8)
  $t5kb = [math]::Round((Get-Item $logFile).Length / 1KB, 1)
  $t5n  = ([regex]::Matches($logRaw, '(?m)^## \[\d{4}-\d{2}-\d{2}\]')).Count
  if ($t5n) { $t5avg = [math]::Round($logRaw.Length / $t5n, 0) }
  if ($t5kb -gt 40) {
    Add-Alarm 'T5' 'MIDDEL' ("log.md is {0} KB (grens 40); comprimeren" -f $t5kb) ("$t5n entries, gem. $t5avg tekens")
  } elseif ($t5avg -gt 600) {
    Add-Alarm 'T5' 'LAAG' ("log-entries gem. {0} tekens (grens 600)" -f $t5avg) ''
  }
}

# ------------------------------------------------------- T6 notitiegrootte
# T6 meet wat het VASTE LEESPAD kost, niet wat er groot is. Een naslagwerk dat
# je selectief opent (lookup: true) mag groot zijn; een notitie die je elke
# sessie opent, mag dat niet. Die twee door elkaar halen maakte het alarm ruis.
$t6 = @($notes.Values | Where-Object { $_.IsLive -and -not $_.Lookup -and $_.Tokens -gt 4000 } | Sort-Object Tokens -Descending)
$t6lk = @($notes.Values | Where-Object { $_.IsLive -and $_.Lookup -and $_.Tokens -gt 4000 } | Sort-Object Tokens -Descending)
if ($t6.Count) {
  Add-Alarm 'T6' 'LAAG' ("{0} notitie(s) in het vaste leespad boven 4.000 tokens" -f $t6.Count) (($t6 | ForEach-Object { "$($_.Name) $($_.Tokens)" }) -join ', ')
}

# ----------------------------------------------------- T7 ontbrekend updated
$t7 = @($notes.Values | Where-Object { $_.IsLive -and -not $_.Updated } | Sort-Object Name)
if ($t7.Count) {
  Add-Alarm 'T7' 'MIDDEL' ("{0} levende notitie(s) zonder updated:, dus niet citeerbaar als feitenbron" -f $t7.Count) (($t7.Name) -join ', ')
}
$t7Temporal = @()
foreach ($n in ($notes.Values | Where-Object { $_.IsLive })) {
  if ($n.Updated) {
    $updatedDate = [datetime]::MinValue
    $validUpdated = $n.Updated -match $dateRx -and [datetime]::TryParseExact(
      $n.Updated,
      'yyyy-MM-dd',
      [Globalization.CultureInfo]::InvariantCulture,
      [Globalization.DateTimeStyles]::None,
      [ref]$updatedDate
    )
    if (-not $validUpdated) {
      $t7Temporal += "$($n.Name):updated=invalid"
    } elseif ($updatedDate.Date -gt $today.Date) {
      $t7Temporal += "$($n.Name):updated=future"
    }
  }
  if ($n.Verified) {
    $verifiedStamp = Read-VerificationStamp $n.Verified
    if ($verifiedStamp.State -ne 'valid') {
      $t7Temporal += "$($n.Name):verified_at=$($verifiedStamp.State)"
    }
  }
}
if ($t7Temporal.Count) {
  Add-Alarm 'T7' 'HOOG' ("{0} ongeldige of toekomstige metadatawaarde(n)" -f $t7Temporal.Count) ($t7Temporal -join ', ')
}

# ------------------------------------------------ T8 wezen + kapotte links
$inBody = @{}
foreach ($n in ($notes.Values | Where-Object { $_.IsLive })) {
  foreach ($l in $n.BodyLinks) { if (-not $inBody.ContainsKey($l)) { $inBody[$l] = 0 }; $inBody[$l]++ }
}
$t8 = @($notes.Values | Where-Object {
  $_.IsLive -and
  -not $inBody.ContainsKey($_.Name) -and
  (($today - $_.Modified).TotalDays -gt 30)
} | Sort-Object Name)
if ($t8.Count) {
  Add-Alarm 'T8' 'LAAG' ("{0} levende notitie(s) zonder inkomende body-link en >30 dagen ongebruikt" -f $t8.Count) (($t8.Name) -join ', ')
}

# ------------------------------------------------ R1 canonical VEYR route
$routeIssues = New-Object System.Collections.Generic.List[string]
$kernelPath = Join-Path $wiki 'projects\veyr\veyr-merkkern.md'
if (-not (Test-Path -LiteralPath $kernelPath -PathType Leaf)) {
  $routeIssues.Add('canonical kernel missing')
} else {
  try { $kernelRaw = Read-Utf8Text $kernelPath }
  catch { $kernelRaw = ''; $routeIssues.Add('canonical kernel is not valid UTF-8') }
  if ($kernelRaw -notmatch '(?m)^knowledge_id:\s*veyr-brand-core\s*$') { $routeIssues.Add('knowledge_id is not veyr-brand-core') }
  if ($kernelRaw -notmatch '(?m)^updated:\s*\S+') { $routeIssues.Add('updated is missing') }
  $statusMatch = [regex]::Match($kernelRaw, '(?m)^status:\s*(\S+)')
  $lifecycle = @('idee','voorstel','beslist','in-draft','gepubliceerd','live-geverifieerd','vervangen')
  if (-not $statusMatch.Success -or $lifecycle -notcontains $statusMatch.Groups[1].Value) { $routeIssues.Add('status is missing or outside lifecycle') }
  if ($kernelRaw -notmatch '(?m)^\s+-\s+central-belief\s*$') { $routeIssues.Add('authority_for central-belief missing') }
  if ($kernelRaw -notmatch '(?m)^\s+-\s+intended-feeling\s*$') { $routeIssues.Add('authority_for intended-feeling missing') }
  $kernelTokens = [int]($kernelRaw.Length / 3.6)
  if ($kernelTokens -gt 2000) { Add-Alarm 'R1' 'MIDDEL' ("VEYR kernel is {0} tokens (grens 2000)" -f $kernelTokens) $kernelPath }
}

foreach ($n in $notes.Values) {
  if (-not $n.IsLive -or $n.Path -eq $kernelPath) { continue }
  $authorityBlock = [regex]::Match($n.Raw, '(?ms)^authority_for:\s*\r?\n(?<rows>(?:^ {2}-\s*[^\r\n]+\r?\n?)+)')
  if ($authorityBlock.Success -and $authorityBlock.Groups['rows'].Value -match '(?m)^\s+-\s+(central-belief|intended-feeling)\s*$') {
    $routeIssues.Add('duplicate central authority in ' + $n.Name)
  }
}

$routeFiles = [ordered]@{
  'AGENTS.md' = (Join-Path $repo 'AGENTS.md')
  'CLAUDE.md' = (Join-Path $repo 'CLAUDE.md')
  'index.md' = (Join-Path $wiki 'index.md')
  'veyr.md' = (Join-Path $wiki 'projects\veyr\veyr.md')
  'load-vault-context.ps1' = (Join-Path $repo '.claude\hooks\load-vault-context.ps1')
}
foreach ($label in $routeFiles.Keys) {
  $path = $routeFiles[$label]
  if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { $routeIssues.Add("route file missing: $label"); continue }
  try { $routeRaw = Read-Utf8Text $path }
  catch { $routeIssues.Add("route file invalid UTF-8: $label"); continue }
  if ($routeRaw -notmatch 'veyr-merkkern') { $routeIssues.Add("kernel route missing in $label") }
  if ($label -eq 'load-vault-context.ps1' -and $routeRaw -notmatch 'Project routing: VEYR work must next load') {
    $routeIssues.Add('conditional hook route missing')
  }
}
if ($routeIssues.Count) {
  Add-Alarm 'R1' 'HOOG' ("VEYR canonical route has {0} issue(s)" -f $routeIssues.Count) ($routeIssues -join ', ')
}

# ------------------------------------------------ T10 analyse-overschot
# Waarom deze drempel bestaat: op 18-08 bleek dat een hele werkdag alleen
# 'verify' en 'fix' opleverde en geen enkele 'build'. Meten, ordenen en
# documenteren voelen productief maar leveren de klant niets. Deze drempel
# maakt dat zichtbaar. Grens: drie opeenvolgende logregels zonder
# een enkele 'build' is een volle werkdag zonder output. Dat is de grens.
$t10 = $null
if (Test-Path $logFile) {
  $types = @([regex]::Matches($logRaw, '(?m)^## \[\d{4}-\d{2}-\d{2}\]\s*(\w+)') |
             ForEach-Object { $_.Groups[1].Value.ToLower() })
  if ($types.Count -ge 4) {
    $laatste = @($types | Select-Object -Last 3)
    $builds  = @($laatste | Where-Object { $_ -eq 'build' }).Count
    $t10 = "$builds/$($laatste.Count)"
    if ($builds -eq 0) {
      Add-Alarm 'T10' 'MIDDEL' ("analyse-overschot: geen enkele 'build' in de laatste {0} logregels" -f $laatste.Count) ('reeks: ' + ($laatste -join ', ') + ' -- meten en documenteren voelt productief maar levert de klant niets')
    }
  }
}

# ------------------------------------------- T9 onderhoudsronde achterstallig
# De loops B/C/E horen bij sessiegrenzen, niet bij een klok: een brein dat
# niemand gebruikt, drift niet. Daarom geen geplande taak maar een stempel.
$stamp = Join-Path $PSScriptRoot '.last-loops'
$t9 = $null
if (Test-Path $stamp) {
  $t9 = [math]::Round(($today - (Get-Item $stamp).LastWriteTime).TotalDays, 1)
} else {
  $t9 = 999
}
if ($t9 -gt 7) {
  $tekst = if ($t9 -ge 999) { 'nog nooit gedraaid' } else { "$t9 dagen geleden" }
  Add-Alarm 'T9' 'LAAG' ("onderhoudsronde $tekst; draai tools\brain-loops.ps1") 'loops B (compressor), C (benutting), E (linksnoeier)'
}

$noteTargetRows = @($allMd | ForEach-Object {
  $rel = $_.FullName.Substring($vault.Length).TrimStart([char[]]'\/').Replace('\','/')
  [PSCustomObject]@{
    RelNoExt = $rel.Substring(0, $rel.Length - 3)
    Base = [IO.Path]::GetFileNameWithoutExtension($_.Name)
  }
})
$fileTargetRows = @(Get-ChildItem $vault -Recurse -File | ForEach-Object {
  [PSCustomObject]@{
    Rel = $_.FullName.Substring($vault.Length).TrimStart([char[]]'\/').Replace('\','/')
    Base = $_.Name
  }
})

function Resolve-WikiLink([string]$Target) {
  $normalized = $Target.Trim().Replace('\','/').TrimStart('/')
  $extension = [IO.Path]::GetExtension($normalized)
  $isFileTarget = $extension -and $extension.ToLowerInvariant() -ne '.md'
  if ($isFileTarget) {
    if ($normalized.Contains('/')) {
      $matches = @($fileTargetRows | Where-Object { $_.Rel -ceq $normalized })
    } else {
      $matches = @($fileTargetRows | Where-Object { $_.Base -ceq $normalized })
    }
  } else {
    if ($normalized.EndsWith('.md', [StringComparison]::OrdinalIgnoreCase)) {
      $normalized = $normalized.Substring(0, $normalized.Length - 3)
    }
    if ($normalized.Contains('/')) {
      $matches = @($noteTargetRows | Where-Object { $_.RelNoExt -ceq $normalized })
      if (-not $matches.Count -and -not $normalized.StartsWith('wiki/', [StringComparison]::Ordinal)) {
        $withWiki = 'wiki/' + $normalized
        $matches = @($noteTargetRows | Where-Object { $_.RelNoExt -ceq $withWiki })
      }
    } else {
      $matches = @($noteTargetRows | Where-Object { $_.Base -ceq $normalized })
    }
  }
  if ($matches.Count -eq 1) { return 'ok' }
  if ($matches.Count -gt 1) { return 'ambiguous' }
  return 'missing'
}

$brokenLive = @()
$brokenOther = @()
$seenBroken = New-Object 'System.Collections.Generic.HashSet[string]' ([StringComparer]::Ordinal)
foreach ($n in $noteRecords) {
  foreach ($l in (@($n.BodyLinks) + @($n.FootLinks))) {
    $state = Resolve-WikiLink $l
    $key = $n.Path + '|' + $l
    if ($state -ne 'ok' -and $seenBroken.Add($key)) {
      $row = [PSCustomObject]@{ Van = $n.Name; Mist = $l; State = $state }
      if ($n.IsLive) { $brokenLive += $row } else { $brokenOther += $row }
    }
  }
}
if ($brokenLive.Count) {
  Add-Alarm 'LINK' 'HOOG' ("{0} ontbrekende of ambigue wikilink(s) vanuit levende notities" -f $brokenLive.Count) (($brokenLive | ForEach-Object { "$($_.Van)>$($_.Mist)[$($_.State)]" }) -join ', ')
}
if ($brokenOther.Count) {
  Add-Alarm 'LINK' 'MIDDEL' ("{0} ontbrekende of ambigue wikilink(s) vanuit bron/archief" -f $brokenOther.Count) (($brokenOther | ForEach-Object { "$($_.Van)>$($_.Mist)[$($_.State)]" }) -join ', ')
}

# ------------------------------------------------------------------ output
$sevOrder = @{ 'HOOG' = 0; 'MIDDEL' = 1; 'LAAG' = 2 }
$sorted = @($alarms | Sort-Object { $sevOrder[$_.Sev] }, T)

if ($Json) {
  [PSCustomObject]@{
    measured_on  = $today.ToString('s')
    live_notes   = $live.Count
    total_notes  = $noteRecords.Count
    foot_pct     = $footPct
    log_kb       = $t5kb
    cs_age_hours = $t2
    scope_freshness = $scopeRows
    stale_scopes = $staleScopes
    missing_scopes = $missingScopes
    invalid_scope_timestamps = $invalidScopes
    future_scope_timestamps = $futureScopes
    route_ok = ($routeIssues.Count -eq 0)
    route_issues = @($routeIssues)
    alarms       = $sorted
  } | ConvertTo-Json -Depth 4
  exit 0
}

if ($Brief) {
  if ($sorted.Count -eq 0) { Write-Output "brain-check: schoon ($($live.Count) levende notities)"; exit 0 }
  $hoog = @($sorted | Where-Object { $_.Sev -eq 'HOOG' })
  Write-Output ("brain-check {0}: {1} alarm(en), {2} hoog" -f $today.ToString('yyyy-MM-dd'), $sorted.Count, $hoog.Count)
  foreach ($a in ($sorted | Select-Object -First 5)) { Write-Output ("  [{0}/{1}] {2}" -f $a.T, $a.Sev, $a.Msg) }
  if ($sorted.Count -gt 5) { Write-Output ("  ... +{0} meer; draai tools\brain-check.ps1 voor het volledige rapport" -f ($sorted.Count - 5)) }
  exit 0
}

Write-Output "==================================================================="
Write-Output (" BRAIN-CHECK  {0}" -f $today.ToString('yyyy-MM-dd HH:mm'))
Write-Output ("  levende notities: {0}   totaal in vault: {1}" -f $live.Count, $noteRecords.Count)
Write-Output ("  graph: {0} body-edges + {1} voettekst-edges = {2}% ceremonieel" -f $eb, $ef, $footPct)
Write-Output ("  log.md: {0} KB, {1} entries, gem. {2} tekens" -f $t5kb, $t5n, $t5avg)
if ($null -ne $t2) { Write-Output ("  current-state verified_at: {0} u oud" -f $t2) }
if ($scopeRows.Count) { Write-Output ("  verified scopes: {0}" -f (($scopeRows | ForEach-Object { "$($_.Scope)=$($_.State)" }) -join ', ')) }
Write-Output "==================================================================="
Write-Output ""
Write-Output "--- ALARMEN ---"
if ($sorted.Count -eq 0) { Write-Output "  geen" }
foreach ($a in $sorted) {
  Write-Output ("[{0}/{1}] {2}" -f $a.T, $a.Sev, $a.Msg)
  if ($a.Detail) { Write-Output ("        {0}" -f $a.Detail) }
}
Write-Output ""
Write-Output "--- T1 FEITENSPREIDING (0 kopieen = gezond) ---"
$t1rows | Sort-Object Kopieen -Descending | Format-Table -AutoSize -Wrap | Out-String -Width 160 | Write-Output
if ($scopeRows.Count) {
  Write-Output "--- T2 VERIFIED SCOPES ---"
  $scopeRows | Format-Table -AutoSize | Out-String -Width 120 | Write-Output
}
if ($t3.Count) {
  Write-Output "--- T3 REVIEW VERSTREKEN ---"
  $t3 | Format-Table -AutoSize | Out-String -Width 100 | Write-Output
}
if ($t6lk.Count) {
  Write-Output "--- naslagwerken (lookup: true, groot mag) ---"
  $t6lk | Select-Object Name, Tokens | Format-Table -AutoSize | Out-String -Width 100 | Write-Output
}
if ($t6.Count) {
  Write-Output "--- T6 TE GROOT VOOR HET VASTE LEESPAD ---"
  $t6 | Select-Object Name, Tokens | Format-Table -AutoSize | Out-String -Width 100 | Write-Output
}
exit 0
