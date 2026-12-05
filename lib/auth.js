import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import connectDB from "./db";
import User from "./models/User";

const cookieName = "styler_session";
function secret() {
    if (!process.env.AUTH_SECRET)
        throw new Error("Missing AUTH_SECRET. Add it to .env.local.");
    return new TextEncoder().encode(process.env.AUTH_SECRET);
}

export async function createSession(userId) {
    const token = await new SignJWT({ sub: String(userId) })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(secret());
    const store = await cookies();
    store.set(cookieName, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    });
}

export async function clearSession() {
    const store = await cookies();
    store.set(cookieName, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
    });
}

export async function currentUser() {
    const store = await cookies();
    const token = store.get(cookieName)?.value;
    if (!token) return null;
    let payload;
    try {
        ({ payload } = await jwtVerify(token, secret()));
    } catch {
        return null;
    }
    await connectDB();
    return await User.findById(payload.sub).select("-passwordHash").lean();
}

export async function requireUser() {
    const user = await currentUser();
    if (!user)
        return {
            user: null,
            response: Response.json(
                { error: "Sign in required." },
                { status: 401 },
            ),
        };
    return { user, response: null };
}

export async function requireAdmin() {
    const result = await requireUser();
    if (!result.user) return result;
    if (result.user.role !== "admin")
        return {
            user: null,
            response: Response.json(
                { error: "Admin access required." },
                { status: 403 },
            ),
        };
    return result;
}

export function errorResponse(error) {
    console.error(error);
    if (error?.name === "ValidationError" || error?.name === "CastError") {
        return Response.json({ error: error.message }, { status: 400 });
    }
    if (error?.code === 11000)
        return Response.json(
            { error: "An account with this email already exists." },
            { status: 409 },
        );
    if (error?.message?.startsWith("Missing "))
        return Response.json({ error: error.message }, { status: 503 });
    return Response.json(
        { error: "Something went wrong. Please try again." },
        { status: 500 },
    );
}

export { cookieName };
