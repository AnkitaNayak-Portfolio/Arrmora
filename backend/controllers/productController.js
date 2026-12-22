import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { escapeRegex } from '../utils/sanitize.js';

export const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      brand,
      minPrice,
      maxPrice,
      rating,
      inStock,
      sort = 'newest',
      search,
      featured,
      trending,
      newArrival,
      bestSeller,
      sale,
      all,
    } = req.query;

    const filter = {};
    if (all !== 'true') filter.isPublished = true;

    if (category) {
      const catDoc = await Category.findOne({ slug: category });
      if (catDoc) {
        filter.$and = (filter.$and || []).concat([
          { $or: [{ category: catDoc._id }, { subcategory: catDoc._id }] },
        ]);
      } else if (category.match(/^[0-9a-fA-F]{24}$/)) {
        filter.$and = (filter.$and || []).concat([
          { $or: [{ category }, { subcategory: category }] },
        ]);
      }
    }
    if (brand) filter.brand = new RegExp(escapeRegex(brand), 'i');
    if (minPrice || maxPrice) {
      filter.sellingPrice = {};
      if (minPrice) filter.sellingPrice.$gte = Number(minPrice);
      if (maxPrice) filter.sellingPrice.$lte = Number(maxPrice);
    }
    if (rating) filter.ratingAverage = { $gte: Number(rating) };
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (featured === 'true') filter.isFeatured = true;
    if (trending === 'true') filter.isTrending = true;
    if (newArrival === 'true') filter.isNewArrival = true;
    if (bestSeller === 'true') filter.isBestSeller = true;
    if (sale === 'true') filter.$expr = { $gt: ['$regularPrice', '$sellingPrice'] };
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { name: rx },
        { shortDescription: rx },
        { tags: rx },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { sellingPrice: 1 },
      price_desc: { sellingPrice: -1 },
      popularity: { soldCount: -1 },
      rating: { ratingAverage: -1 },
      discount: { discountPercent: -1, createdAt: -1 },
    };

    const skip = (Number(page) - 1) * Number(limit);
    const limitNum = Number(limit);

    const withDiscount = (p) => {
      if (!p.discountPercent && p.regularPrice > p.sellingPrice && p.regularPrice > 0) {
        return {
          ...p,
          discountPercent: Math.round(((p.regularPrice - p.sellingPrice) / p.regularPrice) * 100),
        };
      }
      return p;
    };

    let products;
    let total;

    if (sort === 'discount') {
      const allMatched = await Product.find(filter)
        .populate('category', 'name slug')
        .populate('subcategory', 'name slug')
        .lean();
      const computed = allMatched.map(withDiscount).sort((a, b) => b.discountPercent - a.discountPercent);
      total = computed.length;
      products = computed.slice(skip, skip + limitNum);
    } else {
      const [docs, count] = await Promise.all([
        Product.find(filter)
          .populate('category', 'name slug')
          .populate('subcategory', 'name slug')
          .sort(sortMap[sort] || sortMap.newest)
          .skip(skip)
          .limit(limitNum)
          .lean(),
        Product.countDocuments(filter),
      ]);
      products = docs.map(withDiscount);
      total = count;
    }

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: Number(page),
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isPublished: true, isFeatured: true })
      .populate('category', 'name slug')
      .limit(8)
      .lean();
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

export const searchProducts = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ success: true, products: [] });
    const rx = new RegExp(escapeRegex(q), 'i');
    const products = await Product.find({
      isPublished: true,
      $or: [{ name: rx }, { shortDescription: rx }, { tags: rx }],
    })
      .populate('category', 'name slug')
      .limit(20)
      .lean();
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).populate(
      'category',
      'name slug'
    );
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const [reviews, related] = await Promise.all([
      Review.find({ product: product._id, isApproved: true })
        .populate('user', 'name')
        .sort({ createdAt: -1 }),
      Product.find({
        category: product.category?._id,
        _id: { $ne: product._id },
        isPublished: true,
      }).limit(4),
    ]);

    res.json({ success: true, product, reviews, related });
  } catch (err) {
    next(err);
  }
};

export const createProductReview = async (req, res, next) => {
  try {
    const { rating, title, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const review = await Review.findOneAndUpdate(
      { product: product._id, user: req.user._id },
      { rating: Number(rating), title, comment, isApproved: true },
      { upsert: true, new: true }
    );

    const allReviews = await Review.find({ product: product._id, isApproved: true });
    product.ratingCount = allReviews.length;
    product.ratingAverage =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / (allReviews.length || 1);
    await product.save();

    res.status(201).json({ success: true, review });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const data = req.body;
    if (!data.slug && data.name) {
      data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    const product = await Product.create(data);
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    Object.assign(product, req.body);
    await product.save();
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};
