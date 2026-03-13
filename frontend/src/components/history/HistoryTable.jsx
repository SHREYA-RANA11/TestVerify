import React from 'react';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const HistoryTable = ({ data }) => {
  const getQualityIcon = (quality) => {
    switch(quality) {
      case 'Premium': return <CheckCircle className="quality-icon premium" size={16} />;
      case 'Standard': return <CheckCircle className="quality-icon standard" size={16} />;
      case 'Low': return <AlertTriangle className="quality-icon low" size={16} />;
      case 'Invalid': return <XCircle className="quality-icon invalid" size={16} />;
      default: return null;
    }
  };

  return (
    <div className="history-table-container">
      <table className="history-table">
        <thead>
          <tr>
            <th>Date & Time</th>
            <th>Device</th>
            <th>Product</th>
            <th>pH</th>
            <th>TDS (ppm)</th>
            <th>Temp (°C)</th>
            <th>Quality</th>
            <th>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id}>
              <td>{row.date}</td>
              <td>{row.device}</td>
              <td>{row.product}</td>
              <td>{row.ph}</td>
              <td>{row.tds}</td>
              <td>{row.temp}</td>
              <td>
                <span className={`quality-badge ${row.quality.toLowerCase()}`}>
                  {getQualityIcon(row.quality)}
                  {row.quality}
                </span>
              </td>
              <td>{row.confidence}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default HistoryTable;