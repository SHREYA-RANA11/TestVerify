// backend/tools/browse-sqlite.js
const { SensorData, sequelize } = require('../src/models/sqlite/schema');
const { Op } = require('sequelize');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function browseDatabase() {
  console.log('\n📊 SQLite Database Browser - Organic Authenticity Tester');
  console.log('========================================================');
  
  while (true) {
    console.log('\n📋 Main Menu:');
    console.log('  1. Show recent readings');
    console.log('  2. Show all devices');
    console.log('  3. Show database statistics');
    console.log('  4. Search by device ID');
    console.log('  5. Show premium quality products');
    console.log('  6. Show invalid/fake products');
    console.log('  7. Search by product name');
    console.log('  8. Show readings by date range');
    console.log('  9. Export data to CSV');
    console.log('  10. Database maintenance');
    console.log('  0. Exit');
    
    const choice = await question('\nSelect option: ');
    
    switch (choice) {
      case '1':
        await showRecentReadings();
        break;
      case '2':
        await showDevices();
        break;
      case '3':
        await showStats();
        break;
      case '4':
        await searchByDevice();
        break;
      case '5':
        await showByQuality('Premium');
        break;
      case '6':
        await showByQuality('Invalid');
        break;
      case '7':
        await searchByProduct();
        break;
      case '8':
        await searchByDateRange();
        break;
      case '9':
        await exportToCSV();
        break;
      case '10':
        await maintenanceMenu();
        break;
      case '0':
        console.log('👋 Goodbye!');
        process.exit(0);
      default:
        console.log('❌ Invalid option');
    }
  }
}

async function showRecentReadings(limit = 10) {
  const readings = await SensorData.findAll({
    order: [['timestamp', 'DESC']],
    limit
  });
  
  console.log(`\n📈 Last ${readings.length} readings:`);
  console.log('-'.repeat(80));
  
  readings.forEach(r => {
    const time = r.timestamp.toLocaleString();
    console.log(`[${time}] ${r.deviceId}`);
    console.log(`   pH: ${r.pH.toFixed(2)} | TDS: ${r.tds}ppm | Temp: ${r.temperature}°C`);
    console.log(`   Product: ${r.matchedProduct} (${r.confidence.toFixed(1)}%) - ${r.qualityGrade}`);
    console.log('-'.repeat(80));
  });
}

async function showDevices() {
  const devices = await SensorData.findAll({
    attributes: [
      [sequelize.fn('DISTINCT', sequelize.col('deviceId')), 'deviceId']
    ],
    raw: true
  });
  
  console.log('\n📱 Registered Devices:');
  console.log('-'.repeat(40));
  
  for (const d of devices) {
    const count = await SensorData.count({ where: { deviceId: d.deviceId } });
    const lastReading = await SensorData.findOne({
      where: { deviceId: d.deviceId },
      order: [['timestamp', 'DESC']]
    });
    
    console.log(`Device: ${d.deviceId}`);
    console.log(`   Total readings: ${count}`);
    console.log(`   Last reading: ${lastReading?.timestamp.toLocaleString() || 'N/A'}`);
    console.log('-'.repeat(40));
  }
}

async function showStats() {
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
  
  const avgPH = await SensorData.findOne({
    attributes: [[sequelize.fn('AVG', sequelize.col('pH')), 'avg']],
    raw: true
  });
  
  const avgTDS = await SensorData.findOne({
    attributes: [[sequelize.fn('AVG', sequelize.col('tds')), 'avg']],
    raw: true
  });
  
  const latest = await SensorData.findOne({
    order: [['timestamp', 'DESC']]
  });
  
  console.log('\n📊 Database Statistics:');
  console.log('='.repeat(50));
  console.log(`📁 Database: ${process.cwd()}\\database.sqlite`);
  console.log(`📊 Total Records: ${total}`);
  console.log(`📈 Average pH: ${avgPH?.avg?.toFixed(2) || 'N/A'}`);
  console.log(`📈 Average TDS: ${Math.round(avgTDS?.avg) || 'N/A'} ppm`);
  console.log(`⏰ Last Reading: ${latest?.timestamp.toLocaleString() || 'N/A'}`);
  
  console.log('\n⭐ Quality Distribution:');
  byQuality.forEach(q => {
    const percentage = ((q.count / total) * 100).toFixed(1);
    console.log(`   ${q.qualityGrade}: ${q.count} (${percentage}%)`);
  });
  
  console.log('\n📦 Product Distribution:');
  byProduct.forEach(p => {
    console.log(`   ${p.matchedProduct}: ${p.count}`);
  });
  
  console.log('='.repeat(50));
}

