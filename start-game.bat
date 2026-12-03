@echo off
REM One-command launcher for Kaetram on Windows. Requires Node.js 18 or 20 (NOT 22+).
cd /d "%~dp0"
for /f %%v in ('node -p "process.versions.node.split('.')[0]"') do set NODEMAJOR=%%v
if not "%NODEMAJOR%"=="18" if not "%NODEMAJOR%"=="20" (
  echo ERROR: Node.js 18 or 20 required. & exit /b 1
)
if not exist .env (
  copy .env.example .env >nul
  echo Created .env. Read LICENSE and LICENSE_OPL, set ACCEPT_LICENSE=true in .env, then re-run.
  exit /b 1
)
findstr /b "ACCEPT_LICENSE=true" .env >nul || (echo Set ACCEPT_LICENSE=true in .env & exit /b 1)
call corepack enable
set SENTRYCLI_SKIP_DOWNLOAD=1
if not exist node_modules call yarn install
if not exist packages\server\dist\main.js (pushd packages\server & call yarn build & popd)
if not exist packages\client\dist\index.html (pushd packages\client & call yarn build & popd)
start "kaetram-server" cmd /c "cd packages\server && yarn start"
start "kaetram-client" cmd /c "cd packages\client && yarn start"
timeout /t 6 >nul
start "" "http://localhost:9000/?guest=1"
echo Game: http://localhost:9000/?guest=1
