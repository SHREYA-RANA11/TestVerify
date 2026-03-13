const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    req.user = user;
    next();
  });
};

// Optional: Check subscription tier
const checkSubscription = (requiredTier) => {
  return (req, res, next) => {
    const userTier = req.user.subscriptionTier || 'free';
    
    const tiers = {
      'free': 0,
      'premium': 1,
      'enterprise': 2
    };

    if (tiers[userTier] < tiers[requiredTier]) {
      return res.status(403).json({ 
        error: `This feature requires ${requiredTier} subscription` 
      });
    }

    next();
  };
};

module.exports = { authenticateToken, checkSubscription };