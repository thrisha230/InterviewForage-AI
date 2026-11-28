param([string]$PostgresBin = 'C:\Program Files\PostgreSQL\18\bin', [int]$Port = 55432)

$ErrorActionPreference = 'Stop'
$backend = Join-Path $PSScriptRoot '..\backend'
$data = Join-Path $backend '.local-postgres'
$config = Join-Path $backend '.env'
$pgCtl = Join-Path $PostgresBin 'pg_ctl.exe'
$initDb = Join-Path $PostgresBin 'initdb.exe'
if (-not (Test-Path -LiteralPath $config)) { throw 'Run setup_local_reviewer.ps1 first.' }

$existing = Get-Content -LiteralPath $config | Where-Object { $_ -match '^DATABASE_URL=.+' } | Select-Object -First 1
if ($existing) {
    $url = [Uri]($existing.Substring('DATABASE_URL='.Length) -replace '^postgresql\+psycopg:', 'postgresql:')
    if ($url.Host -ne '127.0.0.1' -or $url.Port -ne $Port -or -not (Test-Path (Join-Path $data 'PG_VERSION'))) {
        throw 'An existing database connection is configured. This script only starts its own local cluster.'
    }
} else {
    $password = [Guid]::NewGuid().ToString('N') + [Guid]::NewGuid().ToString('N')
    $passwordFile = Join-Path $backend ('.env.postgres-' + [Guid]::NewGuid().ToString('N'))
    if (Test-Path -LiteralPath $data) { throw 'A local cluster directory already exists. Inspect it before retrying.' }
    try {
        [IO.File]::WriteAllText($passwordFile, $password)
        & $initDb -D $data -U interviewforge --auth=scram-sha-256 --encoding=UTF8 --locale=C "--pwfile=$passwordFile"
        if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL initialization failed.' }
    } finally {
        if (Test-Path -LiteralPath $passwordFile) { Remove-Item -LiteralPath $passwordFile }
    }
    [IO.File]::AppendAllText($config, "`nDATABASE_URL=postgresql+psycopg://interviewforge:${password}@127.0.0.1:${Port}/postgres?sslmode=disable`n")
}

& $pgCtl status -D $data
if ($LASTEXITCODE -ne 0) {
    & $pgCtl start -D $data -l (Join-Path $data 'postgres.log') -o "-h 127.0.0.1 -p $Port" -w
    if ($LASTEXITCODE -ne 0) {
        throw 'PostgreSQL startup failed. If Windows blocked pg_ctl, run postgres.exe directly with the same data directory, host, and port in a separate terminal, then rerun this script.'
    }
}

Push-Location $backend
try {
    & '.\.venv\Scripts\python.exe' -m alembic upgrade head
    if ($LASTEXITCODE -ne 0) { throw 'Database migrations failed.' }
    & '.\.venv\Scripts\python.exe' '..\scripts\seed_database.py'
    if ($LASTEXITCODE -ne 0) { throw 'Challenge seed failed.' }
} finally {
    Pop-Location
}
