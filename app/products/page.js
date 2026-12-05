"use client";
import { useEffect, useMemo, useState } from "react";
import ProductCard from "../../components/ProductCard";

export default function ProductsPage() {
    const [category, setCategory] = useState("All");
    const [sort, setSort] = useState("Featured");
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    useEffect(() => {
        const initial = new URLSearchParams(window.location.search).get("category");
        if (["Clothing", "Home", "Accessories"].includes(initial)) setCategory(initial);
        fetch("/api/products")
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || "Could not load products.");
                setProducts(data.products || []);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const items = useMemo(() => {
        let list =
            category === "All" ? products : (
                products.filter((p) => p.category === category)
            );
        if (sort === "Price: low to high")
            list = [...list].sort((a, b) => a.price - b.price);
        if (sort === "Price: high to low")
            list = [...list].sort((a, b) => b.price - a.price);
        return list;
    }, [category, sort]);

    return (
        <div className="container py-10 md:py-16">
            <div className="text-center mb-10">
                <div className="label text-olive mb-3">Find your everyday</div>
                <h1 className="serif text-4xl md:text-5xl">The collection</h1>
                <p className="muted text-sm mt-3">
                    Thoughtful things, chosen to be lived with.
                </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-y border-line py-4 mb-6">
                <div className="flex gap-4 sm:gap-6 text-xs overflow-x-auto max-w-full">
                    {["All", "Clothing", "Home", "Accessories"].map((c) => (
                        <button
                            onClick={() => setCategory(c)}
                            className={`whitespace-nowrap ${category === c ? "font-bold border-b border-ink pb-1" : ""}`}
                            key={c}
                        >
                            {c}
                        </button>
                    ))}
                </div>
                <select
                    className="bg-transparent text-xs outline-none"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                >
                    <option>Featured</option>
                    <option>Price: low to high</option>
                    <option>Price: high to low</option>
                </select>
            </div>
            <p className="text-xs text-[#85847e] mb-5">{items.length} pieces</p>
            {loading ? <p className="py-12 text-center text-sm text-[#85847e]">Loading the collection…</p> : null}
            {error ? <p role="alert" className="py-12 text-center text-sm text-clay">{error}. Check your database setup.</p> : null}
            {!loading && !error && items.length === 0 ? <p className="py-12 text-center text-sm text-[#85847e]">No pieces in this collection yet.</p> : null}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-5">
                {items.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
        </div>
    );
}
