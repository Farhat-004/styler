"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, Package, UserRound } from "lucide-react";
import { money } from "../../lib/products";

export default function ProfilePage() {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [mode, setMode] = useState("login");
    const [form, setForm] = useState({ name: "", email: "", password: "", address: "", phone: "", image: "" });
    const [notice, setNotice] = useState("");
    const [busy, setBusy] = useState(false);
    const update = (key) => (e) => setForm((old) => ({ ...old, [key]: e.target.value }));

    async function load() {
        const me = await fetch("/api/auth/me");
        if (!me.ok) { setUser(null); return; }
        const data = await me.json(); setUser(data.user);
        setForm((old) => ({ ...old, name: data.user.name || "", email: data.user.email || "", address: data.user.address || "", phone: data.user.phone || "", image: data.user.image || "" }));
        const response = await fetch("/api/orders"); if (response.ok) setOrders((await response.json()).orders || []);
    }
    useEffect(() => { load().catch(() => {}); }, []);

    async function submit(e) {
        e.preventDefault(); setBusy(true); setNotice("");
        try {
            if (user) {
                const response = await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
                const data = await response.json(); if (!response.ok) throw new Error(data.error);
                setUser(data.user); setNotice("Profile saved.");
            } else {
                const response = await fetch(`/api/auth/${mode === "register" ? "register" : "login"}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
                const data = await response.json(); if (!response.ok) throw new Error(data.error);
                await load(); setNotice("You’re signed in.");
            }
        } catch (error) { setNotice(error.message || "Could not save your changes."); }
        finally { setBusy(false); }
    }
    async function signOut() { await fetch("/api/auth/logout", { method: "POST" }); setUser(null); setOrders([]); setNotice("You’re signed out."); }

    return <div className="container py-10 md:py-16">
        <div className="label text-olive mb-3">Your corner</div><h1 className="serif text-4xl">My account</h1>
        {!user ? <section className="bg-[#eeece6] p-6 md:p-9 mt-9 max-w-xl"><h2 className="serif text-2xl">{mode === "register" ? "Create an account" : "Welcome back"}</h2><p className="text-sm text-[#777] mt-2">Sign in to see your orders and manage your details.</p>
            <form className="grid sm:grid-cols-2 gap-4 mt-7" onSubmit={submit}>
                {mode === "register" && <Field label="Name" value={form.name} onChange={update("name")} required/>}
                <Field label="Email address" type="email" value={form.email} onChange={update("email")} required/>
                <Field label="Password" type="password" value={form.password} onChange={update("password")} required minLength={mode === "register" ? 8 : undefined}/>
                <div className="sm:col-span-2"><button disabled={busy} className="btn">{busy ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"} <ArrowRight size={14}/></button></div>
            </form>
            <button className="text-xs underline mt-5" onClick={() => setMode(mode === "register" ? "login" : "register")}>{mode === "register" ? "Already have an account? Sign in" : "New here? Create an account"}</button>
            {notice && <p role="status" className="text-sm mt-4 text-olive">{notice}</p>}
        </section> : <div className="grid lg:grid-cols-[1fr_1fr] gap-8 mt-9">
            <section className="bg-[#eeece6] p-6 md:p-9"><div className="flex items-center gap-4 mb-7"><div className="w-12 h-12 bg-paper rounded-full overflow-hidden flex items-center justify-center">{user.image ? <img className="w-full h-full object-cover" src={user.image} alt="Profile"/> : <UserRound size={22}/>}</div><div><h2 className="serif text-2xl">Hello, {user.name}</h2><p className="text-xs text-[#777]">{user.email} · {user.role}</p></div></div>
                <form className="grid sm:grid-cols-2 gap-4" onSubmit={submit}><Field label="Name" value={form.name} onChange={update("name")} required/><Field label="Phone" value={form.phone} onChange={update("phone")}/><div className="sm:col-span-2"><Field label="Address" value={form.address} onChange={update("address")}/></div><div className="sm:col-span-2"><Field label="Profile image URL" value={form.image} onChange={update("image")}/></div><button disabled={busy} className="btn">Save profile</button></form>
                <div className="flex flex-wrap gap-4 mt-7">{user.role === "admin" && <Link className="text-xs underline" href="/admin">Open admin dashboard</Link>}<button onClick={signOut} className="text-xs underline flex items-center gap-2"><LogOut size={13}/> Sign out</button></div>{notice && <p role="status" className="text-sm mt-4 text-olive">{notice}</p>}
            </section>
            <section className="bg-[#eeece6] p-6 md:p-9"><h2 className="serif text-2xl flex items-center gap-3"><Package size={20}/> Your orders</h2>{orders.length ? orders.map((order) => <div key={order._id} className="border-t border-[#d9d6cf] mt-5 pt-4"><div className="flex justify-between gap-4 text-sm"><span>{new Date(order.orderDate).toLocaleDateString()}</span><span>{money(order.totalPrice)}</span></div><p className="text-xs text-olive mt-1">{order.status} · {order.items.length} items</p></div>) : <p className="text-sm text-[#777] mt-4">Your order history will appear here.</p>}</section>
        </div>}
        <Link href="/admin" className="inline-block text-xs text-[#85847e] mt-10 underline">Admin sign-in</Link>
    </div>;
}
function Field({ label, type = "text", value, onChange, required, minLength }) { return <label className="block"><span className="label">{label}</span><input className="block w-full p-3 border border-line bg-paper mt-2 text-sm outline-olive" type={type} value={value} onChange={onChange} required={required} minLength={minLength}/></label>; }
