$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $rows = hugo list published
    if ($LASTEXITCODE -ne 0) { throw 'Hugo failed' }
    $expected = $rows | ConvertFrom-Csv | Where-Object section -eq posts | ForEach-Object { ([uri]$_.permalink).AbsolutePath }
    $actual = Get-Content -Raw "$PSScriptRoot/dist/manifest.json" | ConvertFrom-Json
    $diff = Compare-Object $expected $actual -CaseSensitive
    if ($diff) { $diff | Format-Table; throw 'Published URL mismatch' }
    Write-Output "Matched $($expected.Count) published article paths."
} finally {
    Pop-Location
}
