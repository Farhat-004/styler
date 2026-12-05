"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, Search, ShoppingBag, X, UserRound } from "lucide-react";
import { useShop } from "./ShopContext";
export default function Header() {
    const { count } = useShop();
    const [open, setOpen] = useState(false);
    return (
        <header className="bg-paper border-b border-[#e8e4dc] sticky top-0 z-40">
            <div className="container h-[70px] flex items-center justify-between">
                <button
                    className="mobile-nav p-2"
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle menu"
                >
                    {open ?
                        <X size={20} />
                    :   <Menu size={20} />}
                </button>
                <nav className="desktop-nav flex items-center gap-7 text-[11px] uppercase tracking-[.12em]">
                    <Link href="/">Home</Link>
                    <Link href="/products">Shop</Link>
                    <Link href="/products?category=Home">Home Products</Link>
                    <Link href="/products?category=Clothing">Clothing</Link>
                    <Link href="/products?category=Accessories">
                        Accessories
                    </Link>
                </nav>
                <Link
                    href="/"
                    className="serif text-[27px] tracking-[.12em] absolute left-1/2 -translate-x-1/2"
                >
                    styler<span className="text-olive">.</span>
                </Link>
                <div className="flex items-center gap-4">
                    <Link
                        className="hidden sm:block"
                        href="/products"
                        aria-label="Search"
                    >
                        <Search size={18} strokeWidth={1.5} />
                    </Link>
                    <Link
                        className="hidden sm:block"
                        href="/profile"
                        aria-label="Profile"
                    >
                        <UserRound size={18} strokeWidth={1.5} />
                    </Link>
                    <Link
                        className="relative"
                        href="/cart"
                        aria-label="Shopping bag"
                    >
                        <ShoppingBag size={19} strokeWidth={1.5} />
                        <span className="absolute -right-2 -top-2 rounded-full bg-clay text-white text-[9px] w-4 h-4 flex items-center justify-center">
                            {count}
                        </span>
                    </Link>
                </div>
            </div>
            {open && (
                <div className="mobile-nav flex-col border-t border-line bg-paper px-6 py-4 gap-4 text-xs uppercase tracking-[.13em]">
                    <Link onClick={() => setOpen(false)} href="/">
                        Return Home
                    </Link>
                    <Link onClick={() => setOpen(false)} href="/products">
                        Shop
                    </Link>
                    <Link
                        onClick={() => setOpen(false)}
                        href="/products?category=Clothing"
                    >
                        Clothing
                    </Link>
                    <Link
                        onClick={() => setOpen(false)}
                        href="/products?category=Home"
                    >
                        Home Items
                    </Link>
                    <Link
                        onClick={() => setOpen(false)}
                        href="/products?category=Accessories"
                    >
                        Accessories
                    </Link>
                    <Link onClick={() => setOpen(false)} href="/profile">
                        My account
                    </Link>
                </div>
            )}
        </header>
    );
}
