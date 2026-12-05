import connectDB from '../../../../lib/db';
import User from '../../../../lib/models/User';
import { currentUser, requireUser, errorResponse } from '../../../../lib/auth';

export async function GET() {
    try { const user = await currentUser(); return user ? Response.json({ user }) : Response.json({ user: null }, { status: 401 }); }
    catch (error) { return errorResponse(error); }
}
export async function PATCH(request) {
    try {
        const { user, response } = await requireUser(); if (response) return response;
        const body = await request.json();
        const updates = { name: String(body.name || '').trim(), address: String(body.address || '').trim(), phone: String(body.phone || '').trim(), image: String(body.image || '').trim() };
        if (!updates.name) return Response.json({ error: 'Name is required.' }, { status: 400 });
        await connectDB();
        const updated = await User.findByIdAndUpdate(user._id, updates, { new: true, runValidators: true }).select('-passwordHash').lean();
        return Response.json({ user: updated });
    } catch (error) { return errorResponse(error); }
}
