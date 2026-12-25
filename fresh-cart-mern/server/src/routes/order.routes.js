import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect, vendorOnly } from '../middleware/auth.js';
import { emitToUser, emitCatalog } from '../socket.js';

const router = express.Router();

const ALLOWED = ['placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];

// POST /api/orders
// body: { items: [{ product, qty }], address, phone }
router.post('/', protect, async (req, res, next) => {
  const decremented = [];
  try {
    const { items, address, phone } = req.body;
    if (!items?.length) return res.status(400).json({ message: 'Your cart is empty' });
    if (!address || !phone)
      return res.status(400).json({ message: 'Delivery address and phone are required' });

    // Re-fetch from DB — never trust client prices
    const products = await Product.find({
      _id: { $in: items.map((i) => i.product) },
      isActive: true,
    });
    const byId = new Map(products.map((p) => [String(p._id), p]));

    const orderItems = [];
    let total = 0;

    for (const { product: pid, qty } of items) {
      const p = byId.get(String(pid));
      const q = Number(qty);
      if (!p) return res.status(400).json({ message: 'A product is unavailable' });
      if (!Number.isInteger(q) || q < 1)
        return res.status(400).json({ message: `Invalid quantity for ${p.name}` });

      // Atomic conditional stock decrement to prevent overselling
      const updated = await Product.findOneAndUpdate(
        { _id: p._id, isActive: true, stock: { $gte: q } },
        { $inc: { stock: -q } },
        { new: true }
      );
      if (!updated) {
        throw Object.assign(
          new Error(`Insufficient stock for ${p.name}`),
          { status: 409 }
        );
      }
      decremented.push({ product: p._id, qty: q, stock: updated.stock });

      total += p.price * q;
      orderItems.push({
        product: p._id,
        name: p.name,
        price: p.price,
        unit: p.unit,
        qty: q,
        vendor: p.vendor,
      });
    }

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      total: Number(total.toFixed(2)),
      address,
      phone,
      statusHistory: [{ status: 'placed' }],
    });

    // Broadcast updated stock to catalog subscribers
    decremented.forEach(({ product, stock }) => {
      emitCatalog('product:stock', { productId: String(product), stock });
    });

    // Notify each involved vendor
    [...new Set(orderItems.map((i) => String(i.vendor)))].forEach((vid) =>
      emitToUser(vid, 'order:new', { orderId: order._id, total: order.total })
    );

    res.status(201).json(order);
  } catch (err) {
    // Roll back any stock decrements if order creation or later checks fail
    if (decremented.length) {
      await Promise.all(
        decremented.map((d) =>
          Product.updateOne({ _id: d.product }, { $inc: { stock: d.qty } })
        )
      );
    }
    next(err);
  }
});

// GET /api/orders/mine
router.get('/mine', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('items.product', 'image category')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/vendor
router.get('/vendor', protect, vendorOnly, async (req, res, next) => {
  try {
    const orders = await Order.find({ 'items.vendor': req.user._id })
      .populate('customer', 'name email')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status
router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!ALLOWED.includes(status))
      return res.status(400).json({ message: 'Invalid status' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const isVendor = order.items.some(
      (i) => String(i.vendor) === String(req.user._id)
    );
    const isOwner = String(order.customer) === String(req.user._id);

    if (!isVendor && !isOwner)
      return res.status(403).json({ message: 'Not allowed' });
    if (isOwner && !isVendor && status !== 'cancelled')
      return res.status(403).json({ message: 'Customers can only cancel' });
    if (['delivered', 'cancelled'].includes(order.status))
      return res.status(400).json({ message: `Order already ${order.status}` });

    order.status = status;
    order.statusHistory.push({ status });
    await order.save();

    // Restore stock when an order is cancelled
    if (status === 'cancelled') {
      await Promise.all(
        order.items.map(async (i) => {
          const updated = await Product.findByIdAndUpdate(
            i.product,
            { $inc: { stock: i.qty } },
            { new: true }
          );
          if (updated) {
            emitCatalog('product:stock', {
              productId: String(updated._id),
              stock: updated.stock,
            });
          }
        })
      );
    }

    emitToUser(String(order.customer), 'order:update', {
      orderId: order._id,
      status,
    });
    [...new Set(order.items.map((i) => String(i.vendor)))].forEach((vid) =>
      emitToUser(vid, 'order:update', { orderId: order._id, status })
    );

    res.json(order);
  } catch (err) {
    next(err);
  }
});

export default router;
