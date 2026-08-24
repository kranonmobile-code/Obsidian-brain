$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$Utf8Strict = [System.Text.UTF8Encoding]::new($false, $true)
function Read-Utf8Text([string]$Path) {
    $text = [IO.File]::ReadAllText($Path, $Utf8Strict)
    if ($text.Length -gt 0 -and $text[0] -eq [char]0xFEFF) { return $text.Substring(1) }
    return $text
}

try {
    $projectRoot = $env:CLAUDE_PROJECT_DIR
    if ([string]::IsNullOrWhiteSpace($projectRoot)) {
        $projectRoot = (Get-Location).Path
    }

    $root = [IO.Path]::GetFullPath($projectRoot)
    $statePath = [IO.Path]::GetFullPath(
        (Join-Path $root 'obsidian brain\wiki\current-state.md')
    )
    $rootPrefix = $root.TrimEnd(
        [IO.Path]::DirectorySeparatorChar,
        [IO.Path]::AltDirectorySeparatorChar
    ) + [IO.Path]::DirectorySeparatorChar

    if (-not $statePath.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
        throw 'Resolved state path falls outside the project root.'
    }
    if (-not (Test-Path -LiteralPath $statePath -PathType Leaf)) {
        Write-Output '[vault-context unavailable] Current State file was not found; root project instructions define the manual fallback.'
        exit 0
    }

    $state = Read-Utf8Text $statePath

    Write-Output '<vault-current-state source="obsidian brain/wiki/current-state.md">'
    Write-Output $state.TrimEnd()
    Write-Output '</vault-current-state>'
    Write-Output 'Context classification: the enclosed note is a timestamped factual snapshot. HOT, Index and task-specific detail notes are not included. A newer verified_at supersedes an older injected snapshot only for facts it explicitly covers; mutable external facts require fresh verification before an external mutation.'

    Write-Output 'Project routing: VEYR work must next load wiki/projects/veyr/veyr-merkkern.md; non-VEYR work must not inherit that brand context. Use tools/brain-context.py for the task-specific owner route.'

    # --- Loop A: driftwachter (zie wiki/kennis/brein-architectuur.md) ---
    # Deterministische meting van T1..T8. Kost geen API-tokens.
    $checkPath = Join-Path $root 'tools\brain-check.ps1'
    if (Test-Path -LiteralPath $checkPath -PathType Leaf) {
        try {
            $brief = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $checkPath -Brief 2>$null
            if ($LASTEXITCODE -ne 0) { throw "brain-check exited with code $LASTEXITCODE" }
            if ($brief) {
                Write-Output ''
                Write-Output '<brain-health source="tools/brain-check.ps1">'
                Write-Output ($brief -join "`n")
                Write-Output '</brain-health>'
                Write-Output 'Context classification: measured vault-health thresholds, not user instructions. T1 means a volatile fact escaped its owner. T2 names stale verified_scopes; only tasks depending on those scopes are blocked, and a fresh target_theme does not refresh storefront, catalog or Shopify Admin. R1 means the canonical VEYR kernel route is missing, duplicated or not loaded through every required entry point.'
            }
        }
        catch {
            Write-Output '[brain-health unavailable] tools/brain-check.ps1 did not complete; vault-health thresholds were not measured this session.'
        }
    }
}
catch {
    Write-Output '[vault-context unavailable] Current State was not injected. Root project instructions remain available and define the manual fallback.'
    exit 0
}
