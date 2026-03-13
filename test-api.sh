#!/bin/bash

# Test script for API endpoints

BASE_URL="http://localhost:3000"

echo "🧪 Testing Organic Authenticity Backend API"
echo "==========================================="

# 1. Health check
echo -n "1. Health check: "
curl -s "$BASE_URL/health" | jq .

# 2. API info
echo -n "2. API info: "
curl -s "$BASE_URL/api/test" | jq .

# 3. Send test sensor data (simulating ESP32)
echo "3. Sending test sensor data..."
curl -s -X POST "$BASE_URL/api/sensors/data" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": "ESP32_TEST_001",
    "pH": 6.5,
    "tds": 280,
    "temperature": 25.5,
    "firmwareVersion": "1.0.0",
    "batteryLevel": 85,
    "rssi": -65
  }' | jq .

# 4. Get latest reading
echo -n "4. Latest reading: "
curl -s "$BASE_URL/api/sensors/latest/ESP32_TEST_001" | jq .

# 5. Get historical data
echo -n "5. Historical data (last 1 day): "
curl -s "$BASE_URL/api/sensors/history/ESP32_TEST_001?days=1" | jq '.data | length'

echo "✅ Tests complete!"