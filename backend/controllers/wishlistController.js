import Wishlist from '../models/Wishlist.js';

export const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
      'products',
      'name slug images sellingPrice regularPrice discountPercent stock'
    );
    res.json({ success: true, products: wishlist?.products || [] });
  } catch (err) {
    next(err);
  }
};

export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
    } else {
      const exists = wishlist.products.some((id) => id.toString() === productId);
      if (exists) {
        wishlist.products = wishlist.products.filter((id) => id.toString() !== productId);
      } else {
        wishlist.products.push(productId);
      }
      await wishlist.save();
    }
    await wishlist.populate(
      'products',
      'name slug images sellingPrice regularPrice discountPercent stock'
    );
    res.json({ success: true, products: wishlist.products });
  } catch (err) {
    next(err);
  }
};
