#!/bin/bash

# Backend Deployment Script
echo "🚀 Starting deployment..."

# Load environment variables
source .env

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --production

# Run database migrations
echo "🗄️ Running database migrations..."
node scripts/migrate.js

# Start the server with PM2
echo "🔄 Starting server with PM2..."
pm2 delete organic-backend 2>/dev/null || true
pm2 start server.js --name organic-backend --max-memory-restart 512M --log-date-format 'YYYY-MM-DD HH:mm:ss'

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup

# Check status
pm2 status

echo "✅ Deployment complete!"
echo "📊 Monitor with: pm2 logs organic-backend"