import { v2 as cloudinary } from "cloudinary";
import { requireAdmin, errorResponse } from "../../../../lib/auth";

export async function POST() {
    try {
        const { response } = await requireAdmin();
        if (response) return response;
        const {
            CLOUDINARY_CLOUD_NAME,
            CLOUDINARY_API_KEY,
            CLOUDINARY_API_SECRET,
        } = process.env;
        if (
            !CLOUDINARY_CLOUD_NAME ||
            !CLOUDINARY_API_KEY ||
            !CLOUDINARY_API_SECRET
        )
            throw new Error("Missing Cloudinary credentials.");
        const timestamp = Math.floor(Date.now() / 1000);
        const folder = "styler/products";
        const signature = cloudinary.utils.api_sign_request(
            { timestamp, folder },
            CLOUDINARY_API_SECRET,
        );
        return Response.json({
            timestamp,
            folder,
            signature,
            cloudName: CLOUDINARY_CLOUD_NAME,
            apiKey: CLOUDINARY_API_KEY,
        });
    } catch (error) {
        return errorResponse(error);
    }
}
