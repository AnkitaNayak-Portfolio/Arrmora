import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'site_config' },
    businessName: { type: String, default: 'ARRMORA' },
    tagline: { type: String, default: 'Pure Organic Luxury' },
    logoUrl: { type: String, default: '/images/arrmora-logo.jpg' },
    faviconUrl: { type: String, default: '/images/arrmora-logo.jpg' },
    email: { type: String, default: 'concierge@arrmora.com' },
    phone: { type: String, default: '+91 91149 56222' },
    address: { type: String, default: 'Mumbai, Maharashtra, India' },
    currency: { type: String, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    taxRatePercent: { type: Number, default: 18 },
    shippingCharge: { type: Number, default: 99 },
    freeShippingThreshold: { type: Number, default: 1499 },
    estimatedDeliveryDays: { type: String, default: '3-5 business days' },
    announcementText: {
      type: String,
      default: 'Complimentary Express Shipping on Orders Above ₹1,499 | 100% Certified Organic',
    },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com/arrmora' },
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    seo: {
      metaTitle: { type: String, default: 'ARRMORA | Pure Organic Luxury' },
      metaDescription: {
        type: String,
        default: 'Discover ARRMORA — curated organic essentials crafted with timeless luxury.',
      },
    },
    policies: {
      aboutUs: { type: String, default: '' },
      privacyPolicy: { type: String, default: '' },
      termsAndConditions: { type: String, default: '' },
      shippingPolicy: { type: String, default: '' },
      returnPolicy: { type: String, default: '' },
    },
  },
  { timestamps: true, collection: 'settings' }
);

export default mongoose.model('Setting', settingSchema);
