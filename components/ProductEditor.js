"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, X } from "lucide-react";

const blank = { title: "", category: "", price: "", quantity: "", colors: "", size: "", description: "", images: [], sizeChartImage: "" };

export default function ProductEditor({ edit = false }) {
    const params = useParams(); const router = useRouter();
    const [form, setForm] = useState(blank); const [files, setFiles] = useState([]); const [chart, setChart] = useState(null);
    const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [loading, setLoading] = useState(edit);
    useEffect(() => {
        if (!edit || !params.id) return;
        fetch(`/api/products/${params.id}`).then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); const p = d.product; setForm({ title: p.title, category: p.category, price: String(p.price), quantity: String(p.quantity), colors: (p.colors || []).join(", "), size: (p.size || []).join(", "), description: p.description, images: p.images || [], sizeChartImage: p.sizeChartImage || "" }); }).catch((e) => setError(e.message)).finally(() => setLoading(false));
    }, [edit, params.id]);

    const change = (key) => (e) => setForm((old) => ({ ...old, [key]: e.target.value }));
    async function upload(file) {
        const sign = await fetch("/api/uploads/signature", { method: "POST" }); const signature = await sign.json();
        if (!sign.ok) throw new Error(signature.error || "Could not sign the image upload.");
        const data = new FormData(); data.append("file", file); data.append("api_key", signature.apiKey); data.append("timestamp", signature.timestamp); data.append("folder", signature.folder); data.append("signature", signature.signature);
        const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, { method: "POST", body: data });
        const result = await response.json(); if (!response.ok) throw new Error(result.error?.message || "Image upload failed."); return result.secure_url;
    }
    async function submit(e) {
        e.preventDefault(); setBusy(true); setError("");
        try {
            const uploaded = await Promise.all(files.map(upload));
            const sizeChartImage = chart ? await upload(chart) : form.sizeChartImage;
            const payload = { ...form, price: Number(form.price), quantity: Number(form.quantity), colors: form.colors.split(",").map((x) => x.trim()).filter(Boolean), size: form.size.split(",").map((x) => x.trim()).filter(Boolean), images: [...form.images, ...uploaded], sizeChartImage };
            const response = await fetch(edit ? `/api/products/${params.id}` : "/api/products", { method: edit ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
            const result = await response.json(); if (!response.ok) throw new Error(result.error || "Could not save product.");
            router.push("/admin"); router.refresh();
        } catch (e) { setError(e.message || "Could not save product."); }
        finally { setBusy(false); }
    }

    if (loading) return <div className="container py-20">Loading product…</div>;
    return <div className="container py-8 md:py-14 max-w-4xl"><Link href="/admin" className="text-xs flex gap-2 items-center text-[#777]"><ArrowLeft size={14}/> Back to dashboard</Link><div className="mt-7"><div className="label text-olive mb-2">Catalog management</div><h1 className="serif text-4xl">{edit ? "Edit product" : "Add a product"}</h1></div>
        <form onSubmit={submit} className="grid md:grid-cols-2 gap-5 bg-[#eeece6] p-5 md:p-8 mt-7">
            <Field label="Title" value={form.title} onChange={change("title")} required/>
            <Field label="Category" value={form.category} onChange={change("category")} required placeholder="Clothing, Home, Accessories…"/>
            <Field label="Price" type="number" min="0" step="0.01" value={form.price} onChange={change("price")} required/>
            <Field label="Quantity in stock" type="number" min="0" step="1" value={form.quantity} onChange={change("quantity")} required/>
            <Field label="Colors (comma separated)" value={form.colors} onChange={change("colors")}/>
            <Field label="Sizes (comma separated)" value={form.size} onChange={change("size")}/>
            <label className="block md:col-span-2"><span className="label">Description</span><textarea rows="5" value={form.description} onChange={change("description")} required className="block w-full p-3 border border-line bg-paper mt-2 text-sm outline-olive"/></label>
            <div className="md:col-span-2"><span className="label">Product images</span><label className="mt-2 flex items-center justify-center gap-3 border border-dashed border-[#aaa69b] bg-paper p-6 text-xs cursor-pointer"><ImagePlus size={18}/> Choose image files<input className="sr-only" type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))}/></label><p className="text-xs text-[#777] mt-2">{files.length ? `${files.length} new image(s) selected` : "Images upload securely to your Cloudinary account when you save."}</p>
                {!!form.images.length && <div className="flex gap-2 mt-3 flex-wrap">{form.images.map((src, i) => <div className="w-20 h-24 relative" key={src}><img className="w-full h-full object-cover" src={src} alt={`Product image ${i + 1}`}/><button type="button" aria-label="Remove image" onClick={() => setForm((old) => ({ ...old, images: old.images.filter((x) => x !== src) }))} className="absolute top-1 right-1 bg-paper p-1"><X size={12}/></button></div>)}</div>}
            </div>
            <div className="md:col-span-2"><span className="label">Size chart image (optional)</span><label className="mt-2 flex items-center gap-3 border border-dashed border-[#aaa69b] bg-paper p-4 text-xs cursor-pointer"><ImagePlus size={16}/>{chart?.name || (form.sizeChartImage ? "Current size chart uploaded" : "Choose a size chart image")}<input className="sr-only" type="file" accept="image/*" onChange={(e) => setChart(e.target.files?.[0] || null)}/></label></div>
            {error && <p role="alert" className="md:col-span-2 text-sm text-clay">{error}</p>}
            <button disabled={busy} className="btn md:col-span-2 disabled:opacity-60">{busy ? "Saving product…" : edit ? "Save changes" : "Create product"}</button>
        </form>
    </div>;
}
function Field({ label, value, onChange, type = "text", required, min, step, placeholder }) { return <label className="block"><span className="label">{label}</span><input className="block w-full p-3 border border-line bg-paper mt-2 text-sm outline-olive" type={type} min={min} step={step} value={value} onChange={onChange} required={required} placeholder={placeholder}/></label>; }
