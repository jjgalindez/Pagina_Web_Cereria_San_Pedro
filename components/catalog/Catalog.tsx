import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import AddToCartButton from '@/components/cart/AddToCartButton';

const Catalog = async () => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    console.error('Error fetching products:', error);
  }

  return (
    <section
      aria-labelledby="catalog-title"
      className="bg-surface-base"
      style={{ paddingBlock: 'clamp(4rem, 8vw, 8rem)' }}
    >
      <div className="container-shell">

        {/* Encabezado */}
        <div className="max-w-2xl mb-10 md:mb-14">
          <p className="flex items-center gap-2.5 mb-4 text-brand text-xs font-semibold tracking-[0.14em] uppercase">
            <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            Nuestros productos
          </p>
          <h2
            id="catalog-title"
            className="font-title text-[clamp(2.25rem,4.5vw,3.75rem)] font-medium leading-[1.1] tracking-tight text-balance"
          >
            Encuentra la vela{' '}
            <span className="italic text-brand">perfecta.</span>
          </h2>
          <p className="max-w-[50ch] mt-4 text-secondary text-[clamp(1rem,1.2vw,1.125rem)] leading-relaxed text-pretty">
            Explora nuestra colección y agrega las velas que te interesen
            para consultarlas todas juntas por WhatsApp.
          </p>
        </div>

        {/* Grid de productos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {data?.map((product) => (
            <div
              key={product.id}
              className="group h-full flex flex-col overflow-hidden rounded-2xl border border-default bg-surface-raised transition-all duration-300 ease-gentle hover:-translate-y-1 hover:shadow-float hover:border-flame-500"
            >
              {/* Imagen con enlace al detalle */}
              <Link href={`/product/${product.id}`} className="bg-surface-overlay">
                <Image
                  src={product.imagen_url}
                  alt={product.nombre}
                  width={400}
                  height={400}
                  className="w-full aspect-square object-cover transition-transform duration-500 ease-gentle group-hover:scale-[1.03]"
                />
              </Link>

              {/* Contenido */}
              <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                <div className="space-y-1.5">
                  <Link href={`/product/${product.id}`}>
                    <h3 className="font-title text-lg font-semibold leading-snug text-primary hover:text-brand transition-colors">
                      {product.nombre}
                    </h3>
                  </Link>
                  <p className="text-secondary text-sm leading-relaxed">
                    {product.descripcion}
                  </p>
                </div>

                <div className="space-y-1 text-sm">
                  <p className="text-primary">
                    <span className="text-secondary">Presentación:</span>{' '}
                    {product.presentacion}
                  </p>
                  <p className="text-primary">
                    <span className="text-secondary">Unidad de paquete:</span>{' '}
                    {product.unidad_paquete}
                  </p>
                </div>

                {/* Acciones: dos botones */}
                <div className="mt-2 flex flex-col gap-2">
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
                  <Link
                    href={`/product/${product.id}`}
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-cta-bg text-cta-text text-sm font-semibold transition-colors hover:bg-cta-hover"
                  >
                    Ver Detalles
                    <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Catalog;