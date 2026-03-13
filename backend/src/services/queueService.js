const amqp = require('amqplib');
const logger = require('../utils/logger');

class QueueService {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.queue = 'sensor_data';
  }

  async connect() {
    try {
      this.connection = await amqp.connect(process.env.RABBITMQ_URL);
      this.channel = await this.connection.createChannel();
      
      await this.channel.assertQueue(this.queue, {
        durable: true,
        maxPriority: 10
      });

      logger.info('✅ Connected to RabbitMQ');
      
      this.connection.on('close', () => {
        logger.error('RabbitMQ connection closed');
        setTimeout(() => this.connect(), 5000);
      });

    } catch (error) {
      logger.error('❌ RabbitMQ connection error:', error);
      setTimeout(() => this.connect(), 5000);
    }
  }

  async publish(data, priority = 5) {
    if (!this.channel) {
      await this.connect();
    }

    try {
      this.channel.sendToQueue(
        this.queue,
        Buffer.from(JSON.stringify(data)),
        {
          persistent: true,
          priority,
          timestamp: Date.now()
        }
      );
      logger.debug('📤 Published to queue');
    } catch (error) {
      logger.error('Failed to publish to queue:', error);
    }
  }

  async consume(callback) {
    if (!this.channel) {
      await this.connect();
    }

    this.channel.consume(this.queue, async (msg) => {
      if (msg !== null) {
        try {
          const data = JSON.parse(msg.content.toString());
          await callback(data);
          this.channel.ack(msg);
        } catch (error) {
          logger.error('Error processing message:', error);
          // Reject and requeue if it's a temporary error
          this.channel.nack(msg, false, true);
        }
      }
    });
  }
}

module.exports = new QueueService();