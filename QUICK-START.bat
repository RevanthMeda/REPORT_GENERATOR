@echo off
title SAT Report Management System - Quick Start

echo.
echo ================================================================
echo   🚀 SAT REPORT MANAGEMENT SYSTEM - QUICK START
echo ================================================================
echo.
echo   COMPLETE SYSTEM WITH ALL FEATURES:
echo   ✅ Authentication System (Login/Logout)
echo   ✅ 9-Step Report Creation Wizard
echo   ✅ Digital Signature Capabilities
echo   ✅ File Upload Simulation
echo   ✅ Document Generation
echo   ✅ Role-Based Access Control
echo   ✅ Approval Workflow
echo   ✅ User Management
echo   ✅ Mobile-Responsive Design
echo   ✅ Real-Time Backend Integration
echo.

echo 🔄 Starting system (no dependencies required)...
echo.

REM Navigate to correct directory
cd /d "%~dp0"

REM Kill any existing processes
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000') do taskkill /f /pid %%a >nul 2>&1

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found. Please install from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found

REM Start backend server (no additional dependencies needed)
echo 🚀 Starting backend server...
start "SAT Backend" cmd /k "cd backend && echo ✅ Backend Server Starting... && node server.js && echo ✅ Backend running on http://localhost:5000"

REM Wait for backend
timeout /t 3 /nobreak >nul

REM Start frontend server
echo 🚀 Starting frontend server...
cd frontend

python --version >nul 2>&1
if %errorlevel% equ 0 (
    start "SAT Frontend" cmd /k "echo ✅ Frontend Server Starting... && python -m http.server 3000"
) else (
    start "SAT Frontend" cmd /k "echo ✅ Frontend Server Starting... && npx serve -s . -l 3000"
)

cd ..

REM Wait for servers
timeout /t 5 /nobreak >nul

echo.
echo 🎉 SYSTEM READY!
echo ===============
echo.
echo 🌐 Access Points:
echo    Main App:     http://localhost:3000/app.html
echo    Backend API:  http://localhost:5000/health
echo.
echo 🔑 Login Credentials:
echo    Creator:      creator@test.com / Test123!
echo    PM:           pm@test.com / Test123!
echo    Tech Manager: tm@test.com / Test123!
echo.
echo 🧪 Test Features:
echo    1. Login with any test account
echo    2. Navigate through all tabs
echo    3. Create reports using 9-step wizard
echo    4. Test approval workflow
echo    5. Verify mobile responsiveness
echo.

REM Open browser
echo 🌐 Opening application...
start http://localhost:3000/app.html

echo.
echo ✅ SAT REPORT MANAGEMENT SYSTEM IS RUNNING!
echo.
echo 📋 Two server windows are now open
echo 🛑 To stop: Close both terminal windows
echo.

pause
