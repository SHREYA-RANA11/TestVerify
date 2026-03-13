// backend/src/models/sqlite/repository.js
const { SensorData, sequelize } = require('./schema');
const { Op } = require('sequelize');

class SensorDataRepository {
  // Create new reading
  async create(data) {
    try {
      const readingData = {
        deviceId: data.deviceId,
        pH: data.pH,
        tds: data.tds,
        temperature: data.temperature,
        timestamp: data.timestamp || new Date(),
        firmwareVersion: data.firmwareVersion,
        batteryLevel: data.batteryLevel,
        signalStrength: data.signalStrength,
        dataSource: data.dataSource || 'live',
        mlResultsJson: data.mlResults || {}
      };

      // Add ML results if provided
      if (data.mlResults) {
        readingData.matchedProduct = data.mlResults.matchedProduct || 'Unknown';
        readingData.confidence = data.mlResults.confidence || 0;
        readingData.qualityGrade = data.mlResults.qualityGrade || 'Invalid';
        readingData.safetyAlert = data.mlResults.safetyAlert || false;
        readingData.recommendation = data.mlResults.recommendation || '';
      }

      const reading = await SensorData.create(readingData);
      return reading.toJSON();
    } catch (error) {
      console.error('Error creating sensor data:', error);
      throw error;
    }
  }

  // Get latest reading for a device
  async getLatest(deviceId) {
    try {
      const reading = await SensorData.findOne({
        where: { deviceId },
        order: [['timestamp', 'DESC']]
      });
      return reading ? reading.toJSON() : null;
    } catch (error) {
      console.error('Error getting latest reading:', error);
      throw error;
    }
  }

  // Get historical data
  async getHistorical(deviceId, days = 7, aggregate = 'hour') {
    try {
      const since = new Date();
      since.setDate(since.getDate() - days);

      let readings;
      
      if (aggregate === 'hour') {
        // Get all readings since date
        const allReadings = await SensorData.findAll({
          where: {
            deviceId,
            timestamp: { [Op.gte]: since }
          },
          order: [['timestamp', 'ASC']]
        });
        
        // Aggregate by hour in JavaScript
        const aggregated = {};
        allReadings.forEach(r => {
          const hour = new Date(r.timestamp);
          hour.setMinutes(0, 0, 0);
          const key = hour.toISOString();
          
          if (!aggregated[key]) {
            aggregated[key] = {
              count: 0,
              totalPH: 0,
              totalTDS: 0,
              totalTemp: 0,
              timestamp: hour
            };
          }
          
          aggregated[key].count++;
          aggregated[key].totalPH += r.pH;
          aggregated[key].totalTDS += r.tds;
          aggregated[key].totalTemp += r.temperature;
        });
        
        readings = Object.values(aggregated).map(g => ({
          timestamp: g.timestamp,
          pH: parseFloat((g.totalPH / g.count).toFixed(2)),
          tds: Math.round(g.totalTDS / g.count),
          temperature: parseFloat((g.totalTemp / g.count).toFixed(1))
        }));
      } else {
        readings = await SensorData.findAll({
          where: {
            deviceId,
            timestamp: { [Op.gte]: since }
          },
          order: [['timestamp', 'ASC']]
        });
      }
      
      return readings;
    } catch (error) {
      console.error('Error getting historical data:', error);
      throw error;
    }
  }

  // Get dashboard statistics
  async getDashboardStats(timeRange = '24h') {
    try {
      const rangeMap = {
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
      };
      
      const since = new Date(Date.now() - (rangeMap[timeRange] || rangeMap['24h']));

      const stats = await SensorData.findAll({
        where: {
          timestamp: { [Op.gte]: since }
        },
        attributes: [
          [sequelize.fn('COUNT', sequelize.col('id')), 'totalReadings'],
          [sequelize.fn('AVG', sequelize.col('pH')), 'avgPH'],
          [sequelize.fn('AVG', sequelize.col('tds')), 'avgTDS'],
          [sequelize.fn('AVG', sequelize.col('temperature')), 'avgTemp'],
          [sequelize.fn('SUM', sequelize.literal("CASE WHEN qualityGrade = 'Premium' THEN 1 ELSE 0 END")), 'authenticCount'],
          [sequelize.fn('SUM', sequelize.literal("CASE WHEN qualityGrade = 'Invalid' THEN 1 ELSE 0 END")), 'fakeCount']
        ],
        raw: true
      });

      const result = stats[0] || {};
      
      // Calculate accuracy
      const total = (result.authenticCount || 0) + (result.fakeCount || 0);
      result.accuracy = total > 0 ? parseFloat((result.authenticCount / total * 100).toFixed(1)) : 0;
      
      // Round values
      result.avgPH = result.avgPH ? parseFloat(result.avgPH.toFixed(2)) : 0;
      result.avgTDS = result.avgTDS ? Math.round(result.avgTDS) : 0;
      result.avgTemp = result.avgTemp ? parseFloat(result.avgTemp.toFixed(1)) : 0;
      
      return result;
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      throw error;
    }
  }

