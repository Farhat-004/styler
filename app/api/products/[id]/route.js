import mongoose from 'mongoose';
import connectDB from '../../../../lib/db';
import Product from '../../../../lib/models/Product';
import { requireAdmin, errorResponse } from '../../../../lib/auth';

export async function GET(_request, { params }) {
    try { const { id } = await params; if (!mongoose.isValidObjectId(id)) return Response.json({ error: 'Product not found.' }, { status: 404 }); await connectDB(); const product = await Product.findById(id).lean(); return product ? Response.json({ product }) : Response.json({ error: 'Product not found.' }, { status: 404 }); }
    catch (error) { return errorResponse(error); }
}
export async function PATCH(request, { params }) {
    try {
        const { response } = await requireAdmin(); if (response) return response;
        const { id } = await params; if (!mongoose.isValidObjectId(id)) return Response.json({ error: 'Product not found.' }, { status: 404 });
        const body = await request.json();
        const updates = { category: body.category, title: body.title, price: Number(body.price), quantity: Number(body.quantity), colors: body.colors || [], size: body.size || [], images: body.images || [], description: body.description, sizeChartImage: body.sizeChartImage || '' };
        await connectDB(); const product = await Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
        return product ? Response.json({ product }) : Response.json({ error: 'Product not found.' }, { status: 404 });
    } catch (error) { return errorResponse(error); }
}
export async function DELETE(_request, { params }) {
    try { const { response } = await requireAdmin(); if (response) return response; const { id } = await params; if (!mongoose.isValidObjectId(id)) return Response.json({ error: 'Product not found.' }, { status: 404 }); await connectDB(); const product = await Product.findByIdAndDelete(id); return product ? Response.json({ ok: true }) : Response.json({ error: 'Product not found.' }, { status: 404 }); }
    catch (error) { return errorResponse(error); }
}
