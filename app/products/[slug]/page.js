"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Heart, Minus, Plus, ArrowLeft } from "lucide-react";
import { money } from "../../../lib/products";
import { useShop } from "../../../components/ShopContext";
import ProductCard from "../../../components/ProductCard";

export default function ProductPage() {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [related, setRelated] = useState([]);
    const [qty, setQty] = useState(1);
    const [error, setError] = useState("");
    const { add } = useShop();
    useEffect(() => {
        if (!slug) return;
        fetch(`/api/products/${slug}`)
            .then(async (r) => {
                const data = await r.json();
                if (!r.ok)
                    throw new Error(
                        data.error || "Could not load this product.",
                    );
                setProduct(data.product);
            })
            .catch((e) => setError(e.message));
        fetch("/api/products")
            .then((r) => r.json())
            .then((d) =>
                setRelated(
                    (d.products || [])
                        .filter((p) => p._id !== slug)
                        .slice(0, 4),
                ),
            )
            .catch(() => {});
    }, [slug]);

    if (!product && !error)
        return (
            <div className="container py-24 text-center text-sm text-[#85847e]">
                Loading product…
            </div>
        );
    if (!product)
        return (
            <div className="container py-24 text-center">
                <h1 className="serif text-3xl">Product unavailable</h1>
                <p role="alert" className="text-sm text-clay mt-3">
                    {error}
                </p>
                <Link className="btn mt-6" href="/products">
                    Back to shop
                </Link>
            </div>
        );
    return (
        <div className="container py-6 md:py-10">
            <Link
                href="/products"
                className="text-xs text-[#777] flex gap-2 items-center mb-6"
            >
                <ArrowLeft size={14} /> Back to the collection
            </Link>
            <div className="grid md:grid-cols-2 gap-7 md:gap-14 items-start">
                <div className="space-y-3">
                    {(product.images || []).map((image) => (
                        <div className="aspect-[.82] bg-[#e9e4dc]" key={image}>
                            <img
                                className="image-cover"
                                src={image}
                                alt={product.title}
                            />
                        </div>
                    ))}
                </div>
                <div className="md:sticky md:top-28 py-2 md:py-8">
                    <div className="label text-olive">
                        {product.category} · {(product.colors || []).join(", ")}
                    </div>
                    <h1 className="serif text-4xl md:text-5xl mt-4">
                        {product.title}
                    </h1>
                    <div className="mt-4 text-lg">{money(product.price)}</div>
                    <p className="text-sm leading-7 text-[#74736d] mt-7">
                        {product.description}
                    </p>
                    {!!product.colors?.length && (
                        <div className="border-t border-line mt-8 pt-6">
                            <div className="label mb-3">
                                Colors — {product.colors.join(", ")}
                            </div>
                        </div>
                    )}
                    {!!product.size?.length && (
                        <div className="border-t border-line mt-4 pt-6">
                            <div className="label mb-3">Available sizes</div>
                            <div className="flex gap-2 flex-wrap">
                                {product.size.map((size) => (
                                    <span
                                        className="border border-line px-3 py-2 text-xs"
                                        key={size}
                                    >
                                        {size}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                    {product.sizeChartImage && (
                        <div className="mt-5">
                            <div className="label mb-3">Size chart</div>
                            <img
                                className="max-h-64 object-contain"
                                src={product.sizeChartImage}
                                alt={`${product.title} size chart`}
                            />
                        </div>
                    )}
                    <div className="flex gap-3 mt-7">
                        <div className="border border-line flex items-center">
                            <button
                                className="p-3"
                                onClick={() => setQty(Math.max(1, qty - 1))}
                                aria-label="Decrease quantity"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="text-sm w-5 text-center">
                                {qty}
                            </span>
                            <button
                                className="p-3"
                                onClick={() =>
                                    setQty(Math.min(product.quantity, qty + 1))
                                }
                                aria-label="Increase quantity"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                        <button
                            disabled={!product.quantity}
                            className="btn flex-1 disabled:opacity-50"
                            onClick={() => add(product, qty)}
                        >
                            {product.quantity ?
                                `Add to cart · ${money(product.price * qty)}`
                            :   "Out of stock"}
                        </button>
                        <button
                            className="border border-line p-3"
                            aria-label="Save"
                        >
                            <Heart size={18} />
                        </button>
                    </div>
                    <p className="text-xs text-[#85847e] mt-3">
                        {product.quantity} available
                    </p>
                    <div className="border-t border-line mt-8 pt-5 text-xs leading-6 text-[#77766f]">
                        Free shipping over $100
                        <br />
                        Easy returns within 30 days
                        <br />
                        Thoughtfully made and chosen to last
                    </div>
                </div>
            </div>
            {related.length > 0 && (
                <div className="mt-16">
                    <h2 className="serif text-3xl mb-7">You may also like</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {related.map((p) => (
                            <ProductCard key={p._id} product={p} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
