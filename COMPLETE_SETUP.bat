@echo off
REM Complete Setup & Run Script
REM This script sets up MongoDB, backend, and frontend locally

echo.
echo ============================================
echo  Apartment Website - Complete Local Setup
echo ============================================
echo.

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found!
    echo Download from: https://www.python.org/downloads/
    pause
    exit /b 1
)

REM Check Node
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check MongoDB
mongod --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo WARNING: MongoDB not found!
    echo Options:
    echo   1. Install locally: https://www.mongodb.com/try/download/community
    echo   2. Use MongoDB Atlas: https://www.mongodb.com/cloud/atlas
    echo.
    echo After MongoDB is ready, continue with this script.
    echo.
    pause
) else (
    echo MongoDB: Found ✓
    echo.
)

REM Setup Backend if needed
if not exist "backend\venv" (
    echo Setting up Backend...
    cd backend
    python -m venv venv
    cd ..
)

REM Setup Frontend if needed
if not exist "frontend\node_modules" (
    echo Setting up Frontend...
    cd frontend
    call npm install
    cd ..
)

echo.
echo ============================================
echo  Setup Complete!
echo ============================================
echo.
echo Next, open 2 PowerShell terminals:
echo.
echo TERMINAL 1 - Backend:
echo   cd backend
echo   . venv\Scripts\Activate.ps1
echo   python server.py
echo.
echo TERMINAL 2 - Frontend:
echo   cd frontend
echo   npm start
echo.
echo Then open: http://localhost:3000
echo.
echo API Docs: http://localhost:8000/docs
echo.
pause
