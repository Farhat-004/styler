"use client";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";

export default function FeaturedProducts() {
    const [products, setProducts] = useState([]);
    useEffect(() => { fetch("/api/products").then((r) => r.json()).then((d) => setProducts((d.products || []).slice(0, 4))).catch(() => {}); }, []);
    if (!products.length) return <p className="text-sm text-[#85847e]">New pieces are on their way.</p>;
    return <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-5">{products.map((p) => <ProductCard key={p._id} product={p}/>)}</div>;
}
