import React from 'react';
import { X, Download, FileText, FileSpreadsheet } from 'lucide-react';

const ExportData = ({ data, onClose }) => {
  const exportCSV = () => {
    const headers = ['Date,Device,Product,pH,TDS,Temperature,Quality,Confidence'];
    const rows = data.map(row => 
      `${row.date},${row.device},${row.product},${row.ph},${row.tds},${row.temp},${row.quality},${row.confidence}`
    );
    const csv = [...headers, ...rows].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `test-history-${new Date().toISOString()}.csv`;
    a.click();
  };

  const exportPDF = () => {
    alert('PDF export would be implemented here');
  };

  return (
    <div className="export-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Export Data</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        
        <div className="modal-body">
          <p>Choose export format:</p>
          
          <div className="export-options">
            <button className="export-option" onClick={exportCSV}>
              <FileSpreadsheet size={24} />
              <span>CSV File</span>
              <small>Compatible with Excel</small>
            </button>
            
            <button className="export-option" onClick={exportPDF}>
              <FileText size={24} />
              <span>PDF Report</span>
              <small>Printable format</small>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportData;