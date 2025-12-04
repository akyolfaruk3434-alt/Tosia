#!/bin/bash

# ============================================
# NANPROTEX Backend Server - Mac/Linux Starter
# ============================================

echo ""
echo "╔════════════════════════════════════════╗"
echo "║     NANPROTEX BACKEND SERVER           ║"
echo "║       Mac/Linux Başlatıcısı            ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Change to script directory
cd "$(dirname "$0")"

echo "📁 Dizin: $(pwd)"
echo ""

# Check Node.js installation
echo "🔍 Node.js kontrol ediliyor..."
if ! command -v node &> /dev/null; then
    echo "❌ HATA: Node.js kurulu değil!"
    echo "💾 Lütfen Node.js'i https://nodejs.org adresinden yükleyin"
    exit 1
fi
echo "✅ Node.js sürümü: $(node --version)"

echo ""
echo "📦 npm sürümü kontrol ediliyor..."
echo "✅ npm sürümü: $(npm --version)"

echo ""
echo "📥 Bağımlılıklar yükleniyor..."
npm install --silent
if [ $? -ne 0 ]; then
    echo "❌ npm install başarısız oldu!"
    exit 1
fi
echo "✅ Bağımlılıklar hazır"

echo ""
echo "════════════════════════════════════════"
echo "🚀 Sunucu başlatılıyor..."
echo "════════════════════════════════════════"
echo ""
echo "📍 http://localhost:5000"
echo "📊 API: http://localhost:5000/api"
echo "📋 Health: http://localhost:5000/api/health"
echo ""
echo "⚠️  Sunucuyu durdurmak için CTRL+C tuşlarına basın"
echo ""

# Start the server
node server.js

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ Sunucu hata ile durduruldu"
    echo ""
fi
