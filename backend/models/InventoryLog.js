import mongoose from 'mongoose';

const inventoryLogSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, default: null },
    sku: { type: String, required: true },
    type: {
      type: String,
      enum: ['order_deduct', 'order_restore', 'manual_adjust', 'restock', 'return_restore'],
      required: true,
    },
    quantityChange: { type: Number, required: true },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    referenceId: { type: String, default: '' },
    note: { type: String, default: '' },
    performedBy: { type: String, default: 'system' },
  },
  { timestamps: true, collection: 'inventorylogs' }
);

export default mongoose.model('InventoryLog', inventoryLogSchema);
