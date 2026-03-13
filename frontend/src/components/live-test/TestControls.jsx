import React from 'react';
import { Play, StopCircle, RefreshCw } from 'lucide-react';
import { PRODUCTS } from '../../config';

const TestControls = ({
  selectedProduct,
  onProductChange,
  isTesting,
  onStart,
  onStop,
  autoMode,
  onAutoModeChange
}) => {
  return (
    <div className="test-controls">
      <div className="control-group">
        <label>Select Product:</label>
        <select 
          value={selectedProduct} 
          onChange={(e) => onProductChange(e.target.value)}
          disabled={isTesting}
          className="product-select"
        >
          {PRODUCTS.map(product => (
            <option key={product.id} value={product.name}>
              {product.icon} {product.name}
            </option>
          ))}
        </select>
      </div>

      <div className="control-group">
        <label>Test Mode:</label>
        <div className="mode-toggle">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={autoMode}
              onChange={(e) => onAutoModeChange(e.target.checked)}
              disabled={isTesting}
            />
            <span className="toggle-text">Auto Mode</span>
          </label>
        </div>
      </div>

      <div className="action-buttons">
        {!isTesting ? (
          <button className="test-btn start" onClick={onStart}>
            <Play size={18} />
            Start Test
          </button>
        ) : (
          <button className="test-btn stop" onClick={onStop}>
            <StopCircle size={18} />
            Stop Test
          </button>
        )}
      </div>
    </div>
  );
};

export default TestControls;