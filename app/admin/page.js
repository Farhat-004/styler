"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Box, ShoppingBag, Users, TrendingUp, Plus, Pencil, Trash2 } from "lucide-react";
import { money } from "../../lib/products";

const statuses = ["Pending", "Confirmed", "Shipping", "Delivered"];
export default function AdminPage() {
    const [user, setUser] = useState(undefined); const [orders, setOrders] = useState([]); const [products, setProducts] = useState([]); const [period, setPeriod] = useState("30"); const [error, setError] = useState(""); const [busyOrder, setBusyOrder] = useState("");
    async function load() {
        const me = await fetch("/api/auth/me"); if (!me.ok) { setUser(null); return; }
        const userData = await me.json(); setUser(userData.user);
        if (userData.user.role !== "admin") return;
        const [ordersResponse, productsResponse] = await Promise.all([fetch("/api/admin/orders"), fetch("/api/products")]);
        const ordersData = await ordersResponse.json(); const productsData = await productsResponse.json();
        if (!ordersResponse.ok) throw new Error(ordersData.error || "Could not load orders.");
        if (!productsResponse.ok) throw new Error(productsData.error || "Could not load products.");
        setOrders(ordersData.orders || []); setProducts(productsData.products || []);
    }
    useEffect(() => { load().catch((e) => setError(e.message)); }, []);
    const since = Date.now() - Number(period) * 86400000;
    const recent = useMemo(() => orders.filter((o) => new Date(o.orderDate).getTime() >= since), [orders, since]);
    const sales = recent.reduce((sum, order) => sum + order.totalPrice, 0);
    const customers = new Set(orders.map((o) => o.userId?._id || o.userId)).size;

    async function setStatus(id, status) {
        setBusyOrder(id); setError("");
        try { const r = await fetch(`/api/admin/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setOrders((old) => old.map((o) => o._id === id ? d.order : o)); }
        catch (e) { setError(e.message); } finally { setBusyOrder(""); }
    }
    async function deleteProduct(product) {
        if (!window.confirm(`Delete “${product.title}”?`)) return;
        const r = await fetch(`/api/products/${product._id}`, { method: "DELETE" }); const d = await r.json();
        if (!r.ok) setError(d.error || "Could not delete product."); else setProducts((old) => old.filter((p) => p._id !== product._id));
    }

    if (user === undefined) return <div className="container py-20">Loading dashboard…</div>;
    if (!user) return <div className="container py-24 text-center"><h1 className="serif text-4xl">Sign in to manage your store</h1><p className="text-sm text-[#777] mt-3">Admin access is restricted to approved accounts.</p><Link className="btn mt-6" href="/profile">Sign in</Link></div>;
    if (user.role !== "admin") return <div className="container py-24 text-center"><h1 className="serif text-4xl">Admin access required</h1><p className="text-sm text-[#777] mt-3">Your account doesn’t have the admin role.</p><Link className="btn mt-6" href="/profile">Back to account</Link></div>;

    return <div className="container py-8 md:py-12">
        <div className="flex flex-wrap justify-between items-end gap-4"><div><div className="label text-olive mb-2">Store management</div><h1 className="serif text-4xl">Good morning, {user.name}.</h1><p className="text-sm text-[#85847e] mt-2">Your live store at a glance.</p></div><Link href="/products" className="btn btn-light">View storefront <ArrowUpRight size={15}/></Link></div>
        {error && <p role="alert" className="bg-red-50 text-red-800 p-3 text-sm mt-5">{error}</p>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-8">{[["Sales", money(sales), TrendingUp], ["Orders", recent.length, ShoppingBag], ["Products", products.length, Box], ["Customers", customers, Users]].map(([n, v, Icon]) => <div className="bg-[#eeece6] p-4 md:p-5" key={n}><div className="flex justify-between items-center text-[#777]"><span className="text-xs">{n}</span><Icon size={16}/></div><div className="text-2xl md:text-3xl serif mt-4">{v}</div><div className="text-[10px] text-olive mt-1">{n === "Sales" ? `Past ${period} days` : "All time"}</div></div>)}</div>
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-6 mt-7">
            <section className="bg-[#eeece6] p-5 md:p-7"><div className="flex justify-between items-center"><div><div className="label">Sales overview</div><div className="serif text-2xl mt-2">{money(sales)}</div></div><label className="sr-only" htmlFor="period">Sales period</label><select id="period" value={period} onChange={(e) => setPeriod(e.target.value)} className="bg-transparent text-xs border border-line p-2"><option value="30">Last 30 days</option><option value="7">Last 7 days</option><option value="365">Last year</option></select></div><div className="h-48 flex items-end gap-2 md:gap-4 mt-6 border-b border-[#d9d6cf]">{Array.from({ length: 12 }, (_, i) => { const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - (11 - i) * Math.max(1, Math.floor(Number(period) / 12))); const value = recent.filter((o) => new Date(o.orderDate) >= cutoff).reduce((sum, o) => sum + o.totalPrice, 0); const max = Math.max(1, ...recent.map((o) => o.totalPrice)); return <div key={i} title={money(value)} className="flex-1 bg-olive/70 hover:bg-olive transition" style={{ height: `${Math.max(4, Math.min(100, value / max * 100))}%` }} />; })}</div><div className="flex justify-between text-[9px] text-[#85847e] mt-2"><span>Older</span><span>Recent</span><span>Today</span></div></section>
            <section className="bg-[#eeece6] p-5 md:p-7"><div className="flex justify-between items-center"><h2 className="serif text-2xl">Recent orders</h2><a href="#orders" className="text-xs underline">View all</a></div>{orders.slice(0, 5).map((order) => <div className="grid grid-cols-[1fr_auto] gap-1 py-3 border-t border-[#d9d6cf] mt-2" key={order._id}><span className="text-xs font-bold">{order._id.slice(-8).toUpperCase()}</span><span className="text-xs text-right">{money(order.totalPrice)}</span><span className="text-[10px] text-[#85847e]">{order.userId?.name || "Customer"} · {order.status}</span></div>)}{!orders.length && <p className="text-sm text-[#777] mt-5">New orders will appear here.</p>}</section>
        </div>
        <section id="orders" className="mt-7 bg-[#eeece6] p-5 md:p-7"><div className="flex justify-between items-center mb-5"><h2 className="serif text-2xl">Orders</h2><span className="text-xs text-[#777]">{orders.length} total</span></div><div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr className="border-b border-[#d9d6cf] text-[#777]"><th className="py-3 pr-4">Order</th><th className="py-3 pr-4">Customer</th><th className="py-3 pr-4">Date</th><th className="py-3 pr-4">Total</th><th className="py-3">Status</th></tr></thead><tbody>{orders.map((order) => <tr className="border-b border-[#d9d6cf]" key={order._id}><td className="py-3 pr-4">{order._id.slice(-8).toUpperCase()}</td><td className="py-3 pr-4">{order.userId?.name || "—"}</td><td className="py-3 pr-4">{new Date(order.orderDate).toLocaleDateString()}</td><td className="py-3 pr-4">{money(order.totalPrice)}</td><td className="py-3"><label className="sr-only" htmlFor={`status-${order._id}`}>Status for order {order._id.slice(-8)}</label><select id={`status-${order._id}`} disabled={busyOrder === order._id} className="bg-paper p-2" value={order.status} onChange={(e) => setStatus(order._id, e.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>{!orders.length && <p className="text-sm text-[#777] mt-3">No orders yet.</p>}</section>
        <section className="mt-7 bg-[#eeece6] p-5 md:p-7"><div className="flex justify-between items-center mb-5"><h2 className="serif text-2xl">Products</h2><Link href="/admin/products/new" className="btn !py-2 !px-3 !text-[9px]"><Plus size={13}/> Add product</Link></div><div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr className="border-b border-[#d9d6cf] text-[#777]"><th className="py-3 pr-4">Product</th><th className="py-3 pr-4">Category</th><th className="py-3 pr-4">Price</th><th className="py-3 pr-4">Stock</th><th className="py-3">Actions</th></tr></thead><tbody>{products.map((p) => <tr className="border-b border-[#d9d6cf]" key={p._id}><td className="py-3 pr-4"><div className="flex items-center gap-3">{p.images?.[0] && <img className="w-9 h-11 object-cover" src={p.images[0]} alt=""/>}{p.title}</div></td><td className="py-3 pr-4">{p.category}</td><td className="py-3 pr-4">{money(p.price)}</td><td className="py-3 pr-4">{p.quantity}</td><td className="py-3"><div className="flex gap-3"><Link href={`/admin/products/${p._id}`} aria-label={`Edit ${p.title}`}><Pencil size={15}/></Link><button aria-label={`Delete ${p.title}`} onClick={() => deleteProduct(p)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>{!products.length && <p className="text-sm text-[#777] mt-3">No products yet. Add the first one to start your catalog.</p>}</section>
    </div>;
}
