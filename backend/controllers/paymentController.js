import crypto from 'crypto';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { getRazorpayInstance, isRazorpayConfigured } from '../config/razorpay.js';
import { createNotification } from '../services/notificationService.js';

function safeCompare(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyRazorpaySignature(payload, signature, secret) {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return safeCompare(expected, signature);
}

export const createPaymentOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this order' });
    }
    if (order.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid' });
    }

    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay is not configured on this server. Use COD or configure RAZORPAY_KEY_ID/SECRET.',
      });
    }

    const rzp = getRazorpayInstance();
    const rzpOrder = await rzp.orders.create({
      amount: Math.round(order.totalAmount * 100),
      currency: order.currency || 'INR',
      receipt: order.orderNumber,
    });

    await Payment.create({
      order: order._id,
      user: req.user._id,
      provider: 'RAZORPAY',
      providerOrderId: rzpOrder.id,
      amount: order.totalAmount,
      currency: order.currency || 'INR',
      status: 'Created',
    });

    res.json({
      success: true,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    next(err);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
    if (!isRazorpayConfigured()) {
      return res.status(503).json({ success: false, message: 'Razorpay not configured' });
    }

    const isValid = verifyRazorpaySignature(
      `${razorpay_order_id}|${razorpay_payment_id}`,
      razorpay_signature,
      process.env.RAZORPAY_KEY_SECRET
    );

    if (!isValid) {
      await createNotification({
        recipientType: 'admin',
        title: 'Payment Verification Failed',
        message: `Signature mismatch for Razorpay order ${razorpay_order_id}`,
        type: 'payment',
        link: '/admin/orders',
      });
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this order' });
    }

    if (order.paymentStatus !== 'Paid') {
      order.paymentStatus = 'Paid';
      if (order.orderStatus === 'Pending') {
        order.orderStatus = 'Confirmed';
      }
      order.statusHistory.push({
        status: order.orderStatus,
        note: `Razorpay payment verified (${razorpay_payment_id})`,
        updatedBy: 'system',
      });
      await order.save();
    }

    await Payment.findOneAndUpdate(
      { providerOrderId: razorpay_order_id },
      {
        providerPaymentId: razorpay_payment_id,
        providerSignature: razorpay_signature,
        status: 'Captured',
      }
    );

    res.json({ success: true, message: 'Payment verified successfully', order });
  } catch (err) {
    next(err);
  }
};

export const paymentWebhook = async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return res.status(503).json({ success: false, message: 'Webhook secret not configured' });
    }
    const signature = req.headers['x-razorpay-signature'];
    const rawPayload = req.rawBody || JSON.stringify(req.body);
    if (!verifyRazorpaySignature(rawPayload, signature, webhookSecret)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const event = req.body.event;
    if (event === 'payment.captured') {
      const entity = req.body.payload?.payment?.entity;
      if (entity?.order_id) {
        const payment = await Payment.findOneAndUpdate(
          { providerOrderId: entity.order_id },
          { providerPaymentId: entity.id, status: 'Captured', webhookEventId: req.body.event },
          { new: true }
        );
        if (payment?.order) {
          const order = await Order.findById(payment.order);
          if (order && order.paymentStatus !== 'Paid') {
            order.paymentStatus = 'Paid';
            if (order.orderStatus === 'Pending') order.orderStatus = 'Confirmed';
            order.statusHistory.push({
              status: order.orderStatus,
              note: `Razorpay webhook captured (${entity.id})`,
              updatedBy: 'webhook',
            });
            await order.save();
          }
        }
      }
    }
    res.json({ status: 'ok' });
  } catch (err) {
    next(err);
  }
};
