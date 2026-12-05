import mongoose from 'mongoose';
import connectDB from '../../../../../lib/db';
import Order from '../../../../../lib/models/Order';
import { requireAdmin, errorResponse } from '../../../../../lib/auth';

const statuses = ['Pending', 'Confirmed', 'Shipping', 'Delivered'];
export async function PATCH(request, { params }) {
    try {
        const { response } = await requireAdmin(); if (response) return response;
        const { id } = await params; const { status } = await request.json();
        if (!mongoose.isValidObjectId(id)) return Response.json({ error: 'Order not found.' }, { status: 404 });
        if (!statuses.includes(status)) return Response.json({ error: 'Invalid order status.' }, { status: 400 });
        await connectDB(); const order = await Order.findByIdAndUpdate(id, { status }, { new: true, runValidators: true }).populate('userId', 'name email').lean();
        return order ? Response.json({ order }) : Response.json({ error: 'Order not found.' }, { status: 404 });
    } catch (error) { return errorResponse(error); }
}
