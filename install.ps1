<#
.SYNOPSIS
    Configura o repositorio consumidor para usar este harness como submodulo.
#>
$ErrorActionPreference = 'Stop'

$harness = $PSScriptRoot
$superproject = git -C $harness rev-parse --show-superproject-working-tree
if (-not $superproject) {
    throw "Execute este script com o harness montado como submodulo de outro repositorio."
}
$root = [IO.Path]::GetFullPath((Resolve-Path $superproject).Path)
$harnessNorm = [IO.Path]::GetFullPath($harness)
$rel = if ($harnessNorm.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)) {
    $harnessNorm.Substring($root.Length).Trim('\', '/') -replace '\\', '/'
} else {
    $harness.Substring($root.Length).Trim('\', '/') -replace '\\', '/'
}
$utf8 = New-Object System.Text.UTF8Encoding($false)

git -C $root config --local core.hooksPath "$rel/.githooks"
git -C $root config --local submodule.recurse true
Write-Host "Hooks configurados: $rel/.githooks"

$agents = Join-Path $root 'AGENTS.md'
if (-not (Test-Path $agents)) {
    $template = [IO.File]::ReadAllText((Join-Path $harness 'templates/AGENTS.md'), $utf8) -replace "`r`n", "`n"
    [IO.File]::WriteAllText($agents, $template.Replace('{{HARNESS_PATH}}', $rel), $utf8)
    Write-Host "Criado AGENTS.md (preencha 'Decisoes do projeto')"
}
elseif (-not (Select-String -LiteralPath $agents -SimpleMatch "$rel/AGENTS.md" -Quiet)) {
    Write-Warning "AGENTS.md nao referencia $rel/AGENTS.md. Use $rel/templates/AGENTS.md como base."
}

$localHooksDir = Join-Path $root '.githooks.local'
New-Item -ItemType Directory -Force $localHooksDir | Out-Null
foreach ($hookName in @('pre-commit', 'pre-push')) {
    $dest = Join-Path $localHooksDir $hookName
    $sample = Join-Path $harness "templates\.githooks.local\$hookName.sample"
    if (Test-Path $sample) {
        $sampleContent = [IO.File]::ReadAllText($sample, $utf8) -replace "`r`n", "`n"
        [IO.File]::WriteAllText("$dest.sample", $sampleContent, $utf8)
        if (-not (Test-Path $dest)) {
            [IO.File]::WriteAllText($dest, $sampleContent, $utf8)
            Write-Host "Criado .githooks.local/$hookName a partir do modelo"
        }
    }
}

$mcpFile = Join-Path $root 'mcp.json'
if (-not (Test-Path $mcpFile)) {
    $mcpTemplate = Join-Path $harness 'templates/mcp.json'
    if (Test-Path $mcpTemplate) {
        $mcpContent = [IO.File]::ReadAllText($mcpTemplate, $utf8) -replace "`r`n", "`n"
        [IO.File]::WriteAllText($mcpFile, $mcpContent, $utf8)
        Write-Host "Criado mcp.json"
    }
}

$skillsDir = Join-Path $root '.agents/skills'
New-Item -ItemType Directory -Force $skillsDir | Out-Null

$harnessSkillsPath = Join-Path $harnessNorm '.agents\skills'
foreach ($item in Get-ChildItem $skillsDir -Force) {
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        $target = $item.Target
        if ($target -and $target.StartsWith($harnessSkillsPath, [StringComparison]::OrdinalIgnoreCase)) {
            if (-not (Test-Path $target)) {
                $item.Delete()
                Write-Host "Link obsoleto removido: $($item.Name)"
            }
        }
    }
}

$ignored = @()
foreach ($skill in Get-ChildItem (Join-Path $harness '.agents/skills') -Directory) {
    $ignored += "/.agents/skills/$($skill.Name)/"
    $link = Join-Path $skillsDir $skill.Name
    $existing = Get-Item -LiteralPath $link -Force -ErrorAction SilentlyContinue
    if ($existing) {
        if ($existing.Attributes -band [IO.FileAttributes]::ReparsePoint) {
            if ($existing.Target -ne $skill.FullName) {
                $existing.Delete()
                New-Item -ItemType Junction -Path $link -Target $skill.FullName | Out-Null
            }
            continue
        }
        Write-Warning "$link existe e nao e um link do harness; mantido."
        continue
    }
    New-Item -ItemType Junction -Path $link -Target $skill.FullName | Out-Null
}
Write-Host "Skills vinculadas em .agents/skills: $($ignored.Count)"

$gitignore = Join-Path $root '.gitignore'
$begin = '# >>> harness (gerado pelo install; nao edite)'
$end = '# <<< harness'
$content = if (Test-Path $gitignore) { [IO.File]::ReadAllText($gitignore, $utf8) } else { '' }
$content = [regex]::Replace($content, "(?s)\r?\n?$([regex]::Escape($begin)).*?$([regex]::Escape($end))\r?\n?", "`n").TrimEnd()
$block = (@($begin) + $ignored + @($end)) -join "`n"
$content = if ($content) { "$content`n`n$block`n" } else { "$block`n" }
[IO.File]::WriteAllText($gitignore, $content, $utf8)

$gitattr = Join-Path $root '.gitattributes'
$attrContent = if (Test-Path $gitattr) { [IO.File]::ReadAllText($gitattr, $utf8) } else { '' }
$attrContent = [regex]::Replace($attrContent, "(?s)\r?\n?$([regex]::Escape($begin)).*?$([regex]::Escape($end))\r?\n?", "`n").TrimEnd()
$attrBlock = "$begin`n.githooks.local/* text eol=lf`n$end"
$attrContent = if ($attrContent) { "$attrContent`n`n$attrBlock`n" } else { "$attrBlock`n" }
[IO.File]::WriteAllText($gitattr, $attrContent, $utf8)

Write-Host "Pronto. Versione AGENTS.md, .gitignore, .gitattributes, .gitmodules e $rel."
