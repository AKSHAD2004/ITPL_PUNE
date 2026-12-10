@echo off
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
)
echo Starting development server on http://localhost:5173 ...
call npm run dev -- --open
pause
