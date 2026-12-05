import connectDB from '../../../lib/db';
import Product from '../../../lib/models/Product';
import { requireAdmin, errorResponse } from '../../../lib/auth';

function clean(body) {
    return {
        category: String(body.category || '').trim(), title: String(body.title || '').trim(),
        price: Number(body.price), quantity: Number(body.quantity),
        colors: Array.isArray(body.colors) ? body.colors.map(String) : [],
        size: Array.isArray(body.size) ? body.size.map(String) : [],
        images: Array.isArray(body.images) ? body.images.map(String).filter(Boolean) : [],
        description: String(body.description || '').trim(), sizeChartImage: String(body.sizeChartImage || ''),
    };
}
export async function GET() {
    try { await connectDB(); const products = await Product.find().sort({ createdAt: -1 }).lean(); return Response.json({ products }); }
    catch (error) { return errorResponse(error); }
}
export async function POST(request) {
    try {
        const { response } = await requireAdmin(); if (response) return response;
        const data = clean(await request.json());
        if (!data.images.length) return Response.json({ error: 'Upload at least one product image.' }, { status: 400 });
        await connectDB(); const product = await Product.create(data);
        return Response.json({ product }, { status: 201 });
    } catch (error) { return errorResponse(error); }
}
