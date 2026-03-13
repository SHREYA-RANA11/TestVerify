// backend/src/models/sqlite/schema.js
const { Sequelize, DataTypes } = require('sequelize');

// Initialize SQLite database
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite', // File where data is stored
  logging: false, // Set to true to see SQL queries
  define: {
    timestamps: true, // Adds createdAt and updatedAt
  }
});

// Define SensorData model
const SensorData = sequelize.define('SensorData', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  deviceId: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      is: /^[A-Za-z0-9_]{5,20}$/i
    }
  },
  pH: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 14
    }
  },
  tds: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
      max: 2000
    }
  },
  temperature: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: -10,
      max: 50
    }
  },
  timestamp: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  },
  // ML Results as separate columns
  matchedProduct: {
    type: DataTypes.STRING,
    defaultValue: 'Unknown'
  },
  confidence: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  qualityGrade: {
    type: DataTypes.ENUM('Premium', 'Standard', 'Low', 'Invalid'),
    defaultValue: 'Invalid'
  },
  safetyAlert: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  recommendation: {
    type: DataTypes.TEXT
  },
  // Metadata
  firmwareVersion: {
    type: DataTypes.STRING
  },
  batteryLevel: {
    type: DataTypes.INTEGER,
    validate: {
      min: 0,
      max: 100
    }
  },
  signalStrength: {
    type: DataTypes.INTEGER,
    validate: {
      min: -100,
      max: 0
    }
  },
  dataSource: {
    type: DataTypes.ENUM('live', 'queued', 'manual'),
    defaultValue: 'live'
  },
  // Store complete ML results as JSON for flexibility
  mlResultsJson: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  indexes: [
    {
      name: 'idx_device_timestamp',
      fields: ['deviceId', 'timestamp']
    },
    {
      name: 'idx_timestamp',
      fields: ['timestamp']
    },
    {
      name: 'idx_product',
      fields: ['matchedProduct']
    },
    {
      name: 'idx_quality',
      fields: ['qualityGrade']
    }
  ]
});

// Define User model (optional - for authentication)
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  username: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    unique: true,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  passwordHash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  subscriptionTier: {
    type: DataTypes.ENUM('free', 'premium', 'enterprise'),
    defaultValue: 'free'
  }
});

// Sync all models with database
async function initializeDatabase() {
  try {
    await sequelize.authenticate();
    console.log('✅ SQLite connection established');
    
    // Create tables if they don't exist
    await sequelize.sync({ alter: true });
    console.log('✅ Database schema synchronized');
    
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to SQLite:', error);
    return false;
  }
}

module.exports = {
  sequelize,
  SensorData,
  User,
  initializeDatabase
};