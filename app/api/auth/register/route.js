import bcrypt from 'bcryptjs';
import connectDB from '../../../../lib/db';
import User from '../../../../lib/models/User';
import { createSession, errorResponse } from '../../../../lib/auth';

export async function POST(request) {
    try {
        const body = await request.json();
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!name || !email || password.length < 8) return Response.json({ error: 'Name, valid email, and a password of at least 8 characters are required.' }, { status: 400 });
        await connectDB();
        const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
        await createSession(user._id);
        return Response.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } }, { status: 201 });
    } catch (error) { return errorResponse(error); }
}
