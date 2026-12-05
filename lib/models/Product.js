import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
    category: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    colors: [{ type: String, trim: true }],
    size: [{ type: String, trim: true }],
    images: [{ type: String, required: true }],
    description: { type: String, required: true, trim: true },
    sizeChartImage: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
