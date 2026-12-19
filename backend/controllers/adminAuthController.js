import Admin from '../models/Admin.js';
import { signAdminToken } from '../middleware/auth.js';
import { logAdminAction } from '../services/auditService.js';

export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }
    if (!admin.isActive) {
      return res.status(403).json({ success: false, message: 'Admin account is disabled' });
    }
    admin.lastLoginAt = new Date();
    await admin.save({ validateBeforeSave: false });

    const token = signAdminToken(admin._id, admin.role);
    await logAdminAction({ req, admin, action: 'ADMIN_LOGIN', resource: 'admin', resourceId: admin._id });
    res.cookie('arrmora_admin_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    next(err);
  }
};

export const adminLogout = (req, res) => {
  res.clearCookie('arrmora_admin_token');
  res.json({ success: true, message: 'Admin logged out' });
};

export const adminMe = (req, res) => {
  res.json({ success: true, admin: req.admin });
};
