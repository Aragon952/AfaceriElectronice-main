// server/utils/token.js
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const bearerToken = req.headers['authorization'];

  if (!bearerToken) {
    return res.status(401).json({ success: false, message: 'No token provided', data: {} });
  }

  const token = bearerToken.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Invalid token format', data: {} });
  }

  jwt.verify(token, process.env.TOKEN_SECRET, (err, decoded) => {
    if (err) {
      return res.status(400).json({ success: false, message: 'Invalid token', data: {} });
    }

    req.userId = decoded.id;
    req.userRole = decoded.role;

    next();
  });
};

const isValidToken = (token) => {
  try {
    jwt.verify(token, process.env.TOKEN_SECRET);
    return true;
  } catch (error) {
    return false;
  }
};

// middleware pentru permisiuni pe roluri
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.userRole || !allowedRoles.includes(req.userRole)) {
      return res.status(403).json({ success: false, message: 'Access forbidden', data: {} });
    }
    next();
  };
};

module.exports = {
  verifyToken,
  isValidToken,
  authorizeRoles,
};
