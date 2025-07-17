const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET;

exports.authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ msg: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    console.error("❌ Auth error:", err);
    res.status(401).json({ msg: 'Token is invalid or expired' });
  }
};

// Role-based guard: doctor only
exports.doctorOnly = (req, res, next) => {
  if (req.user.role !== 'doctor') {
    return res.status(403).json({ msg: 'Access denied: doctors only' });
  }
  next();
};

// Optional reusable guard for other roles
exports.roleGuard = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({ msg: `Access denied: ${role}s only` });
  }
  next();
};