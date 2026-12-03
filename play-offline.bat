@echo off
REM Play Kaetram with NO game server (server code runs in the browser). Needs python or Node.
cd /d "%~dp0packages\client\dist"
start "" "http://localhost:9000/?offline=1&guest=1"
where python >nul 2>nul && (python -m http.server 9000 --bind 127.0.0.1) || (npx --yes sirv-cli . --port 9000)
