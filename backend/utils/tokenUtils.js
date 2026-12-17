const jwt = require('jsonwebtoken');

// In-memory blocklist mapping token -> expiration timestamp (ms)
const revokedTokens = new Map();

const getJwtSecret = () => process.env.JWT_SECRET || 'dev_super_secret_jwt_key_change_in_prod';
const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || '1h';

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: getJwtExpiresIn() }
  );
};

const revokeToken = (token) => {
  if (!token) return;
  const decoded = jwt.decode(token);
  const expMs = decoded && decoded.exp ? decoded.exp * 1000 : Date.now() + 3600 * 1000;
  revokedTokens.set(token, expMs);
};

const isTokenRevoked = (token) => {
  const now = Date.now();
  for (const [storedToken, expMs] of revokedTokens.entries()) {
    if (expMs <= now) {
      revokedTokens.delete(storedToken);
    }
  }
  return revokedTokens.has(token);
};

const clearRevokedTokens = () => {
  revokedTokens.clear();
};

module.exports = {
  getJwtSecret,
  getJwtExpiresIn,
  generateToken,
  revokeToken,
  isTokenRevoked,
  clearRevokedTokens,
};
