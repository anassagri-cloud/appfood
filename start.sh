#!/bin/bash

# ===================================
# Start Both API Server & Expo
# ===================================

echo "🚀 Starting Healthy Restaurant Services..."
echo ""

# Kill existing processes on ports
echo "🧹 Cleaning up ports..."
lsof -ti:8083 | xargs kill -9 2>/dev/null
lsof -ti:8081 | xargs kill -9 2>/dev/null
echo "✅ Ports cleared"
echo ""

# Start API Server in background
echo "🔧 Starting API Server..."
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR/api" || exit
node server.js &
API_PID=$!
echo "✅ API Server started (PID: $API_PID)"
echo ""

# Wait for API to be ready
sleep 2

# Start Expo
echo "📱 Starting Expo Mobile App..."
cd "$SCRIPT_DIR/apps/mobile" || exit
npx expo start --port 8081

# Cleanup on exit
trap "kill $API_PID 2>/dev/null" EXIT
