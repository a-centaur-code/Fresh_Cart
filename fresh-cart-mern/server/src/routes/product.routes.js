import express from 'express';
import Product from '../models/Product.js';
import { protect, vendorOnly } from '../middleware/auth.js';
import { emitCatalog } from '../socket.js';

const router = express.Router();

const pickProductFields = (body = {}) => {
  const allowed = ['name', 'category', 'price', 'unit', 'stock', 'image', 'description', 'isActive'];
  const out = {};
  for (const key of allowed) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
};

// GET /api/products?search=&category=&minPrice=&maxPrice=&sort=&page=&limit=
router.get('/', async (req, res, next) => {
  try {
    const {
      search, category,
      minPrice, maxPrice,
      sort = 'newest',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = { isActive: true };
    if (category && category !== 'all') filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) filter.name = { $regex: search, $options: 'i' };

    const sortMap = {
      newest: '-createdAt',
      priceAsc: 'price',
      priceDesc: '-price',
      nameAsc: 'name',
    };
    const perPage = Math.min(50, Math.max(1, Number(limit)));
    const skip = (Math.max(1, Number(page)) - 1) * perPage;

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort(sortMap[sort] || '-createdAt')
        .skip(skip)
        .limit(perPage)
        .populate('vendor', 'name vendorName'),
      Product.countDocuments(filter),
    ]);

    res.json({ items, total, page: Number(page), pages: Math.ceil(total / perPage) || 1 });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/mine  (must be BEFORE /:id)
router.get('/mine', protect, vendorOnly, async (req, res, next) => {
  try {
    const items = await Product.find({ vendor: req.user._id }).sort('-createdAt');
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('vendor', 'name vendorName');
    if (!product || !product.isActive)
      return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// POST /api/products
router.post('/', protect, vendorOnly, async (req, res, next) => {
  try {
    const payload = pickProductFields(req.body);
    const product = await Product.create({
      ...payload,
      vendor: req.user._id,
    });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id
router.put('/:id', protect, vendorOnly, async (req, res, next) => {
  try {
    const payload = pickProductFields(req.body);
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, vendor: req.user._id },
      payload,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (payload.stock !== undefined) {
      emitCatalog('product:stock', { productId: String(product._id), stock: product.stock });
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id  (soft delete)
router.delete('/:id', protect, vendorOnly, async (req, res, next) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, vendor: req.user._id },
      { isActive: false },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product removed' });
  } catch (err) {
    next(err);
  }
});

export default router;
