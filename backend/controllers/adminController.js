import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import InventoryLog from '../models/InventoryLog.js';
import Banner from '../models/Banner.js';
import Setting from '../models/Setting.js';
import Notification from '../models/Notification.js';
import ReturnRequest from '../models/ReturnRequest.js';
import Review from '../models/Review.js';
import AuditLog from '../models/AuditLog.js';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import fs from 'fs';
import { escapeRegex, escapeCsvCell } from '../utils/sanitize.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      processingOrders,
      deliveredOrders,
      cancelledOrders,
      totalCustomers,
      totalProducts,
      lowStockProducts,
      revenueAgg,
      recentOrders,
      topProducts,
      monthlyRevenue,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'Pending' }),
      Order.countDocuments({ orderStatus: { $in: ['Confirmed', 'Processing', 'Packed', 'Shipped'] } }),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      Order.countDocuments({ orderStatus: 'Cancelled' }),
      User.countDocuments(),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 5 } }).select('name sku stock images').limit(10),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Refunded'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(8),
      Product.find().sort({ soldCount: -1 }).limit(5).select('name soldCount sellingPrice images'),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Refunded'] } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
    ]);

    res.json({
      success: true,
      stats: {
        revenue: revenueAgg[0]?.total || 0,
        totalOrders,
        pendingOrders,
        processingOrders,
        deliveredOrders,
        cancelledOrders,
        totalCustomers,
        totalProducts,
      },
      lowStockProducts,
      recentOrders,
      topProducts,
      monthlyRevenue: monthlyRevenue.map((m) => ({
        month: m._id,
        revenue: m.revenue,
        orders: m.orders,
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const getCustomers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const rx = search ? new RegExp(escapeRegex(search), 'i') : null;
    const filter = rx ? { $or: [{ name: rx }, { email: rx }] } : {};
    const customers = await User.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, customers });
  } catch (err) {
    next(err);
  }
};

export const toggleCustomerStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const adjustInventory = async (req, res, next) => {
  try {
    const { productId, variantId, newStock, note = 'Manual adjustment' } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    let prev = product.stock;
    let sku = product.sku;
    if (variantId && product.variants.length > 0) {
      const variant = product.variants.id(variantId);
      if (!variant) return res.status(404).json({ success: false, message: 'Variant not found' });
      prev = variant.stock;
      sku = variant.sku;
      variant.stock = Number(newStock);
    } else {
      product.stock = Number(newStock);
    }
    await product.save();

    const log = await InventoryLog.create({
      product: product._id,
      variantId: variantId || null,
      sku,
      type: 'manual_adjust',
      quantityChange: Number(newStock) - prev,
      previousStock: prev,
      newStock: Number(newStock),
      note,
      performedBy: req.admin.email,
    });

    res.json({ success: true, product, log });
  } catch (err) {
    next(err);
  }
};

export const getInventoryLogs = async (req, res, next) => {
  try {
    const logs = await InventoryLog.find()
      .populate('product', 'name sku')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
};

export const getBannersAdmin = async (req, res, next) => {
  try {
    const banners = await Banner.find().sort({ placement: 1, displayOrder: 1 });
    res.json({ success: true, banners });
  } catch (err) {
    next(err);
  }
};

export const saveBanner = async (req, res, next) => {
  try {
    const { _id, ...data } = req.body;
    const banner = _id
      ? await Banner.findByIdAndUpdate(_id, data, { new: true })
      : await Banner.create(data);
    res.json({ success: true, banner });
  } catch (err) {
    next(err);
  }
};

export const deleteBanner = async (req, res, next) => {
  try {
    await Banner.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Banner deleted' });
  } catch (err) {
    next(err);
  }
};

export const getSettingsAdmin = async (req, res, next) => {
  try {
    let settings = await Setting.findOne({ key: 'site_config' });
    if (!settings) settings = await Setting.create({ key: 'site_config' });
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
};

export const updateSettingsAdmin = async (req, res, next) => {
  try {
    const settings = await Setting.findOneAndUpdate({ key: 'site_config' }, req.body, {
      new: true,
      upsert: true,
    });
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
};

export const getAdminNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipientType: 'admin' })
      .sort({ createdAt: -1 })
      .limit(30);
    res.json({ success: true, notifications });
  } catch (err) {
    next(err);
  }
};