  // Get all unique device IDs
  async getDevices() {
    try {
      const devices = await SensorData.findAll({
        attributes: [
          [sequelize.fn('DISTINCT', sequelize.col('deviceId')), 'deviceId']
        ],
        raw: true
      });
      
      return devices.map(d => d.deviceId);
    } catch (error) {
      console.error('Error getting devices:', error);
      throw error;
    }
  }

  // Batch insert multiple readings
  async batchCreate(readings) {
    try {
      const readingsToCreate = readings.map(r => ({
        deviceId: r.deviceId,
        pH: r.pH,
        tds: r.tds,
        temperature: r.temperature,
        timestamp: r.timestamp || new Date(),
        dataSource: 'queued',
        matchedProduct: r.mlResults?.matchedProduct || 'Unknown',
        confidence: r.mlResults?.confidence || 0,
        qualityGrade: r.mlResults?.qualityGrade || 'Invalid',
        safetyAlert: r.mlResults?.safetyAlert || false,
        recommendation: r.mlResults?.recommendation || '',
        mlResultsJson: r.mlResults || {}
      }));
      
      const created = await SensorData.bulkCreate(readingsToCreate);
      return created.length;
    } catch (error) {
      console.error('Error batch creating sensor data:', error);
      throw error;
    }
  }

  // Get readings by quality grade
  async getByQuality(quality, limit = 50) {
    try {
      const readings = await SensorData.findAll({
        where: { qualityGrade: quality },
        order: [['timestamp', 'DESC']],
        limit
      });
      return readings.map(r => r.toJSON());
    } catch (error) {
      console.error('Error getting readings by quality:', error);
      throw error;
    }
  }

  // Get readings by product
  async getByProduct(product, limit = 50) {
    try {
      const readings = await SensorData.findAll({
        where: { matchedProduct: product },
        order: [['timestamp', 'DESC']],
        limit
      });
      return readings.map(r => r.toJSON());
    } catch (error) {
      console.error('Error getting readings by product:', error);
      throw error;
    }
  }

  // Delete old data (for maintenance)
  async deleteOldData(days = 30) {
    try {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      
      const deleted = await SensorData.destroy({
        where: {
          timestamp: { [Op.lt]: cutoff }
        }
      });
      
      console.log(`Deleted ${deleted} records older than ${days} days`);
      return deleted;
    } catch (error) {
      console.error('Error deleting old data:', error);
      throw error;
    }
  }

  // Get database statistics
  async getDatabaseStats() {
    try {
      const total = await SensorData.count();
      const byQuality = await SensorData.findAll({
        attributes: [
          'qualityGrade',
          [sequelize.fn('COUNT', sequelize.col('qualityGrade')), 'count']
        ],
        group: ['qualityGrade'],
        raw: true
      });
      
      const byProduct = await SensorData.findAll({
        attributes: [
          'matchedProduct',
          [sequelize.fn('COUNT', sequelize.col('matchedProduct')), 'count']
        ],
        group: ['matchedProduct'],
        raw: true
      });
      
      const latest = await SensorData.findOne({
        order: [['timestamp', 'DESC']]
      });
      
      return {
        totalRecords: total,
        qualityDistribution: byQuality,
        productDistribution: byProduct,
        latestTimestamp: latest ? latest.timestamp : null
      };
    } catch (error) {
      console.error('Error getting database stats:', error);
      throw error;
    }
  }
}

module.exports = new SensorDataRepository();