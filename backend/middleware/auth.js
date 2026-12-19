import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Admin from '../models/Admin.js';

const getSecret = () => process.env.JWT_SECRET || 'arrmora_dev_jwt_secret_change_in_prod';
const getAdminSecret = () =>
  process.env.JWT_ADMIN_SECRET || 'arrmora_dev_admin_jwt_secret_change_in_prod';

export const signUserToken = (userId) =>
  jwt.sign({ id: userId, type: 'customer' }, getSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

export const signAdminToken = (adminId, role) =>
  jwt.sign({ id: adminId, role, type: 'admin' }, getAdminSecret(), {
    expiresIn: process.env.JWT_ADMIN_EXPIRES_IN || '1d',
  });

export const protectCustomer = async (req, res, next) => {
  try {
    let token = req.cookies?.arrmora_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const decoded = jwt.verify(token, getSecret());
    if (decoded.type !== 'customer') {
      return res.status(401).json({ success: false, message: 'Invalid customer token' });
    }
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Account not found or inactive' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export const optionalCustomer = async (req, res, next) => {
  try {
    let token = req.cookies?.arrmora_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = jwt.verify(token, getSecret());
      if (decoded.type === 'customer') {
        const user = await User.findById(decoded.id);
        if (user && user.isActive) req.user = user;
      }
    }
  } catch {
    // ignore invalid optional token
  }
  next();
};

export const protectAdmin = async (req, res, next) => {
  try {
    let token = req.cookies?.arrmora_admin_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Admin authentication required' });
    }
    const decoded = jwt.verify(token, getAdminSecret());
    if (decoded.type !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access denied' });
    }
    const admin = await Admin.findById(decoded.id);
    if (!admin || !admin.isActive) {
      return res.status(403).json({ success: false, message: 'Admin account inactive' });
    }
    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin token' });
  }
};

export const requireAdminRole = (...roles) => (req, res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    return res.status(403).json({ success: false, message: 'Insufficient admin permissions' });
  }
  next();
};
