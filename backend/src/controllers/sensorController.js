const SensorData = require('../models/SensorData');
const mlService = require('../services/mlService');
const { socketService } = require('../services/socketService');
const logger = require('../utils/logger');

// ============================================
// STEP 1: ESP32 Data Reception
// STEP 3: Data Storage
// STEP 5: ML Processing
// STEP 6: Business Logic
// STEP 7: API Response
// ============================================

// Handle incoming sensor data from ESP32
exports.receiveSensorData = async (req, res) => {
  const startTime = Date.now();

  try {
    // Use validated data from middleware
    const sensorData = req.validatedData;
    
    logger.info(`📡 Received data from ESP32: ${sensorData.deviceId}`);

    // ============================================
    // STEP 3: Save to MongoDB
    // ============================================
    const newReading = new SensorData({
      ...sensorData,
      metadata: {
        firmwareVersion: req.body.firmwareVersion || '1.0.0',
        batteryLevel: req.body.batteryLevel,
        signalStrength: req.body.rssi,
        dataSource: 'live'
      }
    });

    await newReading.save();
    logger.debug(`✅ Data saved to MongoDB with ID: ${newReading._id}`);

    // ============================================
    // STEP 5: Machine Learning Processing
    // ============================================
    const mlResults = await mlService.predict({
      pH: sensorData.pH,
      tds: sensorData.tds,
      temperature: sensorData.temperature
    });

    // Update the record with ML results
    newReading.mlResults = {
      ...mlResults,
      processingTime: Date.now() - startTime
    };
    
    await newReading.save();

    // ============================================
    // STEP 6: Business Logic & Enrichment
    // ============================================
    const enrichedResponse = enrichResponse(sensorData, mlResults);

    // ============================================
    // STEP 4: Real-time WebSocket Broadcast
    // ============================================
    const io = req.app.get('io');
    if (io) {
      io.emit('sensor-data', {
        ...sensorData,
        ...enrichedResponse,
        id: newReading._id,
        timestamp: newReading.timestamp
      });
      
      logger.debug(`📢 Broadcasted to ${io.engine.clientsCount} clients`);
    }

    // ============================================
    // STEP 7: Send API Response
    // ============================================
    res.status(201).json({
      success: true,
      message: 'Sensor data processed successfully',
      data: {
        id: newReading._id,
        ...sensorData,
        ...enrichedResponse,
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

// Handle batch data from ESP32 (for queued/offline data)
exports.receiveBatchData = async (req, res) => {
  try {
    const readings = req.validatedBatch;
    const savedReadings = [];

    for (const reading of readings) {
      const mlResults = await mlService.predict({
        pH: reading.pH,
        tds: reading.tds,
        temperature: reading.temperature
      });

      const newReading = new SensorData({
        ...reading,
        mlResults,
        metadata: {
          dataSource: 'queued'
        }
      });

      await newReading.save();
      savedReadings.push(newReading);
    }

    logger.info(`✅ Saved ${savedReadings.length} queued readings`);

    res.status(201).json({
      success: true,
      message: `Successfully processed ${savedReadings.length} readings`,
      count: savedReadings.length
    });

  } catch (error) {
    logger.error('❌ Error processing batch data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get latest reading for a device
exports.getLatestReading = async (req, res) => {
  try {
    const { deviceId } = req.params;
    
    const reading = await SensorData
      .findOne({ deviceId })
      .sort({ timestamp: -1 });

    if (!reading) {
      return res.status(404).json({ 
        success: false, 
        error: 'No readings found for this device' 
      });
    }

    res.json({
      success: true,
      data: reading
    });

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

    const since = new Date();
    since.setDate(since.getDate() - parseInt(days));

    const pipeline = [
      {
        $match: {
          deviceId: deviceId,
          timestamp: { $gte: since }
        }
      },
      { $sort: { timestamp: 1 } }
    ];

    // Add aggregation if requested
    if (aggregate === 'hour') {
      pipeline.push({
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' },
            day: { $dayOfMonth: '$timestamp' },
            hour: { $hour: '$timestamp' }
          },
          avgPH: { $avg: '$pH' },
          avgTDS: { $avg: '$tds' },
          avgTemp: { $avg: '$temperature' },
          count: { $sum: 1 },
          readings: { $push: '$$ROOT' }
        }
      });
    }

    const readings = await SensorData.aggregate(pipeline);

    // Format for Recharts
    const chartData = readings.map(r => ({
      timestamp: r._id ? 
        new Date(r._id.year, r._id.month - 1, r._id.day, r._id.hour) : 
        r.timestamp,
      pH: r.avgPH || r.pH,
      tds: r.avgTDS || r.tds,
      temperature: r.avgTemp || r.temperature,
      quality: r.mlResults?.qualityGrade
    }));

    res.json({
      success: true,
      data: chartData,
      meta: {
        deviceId,
        days,
        aggregate,
        count: readings.length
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
    const stats = await SensorData.getDashboardStats(req.query.range || '24h');
    const latestReadings = await SensorData.getLatestPerDevice();

    res.json({
      success: true,
      data: {
        statistics: stats[0] || {},
        latestReadings,
        timestamp: new Date()
      }
    });

  } catch (error) {
    logger.error('❌ Error fetching dashboard stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Helper function to enrich response
function enrichResponse(sensorData, mlResults) {
  const { pH, tds } = sensorData;
  
  return {
    ...mlResults,
    safetyAlerts: getSafetyAlerts(pH, tds),
    recommendations: getRecommendations(sensorData, mlResults),
    referenceRanges: getReferenceRanges(mlResults.matchedProduct)
  };
}

function getSafetyAlerts(pH, tds) {
  const alerts = [];
  
  if (pH < 3 || pH > 11) alerts.push('Extreme pH level detected');
  if (tds > 800) alerts.push('Very high TDS - possible contamination');
  if (tds < 50) alerts.push('Very low TDS - possible dilution');
  
  return alerts;
}

function getRecommendations(sensorData, mlResults) {
  const recommendations = [];
  
  if (mlResults.qualityGrade === 'Premium') {
    recommendations.push('Product meets all organic standards');
  } else if (mlResults.qualityGrade === 'Invalid') {
    recommendations.push('Product does not match any reference - possible adulteration');
  }
  
  return recommendations;
}

function getReferenceRanges(product) {
  const ranges = {
    'Turmeric': { pH: [5.5, 7.5], tds: [200, 350], temp: [20, 30] },
    'Cumin': { pH: [5.0, 7.0], tds: [250, 400], temp: [20, 28] },
    'Coriander': { pH: [6.0, 8.0], tds: [150, 300], temp: [18, 26] },
    'Milk': { pH: [6.4, 7.0], tds: [300, 450], temp: [2, 8] },
    'Honey': { pH: [3.5, 5.0], tds: [450, 600], temp: [20, 30] }
  };
  
  return ranges[product] || null;
}