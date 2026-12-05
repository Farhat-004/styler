import connectDB from '../../../../lib/db';
import Order from '../../../../lib/models/Order';
import { requireAdmin, errorResponse } from '../../../../lib/auth';

export async function GET() {
    try { const { response } = await requireAdmin(); if (response) return response; await connectDB(); const orders = await Order.find().populate('userId', 'name email phone').sort({ orderDate: -1 }).lean(); return Response.json({ orders }); }
    catch (error) { return errorResponse(error); }
}
