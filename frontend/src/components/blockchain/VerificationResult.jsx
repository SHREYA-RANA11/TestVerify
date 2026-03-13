import React from 'react';
import { CheckCircle, XCircle, Shield, Clock, Hash, Calendar, Award } from 'lucide-react';

const VerificationResult = ({ result }) => {
  return (
    <div className={`verification-result ${result.verified ? 'verified' : 'not-verified'}`}>
      <div className="result-header">
        {result.verified ? (
          <>
            <CheckCircle size={48} className="success-icon" />
            <h2>Product Verified ✓</h2>
            <p>This product is authentic and registered on the blockchain</p>
          </>
        ) : (
          <>
            <XCircle size={48} className="error-icon" />
            <h2>Verification Failed</h2>
            <p>No matching record found on the blockchain</p>
          </>
        )}
      </div>

      {result.verified && (
        <div className="result-details">
          <div className="detail-row">
            <div className="detail-item">
              <Shield size={16} />
              <span className="label">Product ID:</span>
              <span className="value">{result.productId}</span>
            </div>
            <div className="detail-item">
              <Award size={16} />
              <span className="label">Product:</span>
              <span className="value">{result.productName}</span>
            </div>
          </div>

          <div className="detail-row">
            <div className="detail-item">
              <Calendar size={16} />
              <span className="label">Test Date:</span>
              <span className="value">{result.testDate}</span>
            </div>
            <div className="detail-item">
              <Award size={16} />
              <span className="label">Quality:</span>
              <span className={`quality-badge ${result.quality.toLowerCase()}`}>
                {result.quality}
              </span>
            </div>
          </div>

          <div className="detail-row">
            <div className="detail-item">
              <Hash size={16} />
              <span className="label">Block Number:</span>
              <span className="value mono">{result.blockNumber}</span>
            </div>
          </div>

          <div className="detail-row">
            <div className="detail-item full">
              <Hash size={16} />
              <span className="label">Transaction Hash:</span>
              <span className="value mono">{result.transactionHash}</span>
            </div>
          </div>

          <div className="detail-row">
            <div className="detail-item">
              <Clock size={16} />
              <span className="label">Verified at:</span>
              <span className="value">{new Date(result.timestamp).toLocaleString()}</span>
            </div>
          </div>

          <div className="certificate-link">
            <a href="#">View Certificate on Blockchain Explorer →</a>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerificationResult;