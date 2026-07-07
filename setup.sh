#!/bin/bash
# =========================================================================
# StadiumVerse AI Project Setup & Testing Automation
# =========================================================================

set -e

echo "🏟 StadiumVerse AI Setup Bootstrapper"
echo "-----------------------------------"

# 1. Frontend Setup
echo "📦 Setting up nextjs frontend dependencies..."
cd frontend
npm install
cd ..

# 2. Backend Setup
echo "🐍 Creating Python virtual environment..."
cd backend
python3 -m venv venv
source venv/bin/activate
echo "📥 Installing python libraries..."
pip install --upgrade pip
pip install -r requirements.txt

# 3. Running Test Suite
echo "🧪 Running backend pytest verification suite..."
pytest tests/
deactivate
cd ..

echo "-----------------------------------"
echo "✅ Setup and Verification Completed Successfully!"
echo ""
echo "🚀 To run the services locally:"
echo "1. Configure your '.env' parameters"
echo "2. Run: docker-compose up --build"
echo "   - Frontend will load on http://localhost:3000"
echo "   - Backend will load on http://localhost:8000"
