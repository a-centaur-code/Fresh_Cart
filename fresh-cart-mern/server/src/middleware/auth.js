import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verifies the JWT from "Authorization: Bearer <token>"
export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Not authorized' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User no longer exists' });

    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Must run after protect
export const vendorOnly = (req, res, next) => {
  if (req.user?.role !== 'vendor')
    return res.status(403).json({ message: 'Vendor access only' });
  next();
};
