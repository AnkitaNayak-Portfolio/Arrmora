import Order from '../models/Order.js';
import Setting from '../models/Setting.js';

export function resolveAssistantReply(message = '', settings = {}) {
  const q = String(message).toLowerCase().trim();
  const freeThreshold = settings?.freeShippingThreshold ?? 1499;
  const shippingCharge = settings?.shippingCharge ?? 99;
  const deliveryDays = settings?.estimatedDeliveryDays || '3-5 business days';
  const supportEmail = settings?.email || 'concierge@arrmora.com';
  const supportPhone = settings?.phone || '+91 91149 56222';

  if (!q) {
    return {
      reply: 'Hello! I am the ARRMORA Concierge. Ask me about delivery, refunds, damaged items, coupons, or order tracking.',
      actions: [],
      escalate: false,
    };
  }

  // Human / CS escalation
  if (/(human|agent|representative|customer\s*(support|service|care)|cs|call\s*me|speak\s*to|talk\s*to|complaint)/i.test(q)) {
    return {
      reply: `I'll connect you with our private client concierge right away. You can send a message on our Contact page or reach us at ${supportEmail} / ${supportPhone} (Mon–Sat, 10 AM – 7 PM IST).`,
      actions: [{ label: 'Contact Customer Support', to: '/contact' }],
      escalate: true,
    };
  }

  // Damaged / broken / leaked / wrong item
  if (/(damage|damaged|broken|leak|leaking|spilled|defective|wrong\s*item|missing\s*item|torn)/i.test(q)) {
    return {
      reply: `I'm truly sorry your formulation arrived damaged or incorrect. Please keep a photo of the bottle and outer box—you can submit a Return/Replacement request from My Account (Orders) or message our Customer Support team for priority replacement.`,
      actions: [
        { label: 'Request Return in Account', to: '/account' },
        { label: 'Contact Customer Support', to: '/contact' },
      ],
      escalate: true,
    };
  }

  // Refund / return / cancel
  if (/(refund|return|exchange|money\s*back|cancel)/i.test(q)) {
    return {
      reply: `Unopened ARRMORA formulations in original packaging can be returned within 14 days of delivery. You can request a return or cancel a Pending/Confirmed order directly from My Account → Orders. Approved refunds are processed within 5–7 business days.`,
      actions: [
        { label: 'Go to My Orders', to: '/account' },
        { label: 'Return Policy', to: '/return-policy' },
      ],
      escalate: false,
    };
  }

  // Delivery / shipping / tracking
  if (/(deliver|delivery|ship|shipping|dispatch|arrive|track|pincode|when\s*will|how\s*long|late)/i.test(q)) {
    return {
      reply: `Orders are dispatched within 24–48 hours and delivered in ${deliveryDays} across India. Shipping is complimentary on orders above ₹${freeThreshold} (otherwise ₹${shippingCharge}). You can track live shipment & courier status anytime in My Account.`,
      actions: [
        { label: 'Track My Order', to: '/account' },
        { label: 'Shipping Policy', to: '/shipping-policy' },
      ],
      escalate: false,
    };
  }

  // Coupons / discounts / offers
  if (/(coupon|promo|code|discount|offer|sale|arrmora10)/i.test(q)) {
    return {
      reply: `Use code ARRMORA10 at checkout for 10% off on orders above ₹1,000! You can also browse our Seasonal Sale for up to 35% off selected botanical formulations.`,
      actions: [{ label: 'Explore Seasonal Sale', to: '/shop?sale=true&sort=discount' }],
      escalate: false,
    };
  }

  // Password / login / account
  if (/(password|forgot|reset|login|sign\s*in|account|otp|code)/i.test(q)) {
    return {
      reply: `You can reset your password anytime using a 6-digit verification code sent via your registered Gmail/Email or Mobile Number.`,
      actions: [{ label: 'Reset Password', to: '/forgot-password' }],
      escalate: false,
    };
  }

  // Organic / ingredients / cruelty-free / products
  if (/(organic|natural|ingredient|paraben|sulfate|cruelty|vegan|skin|hair|tea|fragrance|perfume)/i.test(q)) {
    return {
      reply: `All ARRMORA formulations are 100% certified organic, cruelty-free, and cold-pressed in small batches with zero parabens, sulfates, or synthetic fillers.`,
      actions: [{ label: 'Browse Collections', to: '/categories' }],
      escalate: false,
    };
  }

  // Payment methods
  if (/(pay|payment|cod|cash\s*on\s*delivery|razorpay|upi|card)/i.test(q)) {
    return {
      reply: `We support both Cash on Delivery (COD) and secure online payments (UPI, Cards, NetBanking via Razorpay).`,
      actions: [{ label: 'View Bag', to: '/cart' }],
      escalate: false,
    };
  }

  // Fallback -> escalate to Customer Support
  return {
    reply: `I want to make sure you get the exact answer you need. For specialized assistance beyond general delivery, refund, or product queries, please reach our Customer Support concierge at ${supportEmail} or ${supportPhone}.`,
    actions: [{ label: 'Contact Customer Support', to: '/contact' }],
    escalate: true,
  };
}

export const chatWithAssistant = async (req, res, next) => {
  try {
    const message = String(req.body?.message || '').trim();
    const settings = await Setting.findOne({ key: 'site_config' }).lean();

    // Optional live order-number status lookup (e.g. ARM-20261218-1234)
    const orderMatch = message.match(/ARM-\d{8}-\d{4}/i);
    if (orderMatch) {
      const order = await Order.findOne({ orderNumber: orderMatch[0].toUpperCase() })
        .select('orderNumber orderStatus paymentStatus courier.name courier.trackingNumber')
        .lean();
      if (order) {
        const trackingInfo = order.courier?.trackingNumber
          ? ` Courier: ${order.courier.name || 'Assigned'} (Tracking: ${order.courier.trackingNumber}).`
          : '';
        return res.json({
          success: true,
          reply: `Order ${order.orderNumber} is currently "${order.orderStatus}" (Payment: ${order.paymentStatus}).${trackingInfo}`,
          actions: [
            { label: 'View Order Details', to: '/account' },
            { label: 'Need More Help? Contact CS', to: '/contact' },
          ],
          escalate: false,
        });
      }
      return res.json({
        success: true,
        reply: `I couldn't find an order matching ${orderMatch[0].toUpperCase()}. Please double-check the order number in My Account or contact Customer Support.`,
        actions: [
          { label: 'My Orders', to: '/account' },
          { label: 'Contact Customer Support', to: '/contact' },
        ],
        escalate: true,
      });
    }

    const result = resolveAssistantReply(message, settings || {});
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};
