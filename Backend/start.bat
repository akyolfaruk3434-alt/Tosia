@echo off
REM ============================================
REM NANPROTEX Backend Server - Windows Starter
REM ============================================

echo.
echo ╔════════════════════════════════════════╗
echo ║     NANPROTEX BACKEND SERVER           ║
echo ║        Windows Başlatıcısı             ║
echo ╚════════════════════════════════════════╝
echo.

REM Change to script directory
cd /d "%~dp0"

echo 📁 Dizin: %cd%
echo.

REM Check Node.js installation
echo 🔍 Node.js kontrol ediliyor...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ HATA: Node.js kurulu değil!
    echo 💾 Lütfen Node.js'i https://nodejs.org adresinden yükleyin
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do echo ✅ Node.js sürümü: %%i

echo.
echo 📦 npm sürümü kontrol ediliyor...
for /f "tokens=*" %%i in ('npm --version') do echo ✅ npm sürümü: %%i

echo.
echo 📥 Bağımlılıklar yükleniyor...
call npm install --silent
if errorlevel 1 (
    echo ❌ npm install başarısız oldu!
    pause
    exit /b 1
)
echo ✅ Bağımlılıklar hazır

echo.
echo ════════════════════════════════════════
echo 🚀 Sunucu başlatılıyor...
echo ════════════════════════════════════════
echo.
echo 📍 http://localhost:5000
echo 📊 API: http://localhost:5000/api
echo 📋 Health: http://localhost:5000/api/health
echo.
echo ⚠️  Sunucuyu durdurmak için CTRL+C tuşlarına basın
echo.

REM Start the server
node server.js

if errorlevel 1 (
    echo.
    echo ❌ Sunucu hata ile durduruldu
    echo.
)

pause
