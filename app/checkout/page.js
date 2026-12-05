"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { useShop } from "../../components/ShopContext";
import { money } from "../../lib/products";

export default function CheckoutPage() {
    const { cart, subtotal, clear } = useShop();
    const [done, setDone] = useState(false); const [signedIn, setSignedIn] = useState(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
    useEffect(() => { fetch("/api/auth/me").then((r) => setSignedIn(r.ok)).catch(() => setSignedIn(false)); }, []);
    const shipping = subtotal >= 100 || !subtotal ? 0 : 8;
    async function submit(e) {
        e.preventDefault(); setBusy(true); setError("");
        const data = new FormData(e.currentTarget);
        const address = [`${data.get("firstName")} ${data.get("lastName")}`, data.get("address"), data.get("city"), data.get("postal"), data.get("country")].filter(Boolean).join(", ");
        try {
            const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address, items: cart.map((item) => ({ productId: item.id, quantity: item.qty })) }) });
            const result = await response.json(); if (!response.ok) throw new Error(result.error || "Could not create your order.");
            clear(); setDone(true);
        } catch (e) { setError(e.message); }
        finally { setBusy(false); }
    }
    if (done) return <div className="container py-24 text-center"><CheckCircle2 className="mx-auto text-olive" size={42}/><div className="label text-olive mt-6">Order received</div><h1 className="serif text-4xl mt-3">Thank you for choosing well.</h1><p className="text-sm text-[#777] mt-4">Your order is confirmed and now appears in your account.</p><Link className="btn mt-7" href="/profile">View your order</Link></div>;
    if (!cart.length) return <div className="container py-24 text-center"><h1 className="serif text-3xl">Your bag is empty</h1><Link className="btn mt-6" href="/products">Shop the collection</Link></div>;
    return <div className="container py-8 md:py-14"><Link href="/cart" className="text-xs text-[#777] flex gap-2 items-center mb-7"><ArrowLeft size={14}/> Back to bag</Link><h1 className="serif text-4xl mb-9">Checkout</h1>
        {signedIn === false && <div className="bg-[#eeece6] p-4 mb-6 text-sm">Please <Link className="underline font-bold" href="/profile">sign in or create an account</Link> before placing your order.</div>}
        {error && <p role="alert" className="bg-red-50 text-red-800 p-3 text-sm mb-6">{error}</p>}
        <form onSubmit={submit} className="grid lg:grid-cols-[1fr_360px] gap-10"><div className="space-y-8"><section><h2 className="serif text-2xl mb-5">Delivery</h2><div className="grid sm:grid-cols-2 gap-4"><Field label="First name" name="firstName" required/><Field label="Last name" name="lastName" required/><div className="sm:col-span-2"><Field label="Street address" name="address" required/></div><Field label="City" name="city" required/><Field label="Postal code" name="postal" required/><div className="sm:col-span-2"><label className="block"><span className="label">Country</span><select name="country" required className="w-full border border-line bg-transparent p-3 mt-2 text-sm"><option value="">Choose a country</option><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Australia</option><option>Bangladesh</option></select></label></div></div></section><section><h2 className="serif text-2xl mb-2">Payment</h2><p className="text-xs text-[#85847e]">Payment collection is not connected yet.</p><div className="border border-line p-4 mt-4 text-sm">Cash on delivery</div></section><button disabled={busy || signedIn !== true} type="submit" className="btn w-full lg:w-auto disabled:opacity-50">{busy ? "Placing order…" : "Place order"} <ArrowRight size={15}/></button></div><aside className="bg-[#eeece6] p-6 h-fit"><h2 className="serif text-2xl">Your order</h2>{cart.map((x) => <div key={x.id} className="flex justify-between gap-4 text-sm mt-5"><span>{x.name} <span className="text-[#85847e]">× {x.qty}</span></span><span>{money(x.price * x.qty)}</span></div>)}<div className="border-t border-[#d9d6cf] mt-6 pt-4 flex justify-between text-sm"><span>Shipping</span><span>{shipping ? money(shipping) : "Complimentary"}</span></div><div className="flex justify-between font-bold mt-4"><span>Estimated total</span><span>{money(subtotal + shipping)}</span></div><p className="text-[10px] text-[#85847e] mt-3">Final total is recalculated from current prices and stock when you place the order.</p></aside></form>
    </div>;
}
function Field({ label, name, required }) { return <label className="block"><span className="label">{label}</span><input name={name} required={required} autoComplete={name === "address" ? "street-address" : name} className="w-full border border-line bg-transparent p-3 mt-2 text-sm outline-olive"/></label>; }
