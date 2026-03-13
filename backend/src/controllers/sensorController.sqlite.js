// backend/src/controllers/sensorController.sqlite.js
const repository = require('../models/sqlite/repository');
const { initializeDatabase } = require('../models/sqlite/schema');
const mlService = require('../services/mlService');
const logger = require('../utils/logger');

// Initialize database on startup
(async () => {
  const success = await initializeDatabase();
  if (success) {
    logger.info('✅ SQLite database ready');
  }
})();

// Receive sensor data from ESP32
exports.receiveSensorData = async (req, res) => {
  const startTime = Date.now();
  
  try {
    const sensorData = req.validatedData;
    logger.info(`📡 Received data from ESP32: ${sensorData.deviceId}`);

    // Get ML predictions
    const mlResults = await mlService.predict({
      pH: sensorData.pH,
      tds: sensorData.tds,
      temperature: sensorData.temperature
    });

    // Save to SQLite
    const saved = await repository.create({
      ...sensorData,
      mlResults: {
        ...mlResults,
        processingTime: Date.now() - startTime
      }
    });

    // Send WebSocket update
    const io = req.app.get('io');
    if (io) {
      io.emit('sensor-data', {
        ...sensorData,
        ...mlResults,
        id: saved.id,
        timestamp: saved.timestamp
      });
    }

    res.status(201).json({
      success: true,
      message: 'Sensor data processed successfully',
      data: {
        id: saved.id,
        ...sensorData,
        ...mlResults,
        processingTime: `${Date.now() - startTime}ms`
      }
    });

  } catch (error) {
    logger.error('❌ Error processing sensor data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process sensor data',
      message: error.message
    });
  }
};

// Get latest reading for a device
exports.getLatestReading = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const reading = await repository.getLatest(deviceId);
    
    if (!reading) {
      return res.status(404).json({
        success: false,
        error: 'No readings found for this device'
      });
    }
    
    res.json({ success: true, data: reading });
  } catch (error) {
    logger.error('❌ Error fetching latest reading:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get historical data for graphing
exports.getHistoricalData = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { days = 7, aggregate = 'hour' } = req.query;
    
    const data = await repository.getHistorical(deviceId, parseInt(days), aggregate);
    
    res.json({
      success: true,
      data,
      meta: {
        deviceId,
        days: parseInt(days),
        aggregate,
        count: data.length
      }
    });
  } catch (error) {
    logger.error('❌ Error fetching historical data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const stats = await repository.getDashboardStats(req.query.range || '24h');
    const devices = await repository.getDevices();
    const dbStats = await repository.getDatabaseStats();
    
    res.json({
      success: true,
      data: {
        statistics: stats,
        devices,
        dbStats,
        timestamp: new Date()
      }
    });
  } catch (error) {
    logger.error('❌ Error fetching dashboard stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Batch receive data (for queued ESP32 data)
exports.receiveBatchData = async (req, res) => {
  try {
    const readings = req.validatedBatch;
    
    // Process each reading with ML
    const processedReadings = await Promise.all(
      readings.map(async (reading) => {
        const mlResults = await mlService.predict({
          pH: reading.pH,
          tds: reading.tds,
          temperature: reading.temperature
        });
        
        return {
          ...reading,
          mlResults
        };
      })
    );
    
    const count = await repository.batchCreate(processedReadings);
    logger.info(`✅ Saved ${count} queued readings`);
    
    res.status(201).json({
      success: true,
      message: `Successfully processed ${count} readings`,
      count
    });
  } catch (error) {
    logger.error('❌ Error processing batch data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get readings by quality
exports.getByQuality = async (req, res) => {
  try {
    const { quality } = req.params;
    const { limit = 50 } = req.query;
    
    const readings = await repository.getByQuality(quality, parseInt(limit));
    
    res.json({
      success: true,
      data: readings,
      count: readings.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get readings by product
exports.getByProduct = async (req, res) => {
  try {
    const { product } = req.params;
    const { limit = 50 } = req.query;
    
    const readings = await repository.getByProduct(product, parseInt(limit));
    
    res.json({
      success: true,
      data: readings,
      count: readings.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Maintenance: Delete old data
exports.cleanupOldData = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const deleted = await repository.deleteOldData(parseInt(days));
    
    res.json({
      success: true,
      message: `Deleted ${deleted} records older than ${days} days`,
      deleted
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get database statistics
exports.getDatabaseStats = async (req, res) => {
  try {
    const stats = await repository.getDatabaseStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};