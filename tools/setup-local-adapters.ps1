[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$portableSkill = [IO.Path]::GetFullPath((Join-Path $repoRoot '.agents\skills\open-edit'))
$claudeSkillRoot = [IO.Path]::GetFullPath((Join-Path $repoRoot '.claude\skills'))
$claudeLink = [IO.Path]::GetFullPath((Join-Path $claudeSkillRoot 'open-edit'))

if (-not (Test-Path -LiteralPath $portableSkill -PathType Container)) {
    throw "Portable skill source is missing: $portableSkill"
}

if (Test-Path -LiteralPath $claudeLink) {
    $existing = Get-Item -LiteralPath $claudeLink -Force
    $targets = @($existing.Target) | ForEach-Object {
        if ($_ -and [IO.Path]::IsPathRooted($_)) {
            [IO.Path]::GetFullPath($_)
        }
        elseif ($_) {
            [IO.Path]::GetFullPath((Join-Path $existing.Parent.FullName $_))
        }
    }
    if ($existing.Attributes.HasFlag([IO.FileAttributes]::ReparsePoint) -and
        $targets -contains $portableSkill) {
        Write-Output 'Claude skill adapter is already correct.'
        exit 0
    }
    throw "Refusing to replace an existing non-matching path: $claudeLink"
}

New-Item -ItemType Directory -Path $claudeSkillRoot -Force | Out-Null
$linkType = if ($IsWindows -or $env:OS -eq 'Windows_NT') { 'Junction' } else { 'SymbolicLink' }
New-Item -ItemType $linkType -Path $claudeLink -Target $portableSkill | Out-Null
Write-Output "Created the local Claude skill adapter: $claudeLink -> $portableSkill"
