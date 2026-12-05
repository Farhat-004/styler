import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI;

let cache = globalThis.mongooseCache;
if (!cache) cache = globalThis.mongooseCache = { conn: null, promise: null };

export default async function connectDB() {
    if (!uri) throw new Error('Missing MONGODB_URI. Add it to .env.local.');
    if (cache.conn) return cache.conn;
    if (!cache.promise) {
        cache.promise = mongoose.connect(uri).then((m) => m);
    }
    try {
        cache.conn = await cache.promise;
    } catch (error) {
        cache.promise = null;
        throw error;
    }
    return cache.conn;
}
