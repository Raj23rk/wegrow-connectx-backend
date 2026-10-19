import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'wegrow_connectx_super_secret_jwt_key_2026');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token verification failed' });
  }
};

export const requireAdmin = (req, res, next) => {
  const role = (req.user?.role || '').toLowerCase();
  const staffRole = (req.user?.staffRole || '').toUpperCase();
  if (role === 'admin' || staffRole === 'ADMIN' || staffRole === 'MD' || staffRole === 'GM' || req.user?.email === 'admin@wegrow.in') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Admin access required' });
  }
};
