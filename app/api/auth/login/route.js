import bcrypt from 'bcryptjs';
import connectDB from '../../../../lib/db';
import User from '../../../../lib/models/User';
import { createSession, errorResponse } from '../../../../lib/auth';

export async function POST(request) {
    try {
        const { email = '', password = '' } = await request.json();
        await connectDB();
        const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+passwordHash');
        if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) return Response.json({ error: 'Email or password is incorrect.' }, { status: 401 });
        await createSession(user._id);
        return Response.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) { return errorResponse(error); }
}
