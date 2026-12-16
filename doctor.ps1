$ErrorActionPreference = 'Stop'

$harness = $PSScriptRoot
$superproject = git -C $harness rev-parse --show-superproject-working-tree
if (-not $superproject) {
    throw "Execute este script com o harness montado como submodulo de outro repositorio."
}
$root = [IO.Path]::GetFullPath((Resolve-Path $superproject).Path)

Write-Host "`n================ Validador de Saude do Harness (Doctor) ================" -ForegroundColor Cyan
Write-Host "Repositorio consumidor: $root"

$hooksPath = git -C $root config --local --get core.hooksPath
Write-Host "core.hooksPath: $hooksPath"
Write-Host "Node.js: $(node --version)"

& powershell -ExecutionPolicy Bypass -File (Join-Path $harness 'evals\run_evals.ps1')
exit $LASTEXITCODE
