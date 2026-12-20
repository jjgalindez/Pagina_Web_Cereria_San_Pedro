import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Flame, History, ShieldCheck, Truck } from 'lucide-react';
import RevealOnScroll from '@/components/motion/RevealOnScroll';
import AddToCartButton from '@/components/cart/AddToCartButton';
import { getFeaturedProducts } from '@/lib/products/queries';

const TRUST_PILLARS = [
    { icon: ShieldCheck, title: 'Combustión limpia', detail: 'Larga duración y seguridad' },
    { icon: History, title: 'Tradición en Popayán', detail: 'Presentes en los eventos más importantes' },
    { icon: Flame, title: 'Acabados artesanales', detail: 'Cuidados en cada detalle' },
    { icon: Truck, title: 'Envío nacional', detail: 'Empaque seguro a toda Colombia' },
] as const;

export default async function FeaturedEssenceSection() {
    const products = await getFeaturedProducts(4);

    return (
        <section
            aria-labelledby="features-title"
            className="relative bg-surface-base text-primary overflow-hidden"
            style={{ paddingBlock: 'clamp(4rem, 8vw, 8rem)' }}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 -right-24 size-120 rounded-full bg-flame-500/5 blur-3xl"
            />

            <div className="container-shell relative space-y-10 md:space-y-12">
                {/* Encabezado + enlace al catálogo */}
                <RevealOnScroll>
                    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                        <div className="max-w-2xl">
                            <p className="flex items-center gap-2.5 mb-3 text-brand text-xs font-semibold tracking-[0.14em] uppercase">
                                <span className="size-1.75 shrink-0 rounded-full bg-current" aria-hidden="true" />
                                Nuestra esencia
                            </p>
                            <h2
                                id="features-title"
                                className="font-title text-[clamp(2.25rem,4.5vw,3.75rem)] font-medium leading-[1.1] tracking-tight text-balance"
                            >
                                Tradición que se siente{' '}
                                <span className="italic text-brand">en cada detalle.</span>
                            </h2>
                            <p className="max-w-[50ch] mt-3 text-secondary text-[clamp(1rem,1.2vw,1.125rem)] leading-relaxed text-pretty">
                                Diseños destacados de nustros productos para iluminar y decorar tus espacios.
                            </p>
                        </div>

                        <Link
                            href="/catalog"
                            className="inline-flex w-fit shrink-0 items-center gap-2 px-5 py-3 mb-5 rounded-lg border border-default bg-surface-raised text-sm font-semibold text-primary hover:border-flame-500 hover:text-brand transition-colors"
                        >
                            Ver todo el catálogo
                            <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
                        </Link>
                    </div>
                </RevealOnScroll>


                {products.length > 0 && (
                    <div
                        className="
              grid gap-5
              max-sm:grid-flow-col max-sm:auto-cols-[78%] max-sm:overflow-x-auto max-sm:snap-x max-sm:snap-mandatory max-sm:pb-2 max-sm:-mx-4 max-sm:px-4
              sm:grid-cols-2 lg:grid-cols-4
            "
                    >
                        {products.map((product, index) => (
                            <RevealOnScroll
                                key={product.id}
                                delay={index * 0.08}
                                className="h-full max-sm:snap-start"
                            >
                                <article className="group h-full flex flex-col overflow-hidden rounded-2xl border border-default bg-surface-raised transition-all duration-300 ease-gentle hover:-translate-y-1 hover:shadow-float hover:border-flame-500">
                                    <Link
                                        href={`/product/${product.id}`}
                                        className="relative block overflow-hidden bg-surface-overlay"
                                    >
                                        <Image
                                            src={product.imagen_url}
                                            alt={product.nombre}
                                            width={400}
                                            height={400}
                                            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 45vw, 25vw"
                                            className="w-full aspect-square object-cover transition-transform duration-500 ease-gentle group-hover:scale-[1.04]"
                                        />
                                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-black/60 text-white backdrop-blur-sm">
                                            Destacado
                                        </span>
                                    </Link>

                                    {/* Info + Acción */}
                                    <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                                        <div className="space-y-1">
                                            <Link href={`/product/${product.id}`}>
                                                <h3 className="font-title text-lg font-semibold leading-snug text-primary group-hover:text-brand transition-colors line-clamp-1">
                                                    {product.nombre}
                                                </h3>
                                            </Link>

                                            {product.descripcion && (
                                                <p className="text-xs text-secondary line-clamp-1">
                                                    {product.descripcion}
                                                </p>
                                            )}

                                            {product.presentacion && (
                                                <p className="text-xs text-primary pt-0.5">
                                                    <span className="text-secondary">Presentación:</span>{' '}
                                                    {product.presentacion}
                                                </p>
                                            )}
                                        </div>

                                        <AddToCartButton
                                            product={{
                                                id: product.id,
                                                nombre: product.nombre,
                                                descripcion: product.descripcion,
                                                presentacion: product.presentacion,
                                                unidad_paquete: product.unidad_paquete,
                                                imagen_url: product.imagen_url,
                                            }}
                                        />
                                    </div>
                                </article>
                            </RevealOnScroll>
                        ))}
                    </div>
                )}

                {/* Pilares de confianza en barra horizontal */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-8 mt-4  border-default">
                    {TRUST_PILLARS.map((item) => (
                        <div key={item.title} className="flex items-start gap-3">
                            <div className="size-10 shrink-0 rounded-full bg-brand text-surface-base flex items-center justify-center">
                                <item.icon size={18} strokeWidth={1.7} aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-primary leading-tight">
                                    {item.title}
                                </p>
                                <p className="text-xs text-secondary mt-1 leading-snug">
                                    {item.detail}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}