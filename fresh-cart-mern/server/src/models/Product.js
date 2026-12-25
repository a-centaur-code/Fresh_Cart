import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['fruit', 'vegetable', 'sprout'],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'kg' },        // 'kg' | 'dozen' | 'bunch' | '250g' …
    stock: { type: Number, default: 0, min: 0 },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: { type: Boolean, default: true },   // soft-delete flag
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text' });

export default mongoose.model('Product', productSchema);
