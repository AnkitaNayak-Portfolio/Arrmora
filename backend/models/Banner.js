import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    imageUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    ctaText: { type: String, default: 'Shop Now' },
    ctaLink: { type: String, default: '/shop' },
    secondaryCtaText: { type: String, default: '' },
    secondaryCtaLink: { type: String, default: '' },
    placement: {
      type: String,
      enum: ['hero', 'promo_top', 'promo_mid', 'editorial', 'announcement'],
      default: 'hero',
      index: true,
    },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'banners' }
);

export default mongoose.model('Banner', bannerSchema);
