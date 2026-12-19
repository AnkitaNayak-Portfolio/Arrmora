import ContactMessage from '../models/ContactMessage.js';
import Notification from '../models/Notification.js';
import Setting from '../models/Setting.js';
import { sendEmail } from '../services/emailService.js';
import { logAdminAction } from '../services/auditService.js';
import { escapeHtml, escapeRegex } from '../utils/sanitize.js';

export const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required' });
    }
    const cleanSubject = (subject || '').trim() || 'General Inquiry';

    const doc = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: cleanSubject,
      message: message.trim(),
    });

    await Notification.create({
      recipientType: 'admin',
      title: `Contact Inquiry: ${cleanSubject}`,
      message: `${doc.name} (${doc.email}): ${doc.message.slice(0, 200)}`,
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
        replyTo: doc.email,
        subject: `[ARRMORA Contact] ${cleanSubject} — from ${doc.name}`,
        html: `<p><strong>Name:</strong> ${escapeHtml(doc.name)}</p><p><strong>Email:</strong> ${escapeHtml(doc.email)}</p><p><strong>Message:</strong></p><p>${escapeHtml(doc.message)}</p>`,
      });
    } catch (emailErr) {
      console.error('Contact email send error:', emailErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out. Our concierge will reply shortly.',
      inquiryId: doc._id,
    });
  } catch (err) {
    next(err);
  }
};

export const getContactMessagesAdmin = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { subject: rx }, { message: rx }];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [inquiries, total] = await Promise.all([
      ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      ContactMessage.countDocuments(filter),
    ]);

    res.json({
      success: true,
      inquiries,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

export const updateContactMessageStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const update = {};
    if (status) update.status = status;
    if (adminNote !== undefined) update.adminNote = adminNote;
    if (status === 'Resolved' || status === 'In Progress') {
      update.repliedAt = new Date();
    }

    const inquiry = await ContactMessage.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });

    await logAdminAction({
      adminId: req.admin._id,
      action: 'UPDATE_CONTACT_INQUIRY',
      entity: 'ContactMessage',
      entityId: inquiry._id.toString(),
      details: { status: inquiry.status },
      ipAddress: req.ip,
    });

    res.json({ success: true, inquiry });
  } catch (err) {
    next(err);
  }
};

export const deleteContactMessage = async (req, res, next) => {
  try {
    const inquiry = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });

    await logAdminAction({
      adminId: req.admin._id,
      action: 'DELETE_CONTACT_INQUIRY',
      entity: 'ContactMessage',
      entityId: req.params.id,
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (err) {
    next(err);
  }
};
