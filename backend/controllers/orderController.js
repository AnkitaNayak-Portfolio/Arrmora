import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Setting from '../models/Setting.js';
import Cart from '../models/Cart.js';
import ReturnRequest from '../models/ReturnRequest.js';
import { deductStockForOrder, restoreStockForOrder } from '../services/inventoryService.js';
import { createNotification } from '../services/notificationService.js';
import { sendEmail } from '../services/emailService.js';
import { logAdminAction } from '../services/auditService.js';
import { escapeRegex } from '../utils/sanitize.js';

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ARM-${datePart}-${rand}`;
};

export const createOrder = async (req, res, next) => {
  try {
    const { items, deliveryAddress, couponCode, paymentMethod = 'COD', notes = '' } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order items are required' });
    }
    if (!deliveryAddress?.fullName || !deliveryAddress?.addressLine1 || !deliveryAddress?.postalCode) {
      return res.status(400).json({ success: false, message: 'Complete delivery address is required' });
    }

    const settings = (await Setting.findOne({ key: 'site_config' })) || {
      shippingCharge: 99,
      freeShippingThreshold: 1499,
      taxRatePercent: 18,
    };

    let subtotal = 0;
    const orderItems = [];

    for (const reqItem of items) {
      const product = await Product.findById(reqItem.productId);
      if (!product || !product.isPublished) {
        return res.status(404).json({ success: false, message: 'One or more products not found' });
      }
      let unitPrice = product.sellingPrice;
      let regularPrice = product.regularPrice;
      let sku = product.sku;
      let size = '';
      let color = '';
      let availableStock = product.stock;

      if (reqItem.variantId && product.variants.length > 0) {
        const variant = product.variants.id(reqItem.variantId);
        if (!variant) {
          return res.status(404).json({ success: false, message: `Variant not found for ${product.name}` });
        }
        unitPrice = variant.sellingPrice;
        regularPrice = variant.regularPrice;
        sku = variant.sku;
        size = variant.size;
        color = variant.color;
        availableStock = variant.stock;
      }

      const qty = Number(reqItem.quantity) || 1;
      if (availableStock < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
        });
      }

      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      orderItems.push({
        product: product._id,
        variantId: reqItem.variantId || null,
        nameSnapshot: product.name,
        skuSnapshot: sku,
        imageSnapshot: product.images?.[0]?.url || '',
        size,
        color,
        quantity: qty,
        regularPriceSnapshot: regularPrice,
        unitPriceSnapshot: unitPrice,
        lineTotal,
      });
    }

    let discount = 0;
    let freeShipping = false;
    let appliedCouponCode = '';
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (
        coupon &&
        new Date(coupon.expiresAt) >= new Date() &&
        (coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit) &&
        subtotal >= coupon.minOrderAmount
      ) {
        const reserved = await Coupon.findOneAndUpdate(
          {
            _id: coupon._id,
            $or: [{ usageLimit: null }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }],
          },
          { $inc: { usedCount: 1 } },
          { new: true }
        );
        if (reserved) {
          appliedCouponCode = reserved.code;
          if (reserved.type === 'percentage') {
            discount = Math.round((subtotal * reserved.value) / 100);
            if (reserved.maxDiscountAmount) discount = Math.min(discount, reserved.maxDiscountAmount);
          } else if (reserved.type === 'fixed') {
            discount = Math.min(reserved.value, subtotal);
          } else if (reserved.type === 'free_shipping') {
            freeShipping = true;
          }
        }
      }
    }

    const shippingCharge =
      freeShipping || subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingCharge;
    const taxableAmount = Math.max(0, subtotal - discount);
    const taxAmount = Math.round((taxableAmount * (settings.taxRatePercent || 0)) / 100);
    const totalAmount = taxableAmount + shippingCharge + taxAmount;

    const orderNumber = generateOrderNumber();
    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      customerSnapshot: {
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone || deliveryAddress.phone,
      },
      deliveryAddressSnapshot: deliveryAddress,
      items: orderItems,
      subtotal,
      discount,
      couponCode: appliedCouponCode,
      shippingCharge,
      taxAmount,
      totalAmount,
      paymentMethod,
      paymentStatus: 'Pending',
      orderStatus: paymentMethod === 'COD' ? 'Confirmed' : 'Pending',
      statusHistory: [
        {
          status: paymentMethod === 'COD' ? 'Confirmed' : 'Pending',
          note: paymentMethod === 'COD' ? 'COD Order Confirmed' : 'Awaiting online payment',
          updatedBy: 'customer',
        },
      ],
      invoiceNumber: `INV-${orderNumber}`,
      notes,
    });

    await deductStockForOrder(order, 'customer_order');
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: '' });

    await createNotification({
      recipientType: 'admin',
      title: 'New Order Received',
      message: `Order ${order.orderNumber} for ₹${order.totalAmount} (${paymentMethod})`,
      type: 'order',
      link: `/admin/orders`,
    });

    await createNotification({
      recipientType: 'user',
      user: req.user._id,
      title: 'Order Placed',
      message: `Your order ${order.orderNumber} has been placed.`,
      type: 'order',
      link: `/account/orders/${order._id}`,
    });

    await sendEmail({
      to: req.user.email,
      subject: `ARRMORA Order Confirmation — ${order.orderNumber}`,
      html: `<h2>Thank you for your order, ${req.user.name}</h2><p>Order Number: <strong>${order.orderNumber}</strong></p><p>Total: ₹${order.totalAmount}</p>`,
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const requestReturn = async (req, res, next) => {
  try {
    const { reason, description } = req.body;
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.orderStatus !== 'Delivered') {
      return res.status(400).json({ success: false, message: 'Only delivered orders can be returned' });
    }
    const existingReturn = await ReturnRequest.findOne({ order: order._id });
    if (existingReturn) {
      return res.status(409).json({ success: false, message: 'A return request already exists for this order' });
    }

    const returnReq = await ReturnRequest.create({
      order: order._id,
      user: req.user._id,
      reason,
      description,
      refundAmount: order.totalAmount,
    });

    order.orderStatus = 'Return Requested';
    order.statusHistory.push({
      status: 'Return Requested',
      note: reason,
      updatedBy: 'customer',
    });
    await order.save();

    await createNotification({
      recipientType: 'admin',
      title: 'Return Requested',
      message: `Return requested for order ${order.orderNumber}: ${reason}`,
      type: 'return',
      link: '/admin/orders',
    });

    res.status(201).json({ success: true, returnRequest: returnReq });
  } catch (err) {
    next(err);
  }
};

export const getAdminOrders = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.orderStatus = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { orderNumber: rx },
        { 'customerSnapshot.name': rx },
        { 'customerSnapshot.email': rx },
      ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      Order.countDocuments(filter),
    ]);
    res.json({
      success: true,
      orders,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, note = '', courier } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const prevStatus = order.orderStatus;
    order.orderStatus = orderStatus;
    if (courier) order.courier = { ...order.courier, ...courier };
    order.statusHistory.push({
      status: orderStatus,
      note,
      updatedBy: req.admin?.email || 'admin',
    });

    if (
      (orderStatus === 'Cancelled' || orderStatus === 'Returned') &&
      prevStatus !== 'Cancelled' &&
      prevStatus !== 'Returned'
    ) {
      await restoreStockForOrder(
        order,
        orderStatus === 'Cancelled' ? 'order_restore' : 'return_restore',
        req.admin?.email || 'admin'
      );
    }
    if (orderStatus === 'Refunded') {
      order.paymentStatus = 'Refunded';
    }

    await order.save();

    await createNotification({
      recipientType: 'user',
      user: order.user,
      title: `Order ${orderStatus}`,
      message: `Your order ${order.orderNumber} is now ${orderStatus}.`,
      type: 'order',
      link: `/account/orders/${order._id}`,
    });

    await sendEmail({
      to: order.customerSnapshot.email,
      subject: `ARRMORA Order ${order.orderNumber} — ${orderStatus}`,
      html: `<p>Your order <strong>${order.orderNumber}</strong> status has been updated to <strong>${orderStatus}</strong>.</p>`,
    });

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.orderStatus !== 'Delivered') {
      return res.status(400).json({ success: false, message: 'Only delivered orders can be returned' });
    }
    const existingReturn = await ReturnRequest.findOne({ order: order._id });
    if (existingReturn) {
      return res.status(409).json({ success: false, message: 'A return request already exists for this order' });
    }

    if (!['Pending', 'Confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Only Pending or Confirmed orders can be cancelled',
      });
    }

    order.orderStatus = 'Cancelled';
    order.statusHistory.push({
      status: 'Cancelled',
      note: req.body?.reason || 'Cancelled by customer',
      updatedBy: 'customer',
    });
    await order.save();
    await restoreStockForOrder(order, 'order_restore', 'customer_cancel');

    await sendEmail({
      to: order.customerSnapshot.email,
      subject: `ARRMORA Order ${order.orderNumber} Cancelled`,
      html: `<p>Your order <strong>${order.orderNumber}</strong> has been cancelled as requested.</p>`,
    });

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const getOrderInvoice = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({
      success: true,
      invoice: {
        invoiceNumber: order.invoiceNumber || `INV-${order.orderNumber}`,
        orderNumber: order.orderNumber,
        issuedAt: order.createdAt,
        customer: order.customerSnapshot,
        billingAndShipping: order.deliveryAddressSnapshot,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        shippingCharge: order.shippingCharge,
        taxAmount: order.taxAmount,
        totalAmount: order.totalAmount,
        currency: order.currency,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (err) {
    next(err);
  }
};
