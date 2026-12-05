import mongoose from 'mongoose';
import connectDB from '../../../lib/db';
import Product from '../../../lib/models/Product';
import Order from '../../../lib/models/Order';
import User from '../../../lib/models/User';
import { requireUser, errorResponse } from '../../../lib/auth';

export async function GET() {
    try {
        const { user, response } = await requireUser(); if (response) return response;
        await connectDB();
        const orders = await Order.find({ userId: user._id }).sort({ orderDate: -1 }).lean();
        return Response.json({ orders });
    } catch (error) { return errorResponse(error); }
}

export async function POST(request) {
    const { user, response } = await requireUser(); if (response) return response;
    let session;
    try {
        const body = await request.json();
        const address = String(body.address || '').trim();
        const input = Array.isArray(body.items) ? body.items : [];
        if (!address || !input.length) return Response.json({ error: 'Delivery address and at least one item are required.' }, { status: 400 });
        const quantities = new Map();
        for (const item of input) {
            const id = String(item.productId || ''); const quantity = Number(item.quantity);
            if (!mongoose.isValidObjectId(id) || !Number.isInteger(quantity) || quantity < 1) return Response.json({ error: 'One or more order items are invalid.' }, { status: 400 });
            quantities.set(id, (quantities.get(id) || 0) + quantity);
        }
        await connectDB();
        session = await mongoose.startSession();
        let created;
        await session.withTransaction(async () => {
            const lines = [];
            for (const [id, quantity] of quantities) {
                const product = await Product.findOneAndUpdate({ _id: id, quantity: { $gte: quantity } }, { $inc: { quantity: -quantity } }, { new: true, session });
                if (!product) throw new Error('An item is unavailable or does not have enough stock.');
                lines.push({ productId: product._id, quantity, unitPrice: product.price, totalPrice: product.price * quantity, title: product.title, image: product.images?.[0] || '' });
            }
            const totalPrice = lines.reduce((sum, item) => sum + item.totalPrice, 0);
            [created] = await Order.create([{ userId: user._id, address, items: lines, totalPrice }], { session });
            await User.updateOne({ _id: user._id }, { $push: { orders: created._id }, $set: { address } }, { session });
        });
        return Response.json({ order: created }, { status: 201 });
    } catch (error) {
        if (error?.message === 'An item is unavailable or does not have enough stock.') return Response.json({ error: error.message }, { status: 409 });
        return errorResponse(error);
    } finally { await session?.endSession(); }
}
