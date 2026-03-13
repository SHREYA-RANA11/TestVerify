const referenceData = require('./referenceData.json');
const axios = require('axios');
const logger = require('../utils/logger');

class MLService {
  constructor() {
    this.referenceData = referenceData.products;
    this.safetyLimits = referenceData.safetyLimits;
    this.usePythonML = process.env.USE_PYTHON_ML === 'true';
    this.pythonServiceUrl = process.env.ML_SERVICE_URL;
  }

  // ============================================
  // STEP 5: Machine Learning Processing
  // ============================================

  // Main prediction method
  async predict(readings) {
    const startTime = Date.now();

    try {
      if (this.usePythonML) {
        // Option B: Python microservice
        return await this.predictWithPython(readings);
      } else {
        // Option A: Integrated Node.js KNN
        return this.predictWithNode(readings);
      }
    } catch (error) {
      logger.error('ML prediction error:', error);
      return this.getFallbackPrediction(readings);
    } finally {
      logger.debug(`ML processing time: ${Date.now() - startTime}ms`);
    }
  }

  // Option A: Integrated KNN implementation
  predictWithNode({ pH, tds, temperature }) {
    const readings = [pH, tds, temperature];
    const results = [];

    // Calculate Euclidean distance to each product's mean
    for (const [productName, product] of Object.entries(this.referenceData)) {
      const distance = this.calculateEuclideanDistance(
        readings,
        product.mean,
        product.std
      );

      const confidence = this.calculateConfidence(distance);
      
      // Determine quality grade
      const qualityGrade = this.determineQualityGrade(
        readings,
        product.optimalRanges,
        product.qualityThresholds,
        confidence
      );

      // Check safety limits
      const safetyAlert = this.checkSafety(readings);

      // Generate recommendation
      const recommendation = this.generateRecommendation(
        readings,
        product.optimalRanges,
        qualityGrade
      );

      results.push({
        product: productName,
        confidence,
        distance,
        qualityGrade,
        safetyAlert,
        recommendation
      });
    }

    // Sort by confidence (highest first) and take top match
    results.sort((a, b) => b.confidence - a.confidence);
    const bestMatch = results[0];

    // Weight by distance for final confidence
    if (results.length > 1) {
      const totalInverseDistance = results.reduce((sum, r) => 
        sum + (1 / (r.distance + 0.001)), 0
      );
      
      bestMatch.confidence = (1 / (bestMatch.distance + 0.001)) / totalInverseDistance * 100;
    }

    return {
      matchedProduct: bestMatch.product,
      confidence: Math.round(bestMatch.confidence * 100) / 100,
      qualityGrade: bestMatch.qualityGrade,
      safetyAlert: bestMatch.safetyAlert,
      recommendation: bestMatch.recommendation,
      allMatches: results.slice(0, 3).map(r => ({
        product: r.product,
        confidence: Math.round(r.confidence * 100) / 100
      }))
    };
  }

  // Option B: Python microservice
  async predictWithPython(readings) {
    try {
      const response = await axios.post(this.pythonServiceUrl, readings, {
        timeout: 5000,
        headers: { 'Content-Type': 'application/json' }
      });

      return response.data;
    } catch (error) {
      logger.error('Python ML service error:', error);
      throw error;
    }
  }

  // Euclidean distance calculation with normalization
  calculateEuclideanDistance(readings, mean, std) {
    if (readings.length !== mean.length) {
      throw new Error('Dimension mismatch');
    }

    let sum = 0;
    for (let i = 0; i < readings.length; i++) {
      // Normalize by standard deviation
      const normalizedDiff = (readings[i] - mean[i]) / (std[i] || 1);
      sum += normalizedDiff * normalizedDiff;
    }

    return Math.sqrt(sum);
  }

  // Convert distance to confidence percentage
  calculateConfidence(distance) {
    // Using sigmoid function: 1 / (1 + e^(distance/2 - 3))
    const confidence = 1 / (1 + Math.exp(distance / 2 - 3));
    return confidence * 100;
  }

  // Determine quality grade based on readings and thresholds
  determineQualityGrade(readings, optimalRanges, thresholds, confidence) {
    // Check if within optimal ranges
    const [pH, tds, temp] = readings;
    
    const pHInRange = pH >= optimalRanges.pH[0] && pH <= optimalRanges.pH[1];
    const tdsInRange = tds >= optimalRanges.tds[0] && tds <= optimalRanges.tds[1];
    const tempInRange = temp >= optimalRanges.temperature[0] && temp <= optimalRanges.temperature[1];

    const allInRange = pHInRange && tdsInRange && tempInRange;

    if (allInRange && confidence >= thresholds.Premium) {
      return 'Premium';
    } else if (confidence >= thresholds.Standard) {
      return 'Standard';
    } else if (confidence >= thresholds.Low) {
      return 'Low';
    } else {
      return 'Invalid';
    }
  }

  // Check safety limits
  checkSafety({ pH, tds }) {
    return {
      isAlert: tds > this.safetyLimits.maxTDS || 
               pH < this.safetyLimits.minPH || 
               pH > this.safetyLimits.maxPH,
      warnings: []
    };
  }

  // Generate recommendation based on readings
  generateRecommendation(readings, optimalRanges, qualityGrade) {
    const [pH, tds, temp] = readings;
    const recommendations = [];

    if (qualityGrade === 'Premium') {
      recommendations.push('Excellent quality! Product meets all organic standards.');
    } else if (qualityGrade === 'Standard') {
      recommendations.push('Good quality, but could be improved.');
    } else if (qualityGrade === 'Low') {
      recommendations.push('Quality below expected standards. Verify source.');
    } else {
      recommendations.push('Product does not match reference samples. Possible adulteration.');
    }

    // Specific recommendations
    if (pH < optimalRanges.pH[0]) {
      recommendations.push('pH is too low - may indicate acidity issues');
    } else if (pH > optimalRanges.pH[1]) {
      recommendations.push('pH is too high - may indicate alkalinity issues');
    }

    if (tds < optimalRanges.tds[0]) {
      recommendations.push('TDS is low - may be diluted');
    } else if (tds > optimalRanges.tds[1]) {
      recommendations.push('TDS is high - possible contamination');
    }

    return recommendations.join(' ');
  }

  // Fallback prediction when ML fails
  getFallbackPrediction(readings) {
    return {
      matchedProduct: 'Unknown',
      confidence: 0,
      qualityGrade: 'Invalid',
      safetyAlert: { isAlert: false, warnings: [] },
      recommendation: 'Unable to process ML prediction. Using basic validation only.',
      allMatches: []
    };
  }
}

module.exports = new MLService();