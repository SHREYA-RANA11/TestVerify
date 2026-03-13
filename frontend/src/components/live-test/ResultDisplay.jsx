import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Award } from 'lucide-react';

const ResultDisplay = ({ reading, isTesting }) => {
  if (!reading && !isTesting) {
    return (
      <div className="result-display placeholder">
        <Award size={48} className="placeholder-icon" />
        <p>Select a product and click Start Test to begin</p>
      </div>
    );
  }

  if (isTesting && !reading) {
    return (
      <div className="result-display testing">
        <div className="testing-spinner"></div>
        <p>Testing in progress...</p>
      </div>
    );
  }

  if (!reading) return null;

  const getQualityIcon = () => {
    switch(reading.qualityGrade) {
      case 'Premium': return <CheckCircle className="result-icon premium" />;
      case 'Standard': return <CheckCircle className="result-icon standard" />;
      case 'Low': return <AlertTriangle className="result-icon low" />;
      case 'Invalid': return <XCircle className="result-icon invalid" />;
      default: return null;
    }
  };

  return (
    <div className={`result-display ${reading.qualityGrade.toLowerCase()}`}>
      <div className="result-header">
        {getQualityIcon()}
        <h3>Test Result</h3>
      </div>
      
      <div className="result-content">
        <div className="product-match">
          <span className="label">Matched Product:</span>
          <span className="value">{reading.matchedProduct}</span>
        </div>
        
        <div className="confidence-section">
          <span className="label">Confidence:</span>
          <div className="confidence-bar-container">
            <div className="confidence-bar">
              <div 
                className="confidence-fill" 
                style={{ width: `${reading.confidence}%` }}
              ></div>
            </div>
            <span className="confidence-value">{reading.confidence}%</span>
          </div>
        </div>
        
        <div className="quality-grade">
          <span className="label">Quality Grade:</span>
          <span className={`grade-badge ${reading.qualityGrade.toLowerCase()}`}>
            {reading.qualityGrade}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ResultDisplay;