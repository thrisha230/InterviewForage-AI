param([switch]$CopyKey)

$ErrorActionPreference = 'Stop'
$configPath = Join-Path $PSScriptRoot '..\backend\.env'

function New-LocalSecret {
    $bytes = New-Object byte[] 32
    $generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $generator.GetBytes($bytes)
        return [Convert]::ToBase64String($bytes)
    } finally {
        $generator.Dispose()
    }
}

if (-not (Test-Path -LiteralPath $configPath)) {
    $config = "ADMIN_API_KEY=$(New-LocalSecret)`nSECRET_KEY=$(New-LocalSecret)`n"
    [System.IO.File]::WriteAllText($configPath, $config)
}

if ($CopyKey) {
    $line = Get-Content -LiteralPath $configPath | Where-Object { $_ -match '^ADMIN_API_KEY=.+' } | Select-Object -First 1
    if (-not $line) { throw 'Set ADMIN_API_KEY in backend/.env before copying it.' }
    Set-Clipboard -Value $line.Substring('ADMIN_API_KEY='.Length)
    Write-Output 'Reviewer key copied.'
}
