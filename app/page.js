import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    Leaf,
    PackageCheck,
    Heart,
} from "lucide-react";
import FeaturedProducts from "../components/FeaturedProducts";
export default function Home() {
    return (
        <>
            <section className="container pt-5">
                <div className="relative min-h-[520px] md:min-h-[620px] overflow-hidden bg-[#d9d2c5]">
                    <img
                        className="image-cover absolute inset-0"
                        src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=90"
                        alt="Thoughtful everyday style"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent" />
                    <div className="relative z-10 min-h-[520px] md:min-h-[620px] flex items-center px-7 md:px-16 text-white">
                        <div className="max-w-xl">
                            <div className="label mb-5">
                                A softer kind of everyday
                            </div>
                            <h1 className="serif text-5xl md:text-7xl leading-[1.03]">
                                Live well.
                                <br />
                                Choose well.
                            </h1>
                            <p className="text-sm md:text-base leading-7 text-white/80 max-w-md mt-6">
                                Thoughtful clothing, home goods, and objects
                                made to bring a little more ease to the
                                everyday.
                            </p>
                            <Link
                                className="btn !bg-paper !text-ink !border-paper mt-8"
                                href="/products"
                            >
                                Explore the collection <ArrowRight size={15} />
                            </Link>
                        </div>
                    </div>
                    <div className="absolute bottom-6 right-7 text-white/70 label">
                        Everyday, considered — No. 01
                    </div>
                </div>
            </section>
            <section className="container py-16 md:py-24">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                        <div className="label text-olive mb-3">
                            The good things
                        </div>
                        <h2 className="serif text-3xl md:text-4xl">
                            Made for your everyday
                        </h2>
                    </div>
                    <Link
                        className="text-xs uppercase tracking-[.1em] flex gap-2 items-center"
                        href="/products"
                    >
                        Shop everything <ArrowUpRight size={15} />
                    </Link>
                </div>
                <FeaturedProducts />
            </section>
            <section className="bg-[#eae7df]">
                <div className="container py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">
                    <div className="max-w-lg">
                        <div className="label text-olive mb-4">
                            A little more meaning
                        </div>
                        <h2 className="serif text-4xl md:text-5xl leading-tight">
                            Less, but better.
                            <br />
                            Every single day.
                        </h2>
                        <p className="text-sm leading-7 text-[#77766f] mt-5">
                            We believe the things we live with should be
                            thoughtful, useful, and made to last. So we look for
                            the good materials, the considered details, and the
                            pieces you’ll keep reaching for.
                        </p>
                        <Link className="btn btn-light mt-7" href="/products">
                            Our point of view <ArrowRight size={15} />
                        </Link>
                    </div>
                    <div className="aspect-[1.2] overflow-hidden">
                        <img
                            className="image-cover"
                            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1100&q=85"
                            alt="Calm, considered home interior"
                        />
                    </div>
                </div>
            </section>
            <section className="container py-16 md:py-20">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
                    {[
                        [
                            Leaf,
                            "Good by nature",
                            "Better materials, thoughtfully chosen.",
                        ],
                        [
                            PackageCheck,
                            "Made to stay",
                            "Pieces you’ll reach for, season after season.",
                        ],
                        [
                            Heart,
                            "Small things matter",
                            "Made with care at every step.",
                        ],
                    ].map(([Icon, title, body]) => (
                        <div key={title}>
                            <Icon
                                className="mx-auto text-olive mb-4"
                                size={22}
                                strokeWidth={1.4}
                            />
                            <h3 className="serif text-xl">{title}</h3>
                            <p className="text-xs text-[#85847e] mt-2">
                                {body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </>
    );
}
