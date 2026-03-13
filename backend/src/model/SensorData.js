const mongoose = require('mongoose');

// Define the schema for sensor data
const sensorDataSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: [true, 'Device ID is required'],
    index: true,
    uppercase: true,
    trim: true,
    minlength: 5,
    maxlength: 20,
    match: /^[A-Z0-9_]+$/
  },
  
  pH: {
    type: Number,
    required: [true, 'pH value is required'],
    min: [0, 'pH cannot be below 0'],
    max: [14, 'pH cannot exceed 14'],
    set: v => Math.round(v * 100) / 100 // Store with 2 decimal places
  },
  
  tds: {
    type: Number,
    required: [true, 'TDS value is required'],
    min: [0, 'TDS cannot be negative'],
    max: [2000, 'TDS exceeds maximum range'],
    set: v => Math.round(v) // Store as integer
  },
  
  temperature: {
    type: Number,
    required: [true, 'Temperature is required'],
    min: [-10, 'Temperature too low'],
    max: [50, 'Temperature too high'],
    set: v => Math.round(v * 10) / 10 // Store with 1 decimal place
  },
  
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  
  // ML results (populated after processing)
  mlResults: {
    matchedProduct: {
      type: String,
      enum: ['Turmeric', 'Cumin', 'Coriander', 'Milk', 'Honey', 'Unknown']
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100
    },
    qualityGrade: {
      type: String,
      enum: ['Premium', 'Standard', 'Low', 'Invalid']
    },
    safetyAlert: {
      type: Boolean,
      default: false
    },
    recommendation: String,
    processingTime: Number // in milliseconds
  },
  
  // Metadata
  metadata: {
    firmwareVersion: String,
    batteryLevel: {
      type: Number,
      min: 0,
      max: 100
    },
    signalStrength: {
      type: Number,
      min: -100,
      max: 0
    },
    dataSource: {
      type: String,
      enum: ['live', 'queued', 'manual'],
      default: 'live'
    }
  },
  
  // For queued data from ESP32
  retryCount: {
    type: Number,
    default: 0,
    max: 5
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index for efficient queries
sensorDataSchema.index({ deviceId: 1, timestamp: -1 });
sensorDataSchema.index({ 'mlResults.matchedProduct': 1, timestamp: -1 });

// Virtual for formatted date
sensorDataSchema.virtual('formattedDate').get(function() {
  return this.timestamp.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
});

// Static method to get latest reading per device
sensorDataSchema.statics.getLatestPerDevice = async function() {
  return this.aggregate([
    { $sort: { timestamp: -1 } },
    { $group: {
        _id: '$deviceId',
        latestReading: { $first: '$$ROOT' }
    }},
    { $replaceRoot: { newRoot: '$latestReading' } }
  ]);
};

// Static method to get statistics for dashboard
sensorDataSchema.statics.getDashboardStats = async function(timeRange = '24h') {
  const timeRangeMap = {
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000
  };

  const since = new Date(Date.now() - (timeRangeMap[timeRange] || timeRangeMap['24h']));

  return this.aggregate([
    { $match: { timestamp: { $gte: since } } },
    { $group: {
        _id: null,
        totalReadings: { $sum: 1 },
        avgPH: { $avg: '$pH' },
        avgTDS: { $avg: '$tds' },
        avgTemp: { $avg: '$temperature' },
        authenticCount: {
          $sum: { $cond: [{ $eq: ['$mlResults.qualityGrade', 'Premium'] }, 1, 0] }
        },
        fakeCount: {
          $sum: { $cond: [{ $eq: ['$mlResults.qualityGrade', 'Invalid'] }, 1, 0] }
        }
    }},
    { $project: {
        totalReadings: 1,
        avgPH: { $round: ['$avgPH', 2] },
        avgTDS: { $round: ['$avgTDS', 0] },
        avgTemp: { $round: ['$avgTemp', 1] },
        authenticCount: 1,
        fakeCount: 1,
        accuracy: {
          $round: [{
            $multiply: [
              { $divide: ['$authenticCount', { $max: ['$totalReadings', 1] }] },
              100
            ]
          }, 1]
        }
    }}
  ]);
};

// Create the model
const SensorData = mongoose.model('SensorData', sensorDataSchema);

module.exports = SensorData;