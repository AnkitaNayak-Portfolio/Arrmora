import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: String, enum: ['COD', 'RAZORPAY'], required: true },
    providerOrderId: { type: String, default: '', index: true },
    providerPaymentId: { type: String, default: '', index: true },
    providerSignature: { type: String, default: '' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['Created', 'Authorized', 'Captured', 'Failed', 'Refunded'],
      default: 'Created',
    },
    webhookEventId: { type: String, default: '' },
    failureReason: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, collection: 'payments' }
);

export default mongoose.model('Payment', paymentSchema);
