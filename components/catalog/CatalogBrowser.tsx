'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Search, X } from 'lucide-react';
import AddToCartButton from '@/components/cart/AddToCartButton';

interface CatalogProduct {
    id: number;
    nombre: string;
    descripcion: string;
    presentacion: string | null;
    unidad_paquete: number | null;
    imagen_url: string;
    categoria_id: number | null;
}

interface CatalogCategory {
    id: number;
    nombre: string;
    slug: string | null;
}

interface CatalogBrowserProps {
    products: CatalogProduct[];
    categories: CatalogCategory[];
    initialCategory?: string;
}

// Normaliza texto para búsqueda: minúsculas
function normalizeText(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export default function CatalogBrowser({ products, categories, initialCategory }: CatalogBrowserProps) {
    const [search, setSearch] = useState('');


    // Solo mostrar categorías que tengan productos + conteo por categoría
    const { visibleCategories, categoryMap } = useMemo(() => {
        const counts = new Map<number, number>();
        for (const product of products) {
            if (product.categoria_id !== null) {
                counts.set(product.categoria_id, (counts.get(product.categoria_id) ?? 0) + 1);
            }
        }

        const catMap = new Map(categories.map((c) => [c.id, c.nombre]));
        const withProducts = categories
            .filter((c) => (counts.get(c.id) ?? 0) > 0)
            .map((c) => ({ ...c, count: counts.get(c.id) ?? 0 }));

        return { visibleCategories: withProducts, categoryMap: catMap };
    }, [products, categories]);

    const [selectedCategory, setSelectedCategory] = useState<number | 'all'>(() => {
        if (!initialCategory) return 'all';
        const target = normalizeText(initialCategory);
        const match = visibleCategories.find(
            (c) =>
                normalizeText(c.slug ?? '') === target ||
                normalizeText(c.nombre) === target ||
                String(c.id) === target
        );
        return match ? match.id : 'all';
    });

    const filteredProducts = useMemo(() => {
        const query = normalizeText(search);

        return products.filter((product) => {
            const matchesCategory =
                selectedCategory === 'all' || product.categoria_id === selectedCategory;

            if (!matchesCategory) return false;
            if (!query) return true;

            const categoryName = product.categoria_id
                ? categoryMap.get(product.categoria_id) ?? ''
                : '';

            const searchable = normalizeText(
                `${product.nombre} ${product.descripcion} ${product.presentacion ?? ''} ${categoryName}`
            );

            return searchable.includes(query);
        });
    }, [products, selectedCategory, search, categoryMap]);

    const hasActiveFilters = search.trim() !== '' || selectedCategory !== 'all';

    const handleSelectCategory = (categoryId: number | 'all') => {
        setSelectedCategory(categoryId);

        const url = new URL(window.location.href);
        if (categoryId === 'all') {
            url.searchParams.delete('categoria');
        } else {
            const cat = visibleCategories.find((c) => c.id === categoryId);
            const paramValue = cat ? normalizeText(cat.slug || cat.nombre) : String(categoryId);
            url.searchParams.set('categoria', paramValue);
        }
        window.history.replaceState(null, '', url.pathname + url.search);
    };

    const clearFilters = () => {
        setSearch('');
        handleSelectCategory('all');
    };

    return (
        <div className="space-y-8">
            {/* Barra de filtros */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Buscador con flex */}
                    <div className="flex items-center gap-2.5 w-full sm:max-w-md px-3.5 py-2.5 rounded-sm border border-default bg-surface-raised focus-within:ring-2 focus-within:ring-brand">
                        <Search size={18} className="shrink-0 text-secondary" aria-hidden="true" />
                        <input
                            type="search"
                            aria-label="Buscar velas por nombre, referencia o presentación"
                            placeholder="Buscar vela, referencia (ej. No. 4) o presentación..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-transparent text-sm text-primary placeholder:text-secondary/60 focus:outline-none"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Limpiar búsqueda"
                                className="shrink-0 text-secondary hover:text-primary transition-colors"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Contador de resultados */}
                    <p className="text-sm text-secondary shrink-0">
                        Mostrando <strong className="text-primary">{filteredProducts.length}</strong> de{' '}
                        <strong className="text-primary">{products.length}</strong> productos
                    </p>
                </div>

                {/* Chips de categorías (scroll táctil en móvil, wrap en desktop) */}
                <div
                    role="group"
                    aria-label="Filtrar por categoría"
                    className="flex items-center gap-2 overflow-x-auto sm:flex-wrap pb-1 sm:pb-0 mb-4"
                >
                    <button
                        type="button"
                        onClick={() => handleSelectCategory('all')}
                        aria-pressed={selectedCategory === 'all'}
                        className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${selectedCategory === 'all'
                            ? 'bg-cta-bg text-cta-text shadow-sm'
                            : 'border border-default bg-surface-raised text-secondary hover:text-primary hover:border-flame-500'
                            }`}
                    >
                        Todas ({products.length})
                    </button>

                    {visibleCategories.map((cat) => {
                        const isActive = selectedCategory === cat.id;
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleSelectCategory(cat.id)}
                                aria-pressed={isActive}
                                className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${isActive
                                    ? 'bg-cta-bg text-cta-text shadow-sm'
                                    : 'border border-default bg-surface-raised text-secondary hover:text-primary hover:border-flame-500'
                                    }`}
                            >
                                {cat.nombre} ({cat.count})
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Grid de productos o estado vacío */}
            {filteredProducts.length === 0 ? (
                <div className="py-14 px-6 text-center rounded-2xl border border-default bg-surface-raised space-y-3">
                    <p className="font-title text-2xl font-medium text-primary">
                        No encontramos velas con esa búsqueda
                    </p>
                    <p className="text-sm text-secondary max-w-md mx-auto">
                        Prueba con otro término o revisa todas nuestras categorías disponibles.
                    </p>
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm bg-cta-bg text-cta-text text-sm font-semibold hover:bg-cta-hover transition-colors"
                        >
                            Ver todos los productos
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredProducts.map((product) => (
                        <div
                            key={product.id}
                            className="group h-full flex flex-col overflow-hidden rounded-2xl border border-default bg-surface-raised transition-all duration-300 ease-gentle hover:-translate-y-1 hover:shadow-float hover:border-flame-500"
                        >
                            <Link href={`/product/${product.id}`} className="bg-surface-overlay">
                                <Image
                                    src={product.imagen_url}
                                    alt={product.nombre}
                                    width={400}
                                    height={400}
                                    className="w-full aspect-square object-cover transition-transform duration-500 ease-gentle group-hover:scale-[1.03]"
                                />
                            </Link>

                            <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                                <div className="space-y-1.5">
                                    {product.categoria_id && categoryMap.get(product.categoria_id) && (
                                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-brand">
                                            {categoryMap.get(product.categoria_id)}
                                        </span>
                                    )}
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
            )}
        </div>
    );
}