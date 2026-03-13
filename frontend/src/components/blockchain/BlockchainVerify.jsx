import React, { useState } from 'react';
import { Shield, Search, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import VerificationResult from './VerificationResult';

const BlockchainVerify = () => {
  const [productId, setProductId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = () => {
    setVerifying(true);
    
    // Simulate blockchain verification
    setTimeout(() => {
      setResult({
        verified: Math.random() > 0.3,
        productId: productId,
        timestamp: new Date().toISOString(),
        blockNumber: '0x' + Math.floor(Math.random() * 1000000).toString(16),
        transactionHash: '0x' + Math.random().toString(36).substring(2, 15),
        productName: 'Organic Turmeric',
        manufacturer: 'Pure Organics Ltd',
        testDate: '2024-03-01',
        quality: 'Premium'
      });
      setVerifying(false);
    }, 2000);
  };

  return (
    <div className="blockchain-page">
      <h1>
        <Shield className="header-icon" />
        Blockchain Verification
      </h1>

      <div className="verify-container">
        <div className="search-section">
          <h3>Enter Product ID or Scan QR Code</h3>
          <div className="search-box">
            <input
              type="text"
              placeholder="e.g., ORG-2024-001 or scan QR code"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            />
            <button 
              onClick={handleVerify} 
              disabled={!productId || verifying}
            >
              {verifying ? (
                <>
                  <div className="button-spinner"></div>
                  Verifying...
                </>
              ) : (
                <>
                  <Search size={18} />
                  Verify
                </>
              )}
            </button>
          </div>
          <p className="hint">Enter a product ID to verify its authenticity on the blockchain</p>
        </div>

        {result && <VerificationResult result={result} />}
        
        {!result && !verifying && (
          <div className="verify-placeholder">
            <Shield size={64} className="placeholder-icon" />
            <p>Enter a product ID to begin verification</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlockchainVerify;