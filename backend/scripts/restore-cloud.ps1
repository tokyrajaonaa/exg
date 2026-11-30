param(
  [Parameter(Mandatory = $true)]
  [string]$DatabaseUrl,

  [Parameter(Mandatory = $false)]
  [string]$DumpFile = "chatterspace-local.dump"
)

if (-not (Test-Path $DumpFile)) {
  throw "Fichier de sauvegarde introuvable : $DumpFile"
}

if (-not $DatabaseUrl.StartsWith("postgresql://")) {
  throw "DATABASE_URL doit commencer par postgresql://"
}

$pgRestoreCandidates = @(
  "C:\Program Files\PostgreSQL\19\bin\pg_restore.exe",
  "C:\Program Files\PostgreSQL\18\bin\pg_restore.exe",
  "C:\Program Files\PostgreSQL\17\bin\pg_restore.exe",
  "C:\Program Files\PostgreSQL\16\bin\pg_restore.exe",
  "C:\Program Files\PostgreSQL\15\bin\pg_restore.exe",
  "C:\Program Files\PostgreSQL\14\bin\pg_restore.exe"
)

$pgRestore = $pgRestoreCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $pgRestore) {
  throw "pg_restore est introuvable. Ajoutez PostgreSQL au PATH."
}

& $pgRestore --dbname=$DatabaseUrl --no-owner --no-privileges $DumpFile
if ($LASTEXITCODE -ne 0) {
  throw "La restauration PostgreSQL a échoué."
}

Write-Host "Restauration terminée."
