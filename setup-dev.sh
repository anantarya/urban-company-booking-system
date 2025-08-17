#!/bin/bash

# Urban Company Booking System - Development Setup Script
echo "🚀 Setting up Urban Company Booking System for development..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL 14+ first."
    exit 1
fi

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend && npm install
cd ..

# Install frontend dependencies  
echo "📦 Installing frontend dependencies..."
cd frontend && npm install
cd ..

# Setup environment files
echo "⚙️ Setting up environment files..."

# Backend environment
if [ ! -f "backend/.env" ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env from example"
    echo "⚠️  Please update the database credentials in backend/.env"
else
    echo "ℹ️  backend/.env already exists"
fi

# Frontend environment
if [ ! -f "frontend/.env.local" ]; then
    cp frontend/.env.local.example frontend/.env.local
    echo "✅ Created frontend/.env.local from example"
else
    echo "ℹ️  frontend/.env.local already exists"
fi

# Database setup
echo "🗄️ Setting up database..."
echo "Creating database 'booking_management_system'..."

# Try to create database (will fail gracefully if it exists)
createdb booking_management_system 2>/dev/null && echo "✅ Database created successfully" || echo "ℹ️  Database may already exist"

echo ""
echo "🎉 Setup complete! Next steps:"
echo ""
echo "1. Update database credentials in backend/.env"
echo "2. Start the development servers:"
echo "   npm run dev"
echo ""
echo "3. Or start them separately:"
echo "   Backend: npm run dev:backend"
echo "   Frontend: npm run dev:frontend"
echo ""
echo "4. Backend API: http://localhost:3001/api"
echo "5. Frontend App: http://localhost:3000"
echo "6. API Documentation: http://localhost:3001/api/docs"
echo ""

# Make the script executable
chmod +x setup-dev.sh
