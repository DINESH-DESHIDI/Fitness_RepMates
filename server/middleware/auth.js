import jwt from 'jsonwebtoken';
import { isDbConnected } from '../config/db.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function requireDb(req, res, next) {
  if (!isDbConnected()) {
    return res.status(503).json({
      message: 'MongoDB is not connected. Configure MONGODB_URI or use Demo Mode on the client.',
      mode: 'demo',
    });
  }
  next();
}
