#!/bin/bash

# Setup script untuk Apartment Website local development

echo "================================"
echo "Apartment Website - Local Setup"
echo "================================"

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python not found. Please install Python 3.8+"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found. Please install Node.js 16+"
    exit 1
fi

echo ""
echo "1. Setting up Backend..."
cd backend

# Check if venv exists
if [ ! -d "venv" ]; then
    echo "   Creating virtual environment..."
    python3 -m venv venv
fi

echo "   Activating virtual environment..."
source venv/bin/activate

echo "   Installing Python dependencies..."
pip install -r requirements.txt

cd ..

echo ""
echo "2. Setting up Frontend..."
cd frontend

echo "   Installing Node dependencies..."
npm install

cd ..

echo ""
echo "================================"
echo "Setup complete!"
echo "================================"
echo ""
echo "To run the application:"
echo ""
echo "Terminal 1 - Backend:"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   python server.py"
echo ""
echo "Terminal 2 - Frontend:"
echo "   cd frontend"
echo "   npm start"
echo ""
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:3000"
echo "API Docs: http://localhost:8000/docs"
echo ""
