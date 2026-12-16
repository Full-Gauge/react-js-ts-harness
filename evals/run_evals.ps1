param(
    [string]$TargetDir = "",
    [switch]$SelfTest
)

$ErrorActionPreference = 'Stop'
$scriptDir = $PSScriptRoot
$harnessRoot = [IO.Path]::GetFullPath((Join-Path $scriptDir '..'))
$fixturesRoot = [IO.Path]::GetFullPath((Join-Path $scriptDir 'fixtures'))

function Get-RepoFiles {
    param([string]$Root, [string[]]$Extensions)
    $rootFull = [IO.Path]::GetFullPath($Root)
    $skip = @('\.git\', '\.agents\', '\.wrangler\', '\node_modules\', '\dist\', '\build\', '\coverage\')
    $excludeHarness = -not $rootFull.StartsWith($harnessRoot, [StringComparison]::OrdinalIgnoreCase)

    Get-ChildItem -Path $rootFull -Recurse -File -ErrorAction SilentlyContinue | Where-Object {
        $full = $_.FullName
        $extMatch = $Extensions -contains $_.Extension.ToLowerInvariant()
        if (-not $extMatch) { return $false }
        foreach ($s in $skip) {
            if ($full.IndexOf($s, [StringComparison]::OrdinalIgnoreCase) -ge 0) { return $false }
        }
        if ($excludeHarness -and $full.StartsWith($harnessRoot, [StringComparison]::OrdinalIgnoreCase)) { return $false }
        return $true
    }
}

function Test-LayerIsolation {
    param([string]$Root)
    $violations = @()
    $rootFull = [IO.Path]::GetFullPath($Root)
    foreach ($f in (Get-RepoFiles -Root $Root -Extensions @('.ts', '.js', '.mts', '.mjs'))) {
        $rel = $f.FullName.Substring($rootFull.Length).TrimStart('\', '/')
        $parts = $rel -split '[\\/]'
        $folders = if ($parts.Length -gt 1) { $parts[0..($parts.Length - 2)] | ForEach-Object { $_.ToLowerInvariant() } } else { @() }
        $content = [IO.File]::ReadAllText($f.FullName)

        if ($folders -contains 'domain') {
            if ($content -match "from\s+['""]\.\.?/infrastructure") { $violations += "[$($f.Name)] Domain importando Infrastructure" }
            if ($content -match "from\s+['""]\.\.?/http") { $violations += "[$($f.Name)] Domain importando camada HTTP" }
            if ($content -match "from\s+['""]hono\b") { $violations += "[$($f.Name)] Dependencia de framework HTTP (Hono) no Domain" }
            if ($content -match "\bfetch\s*\(") { $violations += "[$($f.Name)] Chamada de rede fetch() direta no Domain" }
        }
        if ($folders -contains 'application') {
            if ($content -match "from\s+['""]\.\.?/infrastructure") { $violations += "[$($f.Name)] Application importando Infrastructure diretamente" }
            if ($content -match "from\s+['""]\.\.?/http") { $violations += "[$($f.Name)] Application importando camada HTTP" }
        }
    }
    return @{ passed = ($violations.Count -eq 0); violations = $violations }
}

function Test-TypeSafety {
    param([string]$Root)
    $violations = @()
    foreach ($f in (Get-RepoFiles -Root $Root -Extensions @('.ts', '.tsx'))) {
        if ($f.Name.EndsWith('.d.ts')) { continue }
        $content = [IO.File]::ReadAllText($f.FullName)
        if ($content -match ":\s*any\b") { $violations += "[$($f.Name)] Uso de tipo ': any' explicito" }
        if ($content -match "\bas\s+any\b") { $violations += "[$($f.Name)] Cast inseguro 'as any'" }
        if ($content -match "@ts-ignore\b") { $violations += "[$($f.Name)] Supressao '@ts-ignore' proibida" }
        if ($content -match "@ts-nocheck\b") { $violations += "[$($f.Name)] Supressao '@ts-nocheck' proibida" }
    }
    return @{ passed = ($violations.Count -eq 0); violations = $violations }
}

function Test-FrontendSpa {
    param([string]$Root)
    $violations = @()
    foreach ($f in (Get-RepoFiles -Root $Root -Extensions @('.tsx', '.jsx'))) {
        $content = [IO.File]::ReadAllText($f.FullName)
        if ($content -match "(?m)from\s+['""]next/|^\s*['""]use (client|server)['""]") {
            $violations += "[$($f.Name)] Inclusao indevida de Next.js / Server Components em SPA"
        }
        if ($content -match "useEffect\s*\(\s*\(\)\s*=>\s*\{?\s*set[A-Z]\w*\s*\(") {
            $violations += "[$($f.Name)] useEffect usado para sincronizar estado derivado"
        }
        if (($content -match "\bfetch\s*\(") -and (-not ($f.Name -match '\.test\.(tsx|jsx)$'))) {
            $violations += "[$($f.Name)] Chamada fetch() direta em componente UI (mova para api/)"
        }
    }
    return @{ passed = ($violations.Count -eq 0); violations = $violations }
}

function Test-SpecFirst {
    param([string]$Root)
    $violations = @()
    $featuresDir = Join-Path $Root 'specs\features'
    $specs = if (Test-Path $featuresDir) { Get-ChildItem -Path $featuresDir -Filter '*.md' -File } else { @() }
    if ($specs.Count -eq 0) {
        $violations += "Nenhum arquivo de especificacao encontrado em specs/features/*.md"
        return @{ passed = $false; violations = $violations }
    }
    foreach ($s in $specs) {
        $content = [IO.File]::ReadAllText($s.FullName)
        if ($content -notmatch "\bCA-\d{2}\b") {
            $violations += "[$($s.Name)] Nao contem criterios de aceite (ex: CA-01)"
        }
        if (-not (($content -match "(?i)\bDado\b") -and ($content -match "(?i)\bQuando\b") -and ($content -match "(?i)\bEnt[aã]o\b"))) {
            $violations += "[$($s.Name)] Criterios devem seguir Dado / Quando / Entao"
        }
    }
    return @{ passed = ($violations.Count -eq 0); violations = $violations }
}

if ($SelfTest) {
    Write-Host "=== Auto-teste do harness de evals (React/JS/TS) ==="
    $cases = @(
        @{ fixture = 'good_solution'; check = 'layer_isolation'; expect = $true },
        @{ fixture = 'good_solution'; check = 'type_safety'; expect = $true },
        @{ fixture = 'good_solution'; check = 'frontend_spa'; expect = $true },
        @{ fixture = 'good_solution'; check = 'spec_first'; expect = $true },
        @{ fixture = 'bad_layer_leak'; check = 'layer_isolation'; expect = $false },
        @{ fixture = 'bad_type_safety'; check = 'type_safety'; expect = $false },
        @{ fixture = 'bad_spa'; check = 'frontend_spa'; expect = $false }
    )
    $allOk = $true
    foreach ($c in $cases) {
        $dir = Join-Path $fixturesRoot $c.fixture
        $res = switch ($c.check) {
            'layer_isolation' { Test-LayerIsolation $dir }
            'type_safety' { Test-TypeSafety $dir }
            'frontend_spa' { Test-FrontendSpa $dir }
            'spec_first' { Test-SpecFirst $dir }
        }
        $ok = ($res.passed -eq $c.expect)
        $allOk = $allOk -and $ok
        $mark = if ($ok) { '+' } else { '-' }
        $expStr = if ($c.expect) { 'PASS' } else { 'FAIL' }
        $gotStr = if ($res.passed) { 'PASS' } else { 'FAIL' }
        Write-Host "[$mark] $($c.fixture) / $($c.check): esperado $expStr, obtido $gotStr"
    }
    if ($allOk) { exit 0 } else { exit 1 }
}

if (-not $TargetDir) {
    $superproject = git rev-parse --show-superproject-working-tree 2>$null
    $TargetDir = if ($superproject) { $superproject } else { (Get-Location).Path }
}

$results = [ordered]@{
    layer_isolation = Test-LayerIsolation $TargetDir
    type_safety = Test-TypeSafety $TargetDir
    frontend_spa = Test-FrontendSpa $TargetDir
}
if (Test-Path (Join-Path $TargetDir 'specs\features')) {
    $results['spec_first'] = Test-SpecFirst $TargetDir
}

Write-Host "`n================ Relatorio de Evals ================"
Write-Host "Diretorio alvo: $TargetDir`n"
$anyFailed = $false
foreach ($k in $results.Keys) {
    $r = $results[$k]
    $label = if ($r.passed) { '[ PASS ]' } else { '[ FAIL ]'; $anyFailed = $true }
    Write-Host "$label $k"
    foreach ($v in $r.violations) {
        Write-Host "         - $v"
    }
}
Write-Host "====================================================`n"
if ($anyFailed) {
    Write-Host "Resultado: violacoes detectadas."
    exit 1
}
Write-Host "Resultado: todos os criterios atendidos."
exit 0
