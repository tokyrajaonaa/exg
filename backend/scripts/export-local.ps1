param(
  [Parameter(Mandatory = $false)]
  [string]$Output = "chatterspace-local.dump"
)

$pgDumpCandidates = @(
  "C:\Program Files\PostgreSQL\19\bin\pg_dump.exe",
  "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe",
  "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe",
  "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe",
  "C:\Program Files\PostgreSQL\15\bin\pg_dump.exe",
  "C:\Program Files\PostgreSQL\14\bin\pg_dump.exe"
)

$pgDump = $pgDumpCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $pgDump) {
  throw "pg_dump est introuvable. Ajoutez PostgreSQL au PATH."
}

$env:PGPASSWORD = "12345678"
& $pgDump --host=localhost --port=5432 --username=postgres --format=custom --file=$Output chatters_space
Remove-Item Env:PGPASSWORD

Write-Host "Export terminé : $Output"
