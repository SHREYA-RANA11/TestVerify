const express = require('express');
const router = express.Router();
const sensorRoutes = require('./sensorRoutes');
const { authenticateToken } = require('../middleware/auth');

// Mount sensor routes
router.use('/sensors', sensorRoutes);

// Test endpoint for ESP32 connection
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Organic Authenticity API is running',
    version: '1.0.0',
    endpoints: {
      postData: '/api/sensors/data',
      getLatest: '/api/sensors/latest/:deviceId',
      getHistory: '/api/sensors/history/:deviceId',
      dashboard: '/api/sensors/dashboard/stats'
    }
  });
});

// WebSocket info endpoint
router.get('/ws-info', authenticateToken, (req, res) => {
  const io = req.app.get('io');
  res.json({
    connectedClients: io?.engine?.clientsCount || 0,
    transports: ['websocket', 'polling']
  });
});

module.exports = router;