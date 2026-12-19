import Banner from '../models/Banner.js';
import Setting from '../models/Setting.js';
import Newsletter from '../models/Newsletter.js';
import Notification from '../models/Notification.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { sendEmail } from '../services/emailService.js';
import { escapeHtml } from '../utils/sanitize.js';

export const getPublicConfig = async (req, res, next) => {
  try {
    const [banners, settings] = await Promise.all([
      Banner.find({ isActive: true }).sort({ displayOrder: 1 }),
      Setting.findOne({ key: 'site_config' }),
    ]);
    res.json({ success: true, banners, settings });
  } catch (err) {
    next(err);
  }
};

export const getPublicBanners = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.placement) filter.placement = req.query.placement;
    const banners = await Banner.find(filter).sort({ displayOrder: 1, createdAt: -1 });
    res.json({ success: true, banners });
  } catch (err) {
    next(err);
  }
};

export const subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });
    await Newsletter.findOneAndUpdate(
      { email: email.toLowerCase() },
      { email: email.toLowerCase(), isActive: true },
      { upsert: true, new: true }
    );
    res.json({ success: true, message: 'Subscribed to ARRMORA Private Journal' });
  } catch (err) {
    next(err);
  }
};

export const getUserNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      recipientType: 'user',
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, notifications });
  } catch (err) {
    next(err);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipientType: 'user', user: req.user._id },
      { isRead: true }
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipientType: 'user', user: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const checkPincode = async (req, res, next) => {
  try {
    const { pincode } = req.body;
    if (!pincode || !/^\d{6}$/.test(String(pincode))) {
      return res.status(400).json({ success: false, message: 'Enter a valid 6-digit pincode' });
    }
    const settings = await Setting.findOne({ key: 'site_config' });
    res.json({
      success: true,
      serviceable: true,
      estimatedDelivery: settings?.estimatedDeliveryDays || '3-5 business days',
      codAvailable: true,
    });
  } catch (err) {
    next(err);
  }
};

export const getSitemapXml = async (req, res, next) => {
  try {
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const [products, categories] = await Promise.all([
      Product.find({ isPublished: true }).select('slug updatedAt'),
      Category.find({ isVisible: true }).select('slug updatedAt'),
    ]);

    const urls = [
      `<url><loc>${baseUrl}/</loc></url>`,
      `<url><loc>${baseUrl}/shop</loc></url>`,
      `<url><loc>${baseUrl}/categories</loc></url>`,
      ...categories.map((c) => `<url><loc>${baseUrl}/shop?category=${c.slug}</loc></url>`),
      ...products.map((p) => `<url><loc>${baseUrl}/product/${p.slug}</loc></url>`),
    ].join('');

    res.setHeader('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  } catch (err) {
    next(err);
  }
};

export const submitContactForm = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required' });
    }
    const cleanSubject = (subject || '').trim() || 'General Inquiry';

    await Notification.create({
      recipientType: 'admin',
      title: `Contact Inquiry: ${cleanSubject}`,
      message: `${name} (${email}): ${message.slice(0, 200)}`,
      type: 'system',
      link: '/admin',
    });

    const settings = await Setting.findOne({ key: 'site_config' }).lean();
    const adminInbox =
      process.env.ADMIN_EMAIL ||
      settings?.email ||
      process.env.SMTP_USER ||
      'concierge@arrmora.com';
    try {
      await sendEmail({
        to: adminInbox,
        replyTo: email,
        subject: `[ARRMORA Contact] ${cleanSubject} — from ${name}`,
        html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Message:</strong></p><p>${escapeHtml(message)}</p>`,
      });
    } catch (emailErr) {
      console.error('Contact email send error:', emailErr.message);
    }

    res.json({ success: true, message: 'Thank you for reaching out. Our concierge will reply shortly.' });
  } catch (err) {
    next(err);
  }
};
