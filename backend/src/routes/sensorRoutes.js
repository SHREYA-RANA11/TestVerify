const express = require('express');
const router = express.Router();
const sensorController = require('../controllers/sensorController');
const { validateSensorData, validateBatchData } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// Public routes (for ESP32 - no auth required but validated)
router.post('/data', validateSensorData, sensorController.receiveSensorData);
router.post('/batch', validateBatchData, sensorController.receiveBatchData);

// Protected routes (require authentication)
router.get('/latest/:deviceId', authenticateToken, sensorController.getLatestReading);
router.get('/history/:deviceId', authenticateToken, sensorController.getHistoricalData);
router.get('/dashboard/stats', authenticateToken, sensorController.getDashboardStats);

module.exports = router;