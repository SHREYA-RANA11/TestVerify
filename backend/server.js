const app = require('./src/app');
const http = require('http');
const socketIo = require('socket.io');
const dotenv = require('dotenv');
const { setupSocketHandlers } = require('./src/services/socketService');
const logger = require('./src/utils/logger');

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3001", "http://localhost:3002"],
    methods: ["GET", "POST"],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

// Make io accessible to routes
app.set('io', io);

// Setup WebSocket handlers
setupSocketHandlers(io);

// Database connection based on environment
const DB_TYPE = process.env.DB_TYPE || 'mongodb';

if (DB_TYPE === 'sqlite') {
  // Use SQLite
  const sqlite3 = require('sqlite3').verbose();
  const path = require('path');
  
  const dbPath = process.env.DB_FILE || path.join(__dirname, 'database.sqlite');
  const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      logger.error('❌ SQLite connection error:', err);
      process.exit(1);
    } else {
      logger.info(`✅ Connected to SQLite database at: ${dbPath}`);
      
      // Initialize tables
      db.serialize(() => {
        db.run(`
          CREATE TABLE IF NOT EXISTS sensor_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sweet REAL,
            sour REAL,
            salty REAL,
            bitter REAL,
            pungent REAL,
            astringent REAL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        db.run(`
          CREATE TABLE IF NOT EXISTS test_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            test_id TEXT UNIQUE,
            herb_name TEXT,
            result TEXT,
            confidence REAL,
            blockchain_hash TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        db.run(`
          CREATE TABLE IF NOT EXISTS blockchain_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            test_id TEXT UNIQUE,
            block_hash TEXT,
            transaction_hash TEXT,
            block_number INTEGER,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        logger.info('✅ SQLite tables created/verified');
        
        // Start server after DB setup
        server.listen(PORT, () => {
          logger.info(`🚀 Server running on port ${PORT}`);
          logger.info(`📡 WebSocket server ready`);
        });
      });
    }
  });

  // Make db available to routes
  app.set('db', db);

} else {
  // Use MongoDB (default)
  const mongoose = require('mongoose');
  
  mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    maxPoolSize: 50,
    socketTimeoutMS: 45000,
    family: 4
  })
  .then(() => {
    logger.info('✅ Connected to MongoDB Atlas');
    
    // Start server after DB connection
    server.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`📡 WebSocket server ready`);
    });
  })
  .catch(err => {
    logger.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });
}

// Graceful shutdown
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

function gracefulShutdown() {
  logger.info('🔄 Received shutdown signal, closing connections...');
  
  server.close(() => {
    logger.info('HTTP server closed');
    
    if (DB_TYPE === 'sqlite') {
      // Close SQLite connection
      const db = app.get('db');
      if (db) {
        db.close((err) => {
          if (err) {
            logger.error('Error closing SQLite:', err);
          } else {
            logger.info('SQLite connection closed');
          }
          process.exit(0);
        });
      } else {
        process.exit(0);
      }
    } else {
      // Close MongoDB connection
      mongoose.connection.close(false, () => {
        logger.info('MongoDB connection closed');
        process.exit(0);
      });
    }
  });
  
  // Force close after 10 seconds
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
}