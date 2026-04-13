# Creates 101474651_comp3133_assig2.zip in the repo root, excluding top-level junk.
# Fails if node_modules still present (D2L requirement).
$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $repoRoot "backend"))) {
    Write-Error "Run from repo scripts folder (expected backend under parent)."
}
$nm1 = Join-Path $repoRoot "backend\node_modules"
$nm2 = Join-Path $repoRoot "101474651_comp3133_assignment2\node_modules"
if ((Test-Path $nm1) -or (Test-Path $nm2)) {
    Write-Error "Remove node_modules first: backend and 101474651_comp3133_assignment2"
}
$outZip = Join-Path $repoRoot "101474651_comp3133_assig2.zip"
if (Test-Path $outZip) { Remove-Item $outZip -Force }
Write-Host "Zipping: $repoRoot -> $outZip"
Push-Location $repoRoot
try {
    $items = Get-ChildItem -Force | Where-Object { $_.Name -ne ".git" }
    Compress-Archive -Path ($items | ForEach-Object { $_.FullName }) -DestinationPath $outZip -CompressionLevel Optimal -Force
} finally {
    Pop-Location
}
Write-Host "Done. Upload: $outZip"
