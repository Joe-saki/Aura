@echo off
REM Frontend setup
cd /d "c:\Users\HP\Desktop\Projects\Aura\aura-app"

echo Cleaning up old node_modules...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo.
echo Installing frontend dependencies...
call npm install

echo.
echo Frontend setup complete!
echo To start the frontend, run: npm run dev
pause

