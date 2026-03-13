import React, { useState } from 'react';
import { History as HistoryIcon, Download, Filter, Calendar } from 'lucide-react';
import HistoryFilters from './HistoryFilters';
import HistoryTable from './HistoryTable';
import ExportData from './ExportData';

const History = () => {
  const [filters, setFilters] = useState({
    dateRange: '7d',
    product: 'all',
    quality: 'all'
  });
  
  const [showExport, setShowExport] = useState(false);

  // Sample data
  const historyData = [
    { id: 1, date: '2024-03-07 14:30', device: 'ESP32_001', product: 'Turmeric', ph: 6.5, tds: 280, temp: 25, quality: 'Premium', confidence: 94.5 },
    { id: 2, date: '2024-03-07 13:15', device: 'ESP32_001', product: 'Cumin', ph: 6.2, tds: 320, temp: 24, quality: 'Standard', confidence: 87.2 },
    { id: 3, date: '2024-03-07 11:45', device: 'ESP32_002', product: 'Honey', ph: 4.2, tds: 520, temp: 25, quality: 'Premium', confidence: 91.8 },
    { id: 4, date: '2024-03-07 10:20', device: 'ESP32_001', product: 'Milk', ph: 5.8, tds: 450, temp: 26, quality: 'Invalid', confidence: 45.3 },
    { id: 5, date: '2024-03-07 09:00', device: 'ESP32_003', product: 'Coriander', ph: 6.8, tds: 220, temp: 23, quality: 'Standard', confidence: 88.9 },
    { id: 6, date: '2024-03-06 16:30', device: 'ESP32_001', product: 'Turmeric', ph: 6.4, tds: 290, temp: 25, quality: 'Premium', confidence: 92.1 },
    { id: 7, date: '2024-03-06 14:20', device: 'ESP32_002', product: 'Honey', ph: 4.1, tds: 530, temp: 24, quality: 'Premium', confidence: 93.5 },
    { id: 8, date: '2024-03-06 11:10', device: 'ESP32_001', product: 'Cumin', ph: 6.3, tds: 310, temp: 25, quality: 'Standard', confidence: 86.4 },
  ];

  return (
    <div className="history-page">
      <div className="page-header">
        <h1>
          <HistoryIcon className="header-icon" />
          Test History
        </h1>
        <button className="export-btn" onClick={() => setShowExport(true)}>
          <Download size={18} />
          Export Data
        </button>
      </div>

      <HistoryFilters filters={filters} onFilterChange={setFilters} />
      <HistoryTable data={historyData} />

      {showExport && (
        <ExportData data={historyData} onClose={() => setShowExport(false)} />
      )}
    </div>
  );
};

export default History;