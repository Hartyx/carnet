@echo off
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installation des dependances npm...
  call npm install
)
echo Demarrage de CARNET - Art ^& Peinture sur http://localhost:3000 ...
call npm run dev
pause
