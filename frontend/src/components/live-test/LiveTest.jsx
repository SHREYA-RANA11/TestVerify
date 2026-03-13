import React, { useState, useEffect } from 'react';
import { Play, StopCircle, Download, RefreshCw, Activity } from 'lucide-react';
import SensorDisplay from './SensorDisplay';
import TestControls from './TestControls';
import ResultDisplay from './ResultDisplay';

const LiveTest = () => {
  const [isTesting, setIsTesting] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('Turmeric');
  const [currentReading, setCurrentReading] = useState(null);
  const [testHistory, setTestHistory] = useState([]);
  const [autoMode, setAutoMode] = useState(false);

  useEffect(() => {
    let interval;
    if (isTesting && autoMode) {
      interval = setInterval(() => {
        const mockReading = generateMockReading(selectedProduct);
        setCurrentReading(mockReading);
        setTestHistory(prev => [mockReading, ...prev].slice(0, 10));
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isTesting, autoMode, selectedProduct]);

  const generateMockReading = (product) => {
    const baseValues = {
      'Turmeric': { pH: 6.5, tds: 280, temp: 25.5 },
      'Cumin': { pH: 6.2, tds: 320, temp: 24.8 },
      'Coriander': { pH: 6.8, tds: 220, temp: 23.5 },
      'Milk': { pH: 6.7, tds: 380, temp: 4.5 },
      'Honey': { pH: 4.2, tds: 520, temp: 25.0 }
    };

    const base = baseValues[product] || baseValues['Turmeric'];
    
    return {
      id: Date.now(),
      pH: (base.pH + (Math.random() - 0.5) * 0.5).toFixed(2),
      tds: base.tds + Math.floor((Math.random() - 0.5) * 30),
      temperature: (base.temp + (Math.random() - 0.5) * 2).toFixed(1),
      timestamp: new Date().toLocaleTimeString(),
      matchedProduct: product,
      confidence: (85 + Math.random() * 10).toFixed(1),
      qualityGrade: Math.random() > 0.3 ? 'Premium' : 'Standard'
    };
  };

  const startTest = () => {
    setIsTesting(true);
    if (!autoMode) {
      const reading = generateMockReading(selectedProduct);
      setCurrentReading(reading);
      setTestHistory(prev => [reading, ...prev].slice(0, 10));
    }
  };

  const stopTest = () => {
    setIsTesting(false);
  };

  const exportResults = () => {
    alert('Exporting test results...');
  };

  return (
    <div className="live-test">
      <h1>
        <Activity className="header-icon" />
        Live Testing
      </h1>

      <TestControls
        selectedProduct={selectedProduct}
        onProductChange={setSelectedProduct}
        isTesting={isTesting}
        onStart={startTest}
        onStop={stopTest}
        autoMode={autoMode}
        onAutoModeChange={setAutoMode}
      />

      <div className="test-layout">
        <div className="test-main">
          <SensorDisplay reading={currentReading} />
          <ResultDisplay reading={currentReading} isTesting={isTesting} />
        </div>

        <div className="test-history-panel">
          <div className="panel-header">
            <h3>Recent Tests</h3>
            <button className="export-btn" onClick={exportResults} disabled={testHistory.length === 0}>
              <Download size={16} />
              Export
            </button>
          </div>
          
          {testHistory.length === 0 ? (
            <div className="empty-history">
              <p>No tests yet. Click Start to begin.</p>
            </div>
          ) : (
            <div className="history-list">
              {testHistory.map((test, index) => (
                <div key={index} className={`history-item ${test.qualityGrade.toLowerCase()}`}>
                  <div className="history-time">{test.timestamp}</div>
                  <div className="history-details">
                    <span className="product">{test.matchedProduct}</span>
                    <span className="values">pH: {test.pH} | TDS: {test.tds}</span>
                  </div>
                  <div className={`badge ${test.qualityGrade.toLowerCase()}`}>
                    {test.qualityGrade}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveTest;