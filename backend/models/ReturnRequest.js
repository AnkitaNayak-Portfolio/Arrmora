import mongoose from 'mongoose';

const returnRequestSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reason: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Requested', 'Approved', 'Rejected', 'PickedUp', 'Refunded'],
      default: 'Requested',
    },
    refundAmount: { type: Number, default: 0 },
    adminNote: { type: String, default: '' },
    processedAt: { type: Date },
  },
  { timestamps: true, collection: 'returns' }
);

export default mongoose.model('ReturnRequest', returnRequestSchema);
