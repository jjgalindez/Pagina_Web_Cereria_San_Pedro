import { getCatalogProducts, getCatalogCategories } from '@/lib/products/queries';
import CatalogBrowser from '@/components/catalog/CatalogBrowser';

interface CatalogProps {
  initialCategory?: string;
}

export default async function Catalog({ initialCategory }: CatalogProps) {
  const [products, categories] = await Promise.all([
    getCatalogProducts(),
    getCatalogCategories(),
  ]);

  return (
    <section
      aria-labelledby="catalog-title"
      className="bg-surface-base"
      style={{ paddingBlock: 'clamp(4rem, 8vw, 8rem)' }}
    >
      <div className="container-shell">
        {/* Encabezado */}
        <div className="max-w-2xl mb-8 md:mb-10">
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

        <CatalogBrowser
          key={initialCategory ?? 'all'}
          products={products}
          categories={categories}
          initialCategory={initialCategory}
        />
      </div>
    </section>
  );
}