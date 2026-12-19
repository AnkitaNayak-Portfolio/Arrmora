import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const getCartQuery = (req) => {
  if (req.user) return { user: req.user._id };
  const guestId = req.headers['x-guest-id'] || req.query.guestId;
  if (guestId) return { guestId };
  return null;
};

export const getCart = async (req, res, next) => {
  try {
    const query = getCartQuery(req);
    if (!query) return res.json({ success: true, cart: { items: [] }, subtotal: 0 });
    const cart = await Cart.findOne(query).populate(
      'items.product',
      'name slug images sellingPrice regularPrice stock variants isPublished'
    );
    if (!cart) return res.json({ success: true, cart: { items: [] }, subtotal: 0 });

    const validItems = cart.items.filter((i) => i.product && i.product.isPublished);
    if (validItems.length !== cart.items.length) {
      cart.items = validItems;
      await cart.save();
    }

    const subtotal = validItems.reduce((sum, i) => sum + (i.priceSnapshot || i.product.sellingPrice) * i.quantity, 0);
    res.json({ success: true, cart, subtotal });
  } catch (err) {
    next(err);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const query = getCartQuery(req);
    if (!query) {
      return res.status(400).json({ success: false, message: 'User or guestId required' });
    }
    const { productId, variantId = null, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isPublished) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    let availableStock = product.stock;
    let price = product.sellingPrice;
    let size = '';
    let color = '';

    if (variantId && product.variants.length > 0) {
      const variant = product.variants.id(variantId);
      if (!variant) return res.status(404).json({ success: false, message: 'Variant not found' });
      availableStock = variant.stock;
      price = variant.sellingPrice;
      size = variant.size;
      color = variant.color;
    }

    if (availableStock < quantity) {
      return res.status(400).json({ success: false, message: 'Insufficient stock available' });
    }

    let cart = await Cart.findOne(query);
    if (!cart) {
      cart = await Cart.create({ ...query, items: [] });
    }

    const existingItem = cart.items.find(
      (i) =>
        i.product.toString() === productId &&
        String(i.variantId || '') === String(variantId || '')
    );

    if (existingItem) {
      const newQty = existingItem.quantity + Number(quantity);
      if (newQty > availableStock) {
        return res.status(400).json({ success: false, message: 'Exceeds available stock' });
      }
      existingItem.quantity = newQty;
      existingItem.priceSnapshot = price;
    } else {
      cart.items.push({
        product: productId,
        variantId,
        size,
        color,
        quantity: Number(quantity),
        priceSnapshot: price,
      });
    }

    await cart.save();
    await cart.populate(
      'items.product',
      'name slug images sellingPrice regularPrice stock variants isPublished'
    );
    res.json({ success: true, cart });
  } catch (err) {
    next(err);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const query = getCartQuery(req);
    if (!query) return res.status(400).json({ success: false, message: 'Cart identifier missing' });

    const { itemId, quantity } = req.body;
    const cart = await Cart.findOne(query);
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    const item = cart.items.id(itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Cart item not found' });

    if (Number(quantity) <= 0) {
      item.deleteOne();
    } else {
      const product = await Product.findById(item.product);
      const maxStock = item.variantId
        ? product?.variants.id(item.variantId)?.stock || 0
        : product?.stock || 0;
      if (Number(quantity) > maxStock) {
        return res.status(400).json({ success: false, message: `Only ${maxStock} units in stock` });
      }
      item.quantity = Number(quantity);
    }

    await cart.save();
    await cart.populate(
      'items.product',
      'name slug images sellingPrice regularPrice stock variants isPublished'
    );
    res.json({ success: true, cart });
  } catch (err) {
    next(err);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const query = getCartQuery(req);
    if (!query) return res.status(400).json({ success: false, message: 'Cart identifier missing' });

    const cart = await Cart.findOne(query);
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
    await cart.save();
    await cart.populate(
      'items.product',
      'name slug images sellingPrice regularPrice stock variants isPublished'
    );
    res.json({ success: true, cart });
  } catch (err) {
    next(err);
  }
};
