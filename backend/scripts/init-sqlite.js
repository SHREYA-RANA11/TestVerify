// backend/scripts/init-sqlite.js
const path = require('path');
const fs = require('fs');

// Import from the correct relative path
const { initializeDatabase, SensorData } = require('../src/models/sqlite/schema');
const repository = require('../src/models/sqlite/repository');

async function initDatabase() {
  console.log('🔄 Initializing SQLite database...');
  console.log('=====================================');
  
  // Get the correct database path
  const dbPath = path.join(__dirname, '..', 'database.sqlite');
  console.log(`📁 Database will be created at: ${dbPath}`);
  
  // Check if database file already exists
  if (fs.existsSync(dbPath)) {
    console.log(`📁 Found existing database`);
    const stats = fs.statSync(dbPath);
    console.log(`   Size: ${(stats.size / 1024).toFixed(2)} KB`);
    
    const answer = await question('Do you want to overwrite it? (y/n): ');
    if (answer.toLowerCase() !== 'y') {
      console.log('❌ Initialization cancelled');
      process.exit(0);
    }
    
    // Delete existing file
    fs.unlinkSync(dbPath);
    console.log('🗑️  Deleted existing database');
  }
  
  // Initialize database
  console.log('\n🔄 Creating database schema...');
  const success = await initializeDatabase();
  if (!success) {
    console.error('❌ Failed to initialize database');
    process.exit(1);
  }
  
  // Insert sample data
  console.log('\n📝 Inserting sample data...');
  
  const sampleData = [
    {
      deviceId: "ESP32_001",
      pH: 6.5,
      tds: 280,
      temperature: 25.5,
      timestamp: new Date(),
      mlResults: {
        matchedProduct: "Turmeric",
        confidence: 94.5,
        qualityGrade: "Premium",
        safetyAlert: false,
        recommendation: "Excellent quality! Product meets all organic standards."
      },
      firmwareVersion: "1.0.0",
      batteryLevel: 85,
      signalStrength: -65
    },
    {
      deviceId: "ESP32_001",
      pH: 6.2,
      tds: 320,
      temperature: 24.8,
      timestamp: new Date(Date.now() - 3600000),
      mlResults: {
        matchedProduct: "Cumin",
        confidence: 87.2,
        qualityGrade: "Standard",
        safetyAlert: false,
        recommendation: "Good quality, but could be improved."
      },
      firmwareVersion: "1.0.0",
      batteryLevel: 84,
      signalStrength: -67
    },
    {
      deviceId: "ESP32_002",
      pH: 4.2,
      tds: 520,
      temperature: 25.0,
      timestamp: new Date(Date.now() - 7200000),
      mlResults: {
        matchedProduct: "Honey",
        confidence: 91.8,
        qualityGrade: "Premium",
        safetyAlert: false,
        recommendation: "Excellent quality! Pure honey detected."
      },
      firmwareVersion: "1.0.0",
      batteryLevel: 90,
      signalStrength: -70
    }
  ];
  
  for (const data of sampleData) {
    await repository.create(data);
    console.log(`   Inserted: ${data.deviceId} - ${data.mlResults.matchedProduct}`);
  }
  
  // Verify data
  const count = await SensorData.count();
  console.log(`\n✅ Inserted ${count} sample records`);
  
  // Show database stats
  console.log('\n📊 Database Statistics:');
  console.log(`   Total records: ${count}`);
  
  const devices = await repository.getDevices();
  console.log(`   Devices: ${devices.join(', ')}`);
  
  // Show file info
  console.log('\n📁 Database file:');
  console.log(`   Location: ${dbPath}`);
  
  if (fs.existsSync(dbPath)) {
    const stats = fs.statSync(dbPath);
    console.log(`   Size: ${(stats.size / 1024).toFixed(2)} KB`);
  }
  
  console.log('\n✅ Database initialization complete!');
  console.log('\n🚀 Next steps:');
  console.log('   1. Start your backend: npm run dev');
  console.log('   2. Browse the database: node tools/browse-sqlite.js');
  
  process.exit(0);
}

// Helper function to ask questions
function question(query) {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  return new Promise(resolve => rl.question(query, ans => {
    rl.close();
    resolve(ans);
  }));
}

// Run the initialization
initDatabase().catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});