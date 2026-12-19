import mongoose from 'mongoose';

const newsletterSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'newsletters' }
);

export default mongoose.model('Newsletter', newsletterSchema);
