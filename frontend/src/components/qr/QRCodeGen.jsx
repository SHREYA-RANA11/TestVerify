import React, { useState } from 'react';
import { QrCode, Download, Copy, Check } from 'lucide-react';

const QRCodeGen = () => {
  const [formData, setFormData] = useState({
    productName: '',
    batchNumber: '',
    testDate: '',
    manufacturer: ''
  });
  const [generated, setGenerated] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const generateQR = () => {
    setGenerated(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(formData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQR = () => {
    alert('QR code downloaded!');
  };

  return (
    <div className="qr-page">
      <h1>
        <QrCode className="header-icon" />
        QR Code Generator
      </h1>

      <div className="qr-container">
        <div className="qr-form">
          <h3>Product Information</h3>
          
          <div className="form-group">
            <label>Product Name *</label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder="e.g., Organic Turmeric Powder"
            />
          </div>

          <div className="form-group">
            <label>Batch Number *</label>
            <input
              type="text"
              name="batchNumber"
              value={formData.batchNumber}
              onChange={handleChange}
              placeholder="e.g., BATCH-2024-001"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Test Date</label>
              <input
                type="date"
                name="testDate"
                value={formData.testDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Manufacturer</label>
              <input
                type="text"
                name="manufacturer"
                value={formData.manufacturer}
                onChange={handleChange}
                placeholder="Manufacturer name"
              />
            </div>
          </div>

          <button 
            className="generate-btn"
            onClick={generateQR}
            disabled={!formData.productName || !formData.batchNumber}
          >
            <QrCode size={18} />
            Generate QR Code
          </button>
        </div>

        <div className="qr-display-section">
          <h3>QR Code</h3>
          
          <div className="qr-display">
            {generated ? (
              <div className="qr-code">
                <div className="qr-placeholder">
                  <QrCode size={120} />
                  <div className="qr-data">
                    <p><strong>{formData.productName}</strong></p>
                    <p>Batch: {formData.batchNumber}</p>
                    {formData.testDate && <p>Date: {formData.testDate}</p>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="qr-placeholder">
                <QrCode size={48} />
                <p>Fill the form to generate QR code</p>
              </div>
            )}
          </div>

          {generated && (
            <div className="qr-actions">
              <button className="action-btn" onClick={downloadQR}>
                <Download size={16} />
                Download
              </button>
              <button className="action-btn" onClick={copyToClipboard}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Data'}
              </button>
            </div>
          )}

          <p className="qr-info">
            Scan this QR code to verify product authenticity on the blockchain
          </p>
        </div>
      </div>
    </div>
  );
};

export default QRCodeGen;