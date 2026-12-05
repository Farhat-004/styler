import Link from "next/link";
import { ArrowUpRight, Instagram } from "lucide-react";
import NewsletterForm from "./NewsletterForm";
export default function Footer() {
    return (
        <footer className="bg-[#eae7df] mt-20">
            <div className="container py-12 md:py-16">
                <div className="grid md:grid-cols-4 gap-10 pb-12 border-b border-[#d7d3ca]">
                    <div className="md:col-span-2">
                        <div className="serif text-3xl tracking-[.12em]">
                            styler.
                        </div>
                        <p className="text-sm text-[#77766f] mt-4 max-w-sm leading-6">
                            Considered things for everyday. Made with care,
                            chosen to last, and designed to feel like home.
                        </p>
                    </div>
                    <div>
                        <div className="label mb-4">Explore</div>
                        <div className="flex flex-col gap-3 text-sm text-[#66655f]">
                            <Link href="/products">Shop all</Link>
                            <Link href="/profile">Your account</Link>
                            <Link href="/admin">Admin dashboard</Link>
                        </div>
                    </div>
                    <div>
                        <div className="label mb-4">Stay in the know</div>
                        <p className="text-sm text-[#77766f] mb-4">
                            A little note from us, every so often.
                        </p>
                        <NewsletterForm />
                    </div>
                </div>
                <div className="flex justify-between items-center pt-5 text-[10px] tracking-[.1em] uppercase text-[#77766f]">
                    <span>© 2026 styler Goods</span>
                    <span className="flex gap-4">
                        <Link href="/products">Shipping & returns</Link>
                        <Instagram size={16} />
                    </span>
                </div>
            </div>
        </footer>
    );
}
