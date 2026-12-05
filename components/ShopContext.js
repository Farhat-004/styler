"use client";
import { createContext, useContext, useEffect, useState } from "react";

const Shop = createContext(null);

export function ShopProvider({ children }) {
    const [cart, setCart] = useState([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("styler-cart") || "[]",
            );
            setCart(
                Array.isArray(saved) ?
                    saved.filter((item) =>
                        /^[a-f\d]{24}$/i.test(String(item.id)),
                    )
                :   [],
            );
        } catch {}
        setReady(true);
    }, []);
    useEffect(() => {
        if (ready) localStorage.setItem("styler-cart", JSON.stringify(cart));
    }, [cart, ready]);

    const add = (product, qty = 1) => {
        const normalized = {
            ...product,
            id: String(product._id || product.id),
            slug: String(product._id || product.id),
            name: product.title || product.name,
            image: product.images?.[0] || product.image || "",
            color: product.colors?.[0] || product.color || "",
        };
        setCart((old) => {
            const found = old.find((x) => x.id === normalized.id);
            return found ?
                    old.map((x) =>
                        x.id === normalized.id ? { ...x, qty: x.qty + qty } : x,
                    )
                :   [...old, { ...normalized, qty }];
        });
    };

    // looks like a mistake in change < sign
    const change = (id, qty) =>
        setCart((old) =>
            qty < 1 ?
                old.filter((x) => x.id !== id)
            :   old.map((x) => (x.id === id ? { ...x, qty } : x)),
        );
    const remove = (id) => setCart((old) => old.filter((x) => x.id !== id));
    return (
        <Shop.Provider
            value={{
                cart,
                add,
                change,
                remove,
                count: cart.reduce((n, x) => n + x.qty, 0),
                subtotal: cart.reduce((n, x) => n + x.price * x.qty, 0),
                clear: () => setCart([]),
            }}
        >
            {children}
        </Shop.Provider>
    );
}
export const useShop = () => useContext(Shop);