export const getReturnsAdmin = async (req, res, next) => {
  try {
    const returns = await ReturnRequest.find()
      .populate('order', 'orderNumber totalAmount')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, returns });
  } catch (err) {
    next(err);
  }
};

export const exportOrdersCsv = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(500);
    const header = 'OrderNumber,Customer,Email,Total,PaymentMethod,PaymentStatus,OrderStatus,Date\n';
    const rows = orders
      .map((o) =>
        [
          escapeCsvCell(o.orderNumber),
          escapeCsvCell(o.customerSnapshot?.name),
          escapeCsvCell(o.customerSnapshot?.email),
          o.totalAmount,
          escapeCsvCell(o.paymentMethod),
          escapeCsvCell(o.paymentStatus),
          escapeCsvCell(o.orderStatus),
          escapeCsvCell(o.createdAt?.toISOString()),
        ].join(',')
      )
      .join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="arrmora-orders.csv"');
    res.send(header + rows);
  } catch (err) {
    next(err);
  }
};

export const uploadImages = async (req, res, next) => {
  try {
    const files = req.files || (req.file ? [req.file] : []);
    if (files.length === 0) {
      return res.status(400).json({ success: false, message: 'No image files provided' });
    }
    const urls = [];
    for (const file of files) {
      if (isCloudinaryConfigured()) {
        const result = await cloudinary.uploader.upload(file.path, { folder: 'arrmora' });
        urls.push(result.secure_url);
        fs.unlink(file.path, () => {});
      } else {
        urls.push(`/uploads/${file.filename}`);
      }
    }
    res.status(201).json({ success: true, urls });
  } catch (err) {
    next(err);
  }
};

export const getSalesReports = async (req, res, next) => {
  try {
    const { period = 'monthly' } = req.query;
    const formatMap = {
      daily: '%Y-%m-%d',
      weekly: '%Y-%U',
      monthly: '%Y-%m',
      yearly: '%Y',
    };
    const dateFormat = formatMap[period] || '%Y-%m';

    const [salesByPeriod, paymentBreakdown, topProducts] = await Promise.all([
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Refunded'] } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
            discounts: { $sum: '$discount' },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 30 },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: '$paymentMethod',
            count: { $sum: 1 },
            total: { $sum: '$totalAmount' },
          },
        },
      ]),
      Product.find().sort({ soldCount: -1 }).limit(10).select('name sku soldCount sellingPrice stock'),
    ]);

    res.json({ success: true, period, salesByPeriod, paymentBreakdown, topProducts });
  } catch (err) {
    next(err);
  }
};

export const processReturnAdmin = async (req, res, next) => {
  try {
    const { status, adminNote = '' } = req.body;
    const returnReq = await ReturnRequest.findById(req.params.id);
    if (!returnReq) return res.status(404).json({ success: false, message: 'Return request not found' });

    returnReq.status = status;
    returnReq.adminNote = adminNote;
    returnReq.processedAt = new Date();
    await returnReq.save();

    if (status === 'Refunded') {
      await Order.findByIdAndUpdate(returnReq.order, {
        orderStatus: 'Refunded',
        paymentStatus: 'Refunded',
      });
    }
    res.json({ success: true, returnRequest: returnReq });
  } catch (err) {
    next(err);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
};

async function recalculateProductRating(productId) {
  const approved = await Review.find({ product: productId, isApproved: true }).select('rating').lean();
  const count = approved.length;
  const avg = count ? Number((approved.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)) : 0;
  await Product.findByIdAndUpdate(productId, { ratingAverage: avg, ratingCount: count });
}

export const getReviewsAdmin = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('product', 'name slug')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
};

export const toggleReviewApproval = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    review.isApproved = !review.isApproved;
    await review.save();
    await recalculateProductRating(review.product);
    await AuditLog.create({
      admin: req.admin._id,
      action: review.isApproved ? 'APPROVE_REVIEW' : 'HIDE_REVIEW',
      entity: 'Review',
      entityId: review._id.toString(),
      ipAddress: req.ip,
    });
    res.json({ success: true, review });
  } catch (err) {
    next(err);
  }
};

export const deleteReviewAdmin = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    await recalculateProductRating(review.product);
    await AuditLog.create({
      admin: req.admin._id,
      action: 'DELETE_REVIEW',
      entity: 'Review',
      entityId: req.params.id,
      ipAddress: req.ip,
    });
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
};
