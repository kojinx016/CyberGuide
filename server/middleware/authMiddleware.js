const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'cyber-sentinel-super-secret-key-2026';

// Middleware to verify user JWT token
const verifyUserToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    req.userType = 'user';
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Middleware to verify admin JWT token
const verifyAdminToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    
    if (decoded.role !== 'admin' && decoded.role !== 'super_admin' && decoded.role !== 'moderator') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    req.admin = decoded;
    req.userType = 'admin';
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Generate JWT token for user
const generateUserToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      username: user.username,
      role: 'user'
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

// Generate JWT token for admin
const generateAdminToken = (admin) => {
  return jwt.sign(
    {
      id: admin._id,
      email: admin.email,
      username: admin.username,
      role: admin.adminLevel
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = {
  verifyUserToken,
  verifyAdminToken,
  generateUserToken,
  generateAdminToken,
  JWT_SECRET
};
