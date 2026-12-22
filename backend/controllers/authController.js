import crypto from 'crypto';
import User from '../models/User.js';
import { signUserToken } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';
import { createNotification } from '../services/notificationService.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    const user = await User.create({ name, email, phone, password });
    const token = signUserToken(user._id);

    await createNotification({
      recipientType: 'admin',
      title: 'New Customer Registered',
      message: `${user.name} (${user.email}) joined ARRMORA.`,
      type: 'customer',
      link: '/admin/customers',
    });

    await sendEmail({
      to: user.email,
      subject: 'Welcome to ARRMORA — Pure Organic Luxury',
      html: `<h2>Welcome to ARRMORA, ${user.name}</h2><p>Thank you for joining our community of organic luxury.</p>`,
    });

    res.cookie('arrmora_token', token, cookieOptions);
    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated' });
    }
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signUserToken(user._id);
    res.cookie('arrmora_token', token, cookieOptions);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  res.clearCookie('arrmora_token');
  res.json({ success: true, message: 'Logged out successfully' });
};

export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { ...(name && { name }), ...(phone !== undefined && { phone }) },
      { new: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
};

export function buildIdentifierQuery(rawIdentifier = '') {
  const clean = String(rawIdentifier).trim();
  if (!clean) return null;
  if (clean.includes('@')) {
    return { email: clean.toLowerCase() };
  }
  const digits = clean.replace(/\D/g, '');
  const tail10 = digits.length >= 10 ? digits.slice(-10) : digits;
  if (!tail10) return null;
  return {
    $or: [
      { phone: clean },
      { phone: digits },
      { phone: new RegExp(`${tail10}$`) },
    ],
  };
}

export const forgotPassword = async (req, res, next) => {
  try {
    const rawIdentifier = req.body.identifier || req.body.email || req.body.phone || '';
    const query = buildIdentifierQuery(rawIdentifier);
    if (!query) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email or mobile number' });
    }

    const user = await User.findOne(query);
    if (!user) {
      return res.json({
        success: true,
        message: 'If an account exists, a 6-digit verification code has been sent.',
      });
    }

    const resetCode = String(crypto.randomInt(100000, 999999));
    user.resetPasswordToken = crypto.createHash('sha256').update(resetCode).digest('hex');
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    let emailSent = false;
    if (user.email) {
      try {
        const result = await sendEmail({
          to: user.email,
          subject: 'ARRMORA Password Reset Code',
          html: `<p>Your ARRMORA password reset code is:</p><h2 style="letter-spacing:6px;font-size:28px;">${resetCode}</h2><p>This code expires in 15 minutes.</p>`,
        });
        emailSent = !result?.skipped;
      } catch (emailErr) {
        console.error('Reset code email error:', emailErr.message);
      }
    }

    const isDev = process.env.NODE_ENV !== 'production';
    res.json({
      success: true,
      message: rawIdentifier.includes('@')
        ? 'If an account exists, a 6-digit verification code has been sent to your email.'
        : 'If an account exists, a 6-digit verification code has been sent for your mobile number.',
      ...(isDev && !emailSent && { devCode: resetCode }),
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, code, identifier, password } = req.body;
    const rawCode = String(code || token || '').trim();
    if (!rawCode) {
      return res.status(400).json({ success: false, message: 'Verification code is required' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(rawCode).digest('hex');
    const idQuery = identifier ? buildIdentifierQuery(identifier) : null;
    const user = await User.findOne({
      ...(idQuery || {}),
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
    }
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successful. Please sign in.' });
  } catch (err) {
    next(err);
  }
};
