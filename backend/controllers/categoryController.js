import Category from '../models/Category.js';

export const getCategories = async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isVisible: true };
    const categories = await Category.find(filter)
      .populate('parent', 'name slug')
      .sort({ displayOrder: 1, name: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, slug, description, image, bannerImage, parent, isVisible, isFeatured, displayOrder } =
      req.body;
    const generatedSlug =
      slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const category = await Category.create({
      name,
      slug: generatedSlug,
      description,
      image,
      bannerImage,
      parent: parent || null,
      isVisible: isVisible ?? true,
      isFeatured: isFeatured ?? false,
      displayOrder: displayOrder ?? 0,
    });
    res.status(201).json({ success: true, category });
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, category });
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
};
