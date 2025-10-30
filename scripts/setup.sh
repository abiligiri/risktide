#!/bin/bash

# RiskTide Setup Script
# This script sets up the RiskTide application for local development

set -e  # Exit on error

echo "🌊 RiskTide Setup Script"
echo "========================"
echo ""

# Check Node.js version
echo "📋 Checking prerequisites..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi
echo "✅ Node.js $(node -v) detected"

# Check npm version
NPM_VERSION=$(npm -v | cut -d'.' -f1)
if [ "$NPM_VERSION" -lt 9 ]; then
    echo "❌ npm version 9 or higher is required. Current version: $(npm -v)"
    exit 1
fi
echo "✅ npm $(npm -v) detected"

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔨 Building all packages..."
npm run build

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 Next steps:"
echo ""
echo "1. Start the backend API:"
echo "   cd packages/backend && npm run dev"
echo ""
echo "2. In another terminal, start the frontend:"
echo "   cd packages/frontend && npm run dev"
echo ""
echo "3. Open your browser to http://localhost:3000"
echo ""
echo "📚 For deployment to AWS, see SETUP.md"
echo ""
