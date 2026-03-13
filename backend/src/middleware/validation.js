const validateSensorData = (req, res, next) => {
  const { deviceId, pH, tds, temperature, timestamp } = req.body;

  // Check if all required fields are present
  if (!deviceId || pH === undefined || tds === undefined || temperature === undefined) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      required: ['deviceId', 'pH', 'tds', 'temperature']
    });
  }

  // Validate deviceId format (alphanumeric + underscore, 5-20 chars)
  const deviceIdRegex = /^[A-Za-z0-9_]{5,20}$/;
  if (!deviceIdRegex.test(deviceId)) {
    return res.status(400).json({ 
      error: 'Invalid deviceId format. Use 5-20 alphanumeric characters or underscore.'
    });
  }

  // Validate pH range (0-14, with 2 decimal places)
  if (typeof pH !== 'number' || pH < 0 || pH > 14) {
    return res.status(400).json({ 
      error: 'pH must be a number between 0 and 14'
    });
  }

  // Validate TDS range (0-2000 ppm for organic testing)
  if (typeof tds !== 'number' || tds < 0 || tds > 2000) {
    return res.status(400).json({ 
      error: 'TDS must be a number between 0 and 2000 ppm'
    });
  }

  // Validate temperature range (-10 to 50°C)
  if (typeof temperature !== 'number' || temperature < -10 || temperature > 50) {
    return res.status(400).json({ 
      error: 'Temperature must be a number between -10 and 50°C'
    });
  }

  // Validate timestamp if provided
  if (timestamp) {
    const ts = new Date(timestamp);
    if (isNaN(ts.getTime())) {
      return res.status(400).json({ error: 'Invalid timestamp format' });
    }
  }

  // Add validated data to request for next middleware
  req.validatedData = {
    deviceId,
    pH: Number(pH.toFixed(2)),
    tds: Math.round(tds),
    temperature: Number(temperature.toFixed(1)),
    timestamp: timestamp ? new Date(timestamp) : new Date()
  };

  next();
};

// Batch validation for multiple readings
const validateBatchData = (req, res, next) => {
  const { readings } = req.body;

  if (!Array.isArray(readings) || readings.length === 0) {
    return res.status(400).json({ error: 'Readings array is required and cannot be empty' });
  }

  if (readings.length > 100) {
    return res.status(400).json({ error: 'Maximum 100 readings per batch' });
  }

  const validatedReadings = [];
  const errors = [];

  readings.forEach((reading, index) => {
    const { deviceId, pH, tds, temperature } = reading;

    if (!deviceId || pH === undefined || tds === undefined || temperature === undefined) {
      errors.push(`Reading ${index}: Missing required fields`);
      return;
    }

    if (pH < 0 || pH > 14) {
      errors.push(`Reading ${index}: pH out of range`);
      return;
    }

    if (tds < 0 || tds > 2000) {
      errors.push(`Reading ${index}: TDS out of range`);
      return;
    }

    validatedReadings.push({
      deviceId,
      pH: Number(pH.toFixed(2)),
      tds: Math.round(tds),
      temperature: Number(temperature.toFixed(1)),
      timestamp: reading.timestamp ? new Date(reading.timestamp) : new Date()
    });
  });

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  req.validatedBatch = validatedReadings;
  next();
};

module.exports = { validateSensorData, validateBatchData };