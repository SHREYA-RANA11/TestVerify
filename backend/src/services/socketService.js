const logger = require('../utils/logger');

// ============================================
// STEP 4: Real-time WebSocket Communication
// ============================================

class SocketService {
  constructor() {
    this.io = null;
    this.connectedClients = new Map();
    this.esp32Devices = new Map();
  }

  initialize(io) {
    this.io = io;
    
    io.on('connection', (socket) => {
      this.handleConnection(socket);
    });
  }

  handleConnection(socket) {
    const clientId = socket.id;
    logger.info(`🔌 New client connected: ${clientId}`);
    
    // Store client info
    this.connectedClients.set(clientId, {
      id: clientId,
      connectedAt: new Date(),
      lastActivity: new Date()
    });

    // Send current connection stats
    socket.emit('connection-stats', {
      connectedClients: this.connectedClients.size,
      activeESP32: this.esp32Devices.size
    });

    // Handle ESP32 device registration
    socket.on('register-esp32', (data) => {
      const { deviceId, firmware, battery } = data;
      
      this.esp32Devices.set(deviceId, {
        socketId: clientId,
        deviceId,
        firmware,
        battery,
        lastSeen: new Date()
      });

      logger.info(`📡 ESP32 registered: ${deviceId}`);
      
      // Broadcast ESP32 status to all dashboards
      io.emit('esp32-status', {
        connected: true,
        deviceId,
        totalDevices: this.esp32Devices.size
      });

      socket.emit('esp32-registered', { 
        success: true, 
        deviceId 
      });
    });

    // Handle sensor data from ESP32 via WebSocket (alternative to HTTP)
    socket.on('sensor-data', (data) => {
      logger.debug(`📊 Sensor data received via WebSocket:`, data);
      
      // Broadcast to all dashboards
      socket.broadcast.emit('new-sensor-reading', {
        ...data,
        receivedAt: new Date()
      });
    });

    // Handle ping from clients
    socket.on('ping', () => {
      const client = this.connectedClients.get(clientId);
      if (client) {
        client.lastActivity = new Date();
      }
      socket.emit('pong', { timestamp: new Date() });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      logger.info(`🔌 Client disconnected: ${clientId}`);
      
      // Remove from connected clients
      this.connectedClients.delete(clientId);
      
      // Check if this was an ESP32
      for (const [deviceId, device] of this.esp32Devices.entries()) {
        if (device.socketId === clientId) {
          this.esp32Devices.delete(deviceId);
          
          // Broadcast disconnection
          io.emit('esp32-status', {
            connected: false,
            deviceId,
            totalDevices: this.esp32Devices.size
          });
          
          logger.info(`📡 ESP32 disconnected: ${deviceId}`);
          break;
        }
      }
    });
  }

  // Broadcast new sensor data to all connected dashboards
  broadcastSensorData(data) {
    if (!this.io) return;

    this.io.emit('sensor-data', {
      ...data,
      broadcastTime: new Date()
    });

    logger.debug(`📢 Broadcasted sensor data to ${this.connectedClients.size} clients`);
  }

  // Send notification to specific client
  notifyClient(clientId, event, data) {
    if (!this.io) return;

    const socket = this.io.sockets.sockets.get(clientId);
    if (socket) {
      socket.emit(event, data);
      return true;
    }
    return false;
  }

  // Get connection statistics
  getStats() {
    return {
      totalClients: this.connectedClients.size,
      totalESP32: this.esp32Devices.size,
      esp32Devices: Array.from(this.esp32Devices.values()).map(d => ({
        deviceId: d.deviceId,
        lastSeen: d.lastSeen,
        battery: d.battery
      }))
    };
  }
}

const socketService = new SocketService();

function setupSocketHandlers(io) {
  socketService.initialize(io);
}

module.exports = { socketService, setupSocketHandlers };