const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret, isTokenRevoked } = require('../utils/tokenUtils');

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const protect = async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({
      message: 'Authentication required. No token provided.',
      code: 'NO_TOKEN',
    });
  }

  if (isTokenRevoked(token)) {
    return res.status(401).json({
      message: 'Session has been logged out. Please log in again.',
      code: 'TOKEN_REVOKED',
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        message: 'User belonging to this token no longer exists.',
        code: 'USER_NOT_FOUND',
      });
    }

    req.user = user;
    req.token = token;
    req.tokenExp = decoded.exp ? decoded.exp * 1000 : null;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token expired. Please log in again.',
        code: 'TOKEN_EXPIRED',
      });
    }
    return res.status(401).json({
      message: 'Invalid authentication token.',
      code: 'INVALID_TOKEN',
    });
  }
};

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required.',
        code: 'NO_USER',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Requires role: ${allowedRoles.join(' or ')}.`,
        code: 'FORBIDDEN',
      });
    }

    next();
  };
};

module.exports = { protect, authorize, extractToken };
