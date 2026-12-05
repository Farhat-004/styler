'use client';
import Link from 'next/link';
import { useShop } from './ShopContext';

export default function ProductCard({ product }) {
    const { add } = useShop();
    const id = product._id || product.id;
    const name = product.title || product.name;
    const image = product.images?.[0] || product.image;
    const color = product.colors?.[0] || product.color;
    return (
        <article className="product-card">
            <Link href={`/products/${id}`}>
                <div className="photo">
                    {image && <img className="image-cover" src={image} alt={name} />}
                    {product.tag && <span className="absolute top-3 left-3 bg-paper px-2.5 py-1 label text-[8px]">{product.tag}</span>}
                </div>
            </Link>
            <button className="quick btn !py-3 !text-[10px]" onClick={() => add(product)}>Quick add <span>+</span></button>
            <div className="flex justify-between gap-2 pt-3">
                <div><Link href={`/products/${id}`} className="text-sm">{name}</Link><div className="text-xs text-[#85847e] mt-1">{color}</div></div>
                <span className="text-sm">${product.price}</span>
            </div>
        </article>
    );
}
