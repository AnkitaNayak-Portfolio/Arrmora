import Product from '../models/Product.js';
import InventoryLog from '../models/InventoryLog.js';
import { createNotification } from './notificationService.js';

export const deductStockForOrder = async (order, performedBy = 'system') => {
  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) throw new Error(`Product not found: ${item.nameSnapshot}`);

    if (item.variantId && product.variants.length > 0) {
      const variant = product.variants.id(item.variantId);
      if (!variant) throw new Error(`Variant not found for ${product.name}`);
      if (variant.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name} (${variant.size})`);
      }
      const prev = variant.stock;
      variant.stock -= item.quantity;
      product.soldCount += item.quantity;
      await product.save();

      await InventoryLog.create({
        product: product._id,
        variantId: variant._id,
        sku: variant.sku,
        type: 'order_deduct',
        quantityChange: -item.quantity,
        previousStock: prev,
        newStock: variant.stock,
        referenceId: order.orderNumber,
        note: `Order ${order.orderNumber}`,
        performedBy,
      });

      if (variant.stock <= product.lowStockThreshold) {
        await createNotification({
          recipientType: 'admin',
          title: 'Low Stock Alert',
          message: `${product.name} (${variant.size}) has only ${variant.stock} units left.`,
          type: 'stock',
          link: '/admin/inventory',
        });
      }
    } else {
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }
      const prev = product.stock;
      product.stock -= item.quantity;
      product.soldCount += item.quantity;
      await product.save();

      await InventoryLog.create({
        product: product._id,
        sku: product.sku,
        type: 'order_deduct',
        quantityChange: -item.quantity,
        previousStock: prev,
        newStock: product.stock,
        referenceId: order.orderNumber,
        note: `Order ${order.orderNumber}`,
        performedBy,
      });

      if (product.stock <= product.lowStockThreshold) {
        await createNotification({
          recipientType: 'admin',
          title: 'Low Stock Alert',
          message: `${product.name} has only ${product.stock} units left.`,
          type: 'stock',
          link: '/admin/inventory',
        });
      }
    }
  }
};

export const restoreStockForOrder = async (order, reason = 'order_restore', performedBy = 'system') => {
  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) continue;

    if (item.variantId && product.variants.length > 0) {
      const variant = product.variants.id(item.variantId);
      if (variant) {
        const prev = variant.stock;
        variant.stock += item.quantity;
        await product.save();
        await InventoryLog.create({
          product: product._id,
          variantId: variant._id,
          sku: variant.sku,
          type: reason,
          quantityChange: item.quantity,
          previousStock: prev,
          newStock: variant.stock,
          referenceId: order.orderNumber,
          note: `Restored from ${order.orderNumber}`,
          performedBy,
        });
      }
    } else {
      const prev = product.stock;
      product.stock += item.quantity;
      await product.save();
      await InventoryLog.create({
        product: product._id,
        sku: product.sku,
        type: reason,
        quantityChange: item.quantity,
        previousStock: prev,
        newStock: product.stock,
        referenceId: order.orderNumber,
        note: `Restored from ${order.orderNumber}`,
        performedBy,
      });
    }
  }
};