async function searchByDevice() {
  const deviceId = await question('Enter device ID: ');
  
  const readings = await SensorData.findAll({
    where: { deviceId },
    order: [['timestamp', 'DESC']],
    limit: 20
  });
  
  if (readings.length === 0) {
    console.log('❌ No readings found for this device');
    return;
  }
  
  console.log(`\n📊 Readings for ${deviceId} (last ${readings.length}):`);
  console.log('-'.repeat(80));
  
  readings.forEach(r => {
    console.log(`${r.timestamp.toLocaleString()}`);
    console.log(`   pH: ${r.pH.toFixed(2)} | TDS: ${r.tds}ppm | Temp: ${r.temperature}°C`);
    console.log(`   ${r.matchedProduct} - ${r.qualityGrade} (${r.confidence.toFixed(1)}%)`);
    if (r.safetyAlert) {
      console.log(`   ⚠️  SAFETY ALERT!`);
    }
    console.log('-'.repeat(80));
  });
}

async function showByQuality(quality) {
  const readings = await SensorData.findAll({
    where: { qualityGrade: quality },
    order: [['timestamp', 'DESC']],
    limit: 20
  });
  
  console.log(`\n${quality === 'Premium' ? '⭐' : '❌'} ${quality} Products:`);
  console.log('-'.repeat(80));
  
  readings.forEach(r => {
    console.log(`${r.timestamp.toLocaleString()} - ${r.deviceId}`);
    console.log(`   ${r.matchedProduct} (${r.confidence.toFixed(1)}%)`);
    console.log(`   pH: ${r.pH.toFixed(2)} | TDS: ${r.tds}ppm`);
    console.log('-'.repeat(40));
  });
}

async function searchByProduct() {
  const product = await question('Enter product name: ');
  
  const readings = await SensorData.findAll({
    where: { 
      matchedProduct: {
        [Op.like]: `%${product}%`
      }
    },
    order: [['timestamp', 'DESC']],
    limit: 20
  });
  
  if (readings.length === 0) {
    console.log('❌ No readings found for this product');
    return;
  }
  
  console.log(`\n📦 Readings for "${product}":`);
  console.log('-'.repeat(80));
  
  readings.forEach(r => {
    console.log(`${r.timestamp.toLocaleString()} - ${r.deviceId}`);
    console.log(`   ${r.matchedProduct} - ${r.qualityGrade} (${r.confidence.toFixed(1)}%)`);
    console.log(`   pH: ${r.pH.toFixed(2)} | TDS: ${r.tds}ppm`);
    console.log('-'.repeat(40));
  });
}

async function searchByDateRange() {
  const startDate = await question('Start date (YYYY-MM-DD): ');
  const endDate = await question('End date (YYYY-MM-DD): ');
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  
  const readings = await SensorData.findAll({
    where: {
      timestamp: {
        [Op.between]: [start, end]
      }
    },
    order: [['timestamp', 'DESC']]
  });
  
  console.log(`\n📊 Readings from ${startDate} to ${endDate}:`);
  console.log(`Total: ${readings.length} records`);
  console.log('-'.repeat(80));
  
  // Group by day
  const byDay = {};
  readings.forEach(r => {
    const day = r.timestamp.toISOString().split('T')[0];
    byDay[day] = (byDay[day] || 0) + 1;
  });
  
  Object.entries(byDay).forEach(([day, count]) => {
    console.log(`${day}: ${count} readings`);
  });
}

async function exportToCSV() {
  const limit = await question('Number of records to export (max 1000): ');
  const filename = await question('Output filename (default: export.csv): ') || 'export.csv';
  
  const readings = await SensorData.findAll({
    order: [['timestamp', 'DESC']],
    limit: Math.min(parseInt(limit) || 100, 1000)
  });
  
  // Create CSV header
  const headers = ['Timestamp', 'DeviceID', 'pH', 'TDS', 'Temperature', 'Product', 'Confidence', 'Quality', 'SafetyAlert'];
  const csvRows = [headers.join(',')];
  
  // Add data rows
  readings.forEach(r => {
    const row = [
      r.timestamp.toISOString(),
      r.deviceId,
      r.pH,
      r.tds,
      r.temperature,
      r.matchedProduct,
      r.confidence,
      r.qualityGrade,
      r.safetyAlert
    ];
    csvRows.push(row.join(','));
  });
  
  const fs = require('fs');
  fs.writeFileSync(filename, csvRows.join('\n'));
  
  console.log(`✅ Exported ${readings.length} records to ${filename}`);
}

async function maintenanceMenu() {
  console.log('\n🔧 Database Maintenance:');
  console.log('  1. Delete old records');
  console.log('  2. Vacuum database (optimize size)');
  console.log('  3. Show database size');
  console.log('  4. Back to main menu');
  
  const choice = await question('\nSelect option: ');
  
  switch (choice) {
    case '1':
      const days = await question('Delete records older than (days): ');
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - parseInt(days));
      
      const deleted = await SensorData.destroy({
        where: {
          timestamp: { [Op.lt]: cutoff }
        }
      });
      
      console.log(`✅ Deleted ${deleted} records`);
      break;
      
    case '2':
      await sequelize.query('VACUUM');
      console.log('✅ Database vacuumed');
      break;
      
    case '3':
      const fs = require('fs');
      const stats = fs.statSync('./database.sqlite');
      console.log(`📁 Database size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
      break;
      
    case '4':
      return;
  }
}

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

// Run the browser
browseDatabase().catch(console.error);