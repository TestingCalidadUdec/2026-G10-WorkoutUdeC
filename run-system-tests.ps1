$ErrorActionPreference = "Stop"
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
$compose = @("-f", "docker-compose.yml", "-f", "docker-compose.test.yml")

docker compose @compose up -d --build --wait db backend frontend
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

docker compose @compose run --rm --build playwright npx playwright test @args
exit $LASTEXITCODE