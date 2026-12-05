import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    orders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
    image: { type: String, default: '' },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
