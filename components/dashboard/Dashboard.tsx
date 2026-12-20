'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Star, Search, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import UploadImages from '@/components/UploadImages';
import { createClient } from '@/lib/supabase/client';
import type { Category } from '@/types/product';
import {
    toggleFeaturedProductAction,
    updateFeaturedOrderAction,
} from '@/app/admin/dashboard/actions';

interface DashboardProduct {
    id: number;
    nombre: string;
    descripcion: string;
    presentacion: string | null;
    imagen_url: string;
    destacado: boolean;
    orden_destacado: number | null;
    categoria_id: number | null;
}

const ITEMS_PER_PAGE = 6;

interface DashboardProps {
    initialProducts: DashboardProduct[];
    categories: Category[];
}

export default function Dashboard({ initialProducts, categories }: DashboardProps) {
    const supabase = createClient();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [pendingId, setPendingId] = useState<number | null>(null);

    const featuredCount = initialProducts.filter((p) => p.destacado).length;

    const categoryMap = new Map(categories.map((c) => [c.id, c.nombre]));

    const filteredProducts = initialProducts.filter((p) => {
        const matchesCategory =
            selectedCategory === 'all' || p.categoria_id === Number(selectedCategory);
        const matchesSearch = `${p.nombre} ${p.descripcion} ${p.presentacion ?? ''}`
            .toLowerCase()
            .includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/');
    };

    const handleToggleFeatured = (product: DashboardProduct) => {
        setPendingId(product.id);
        startTransition(async () => {
            const res = await toggleFeaturedProductAction(product.id, !product.destacado);
            if (!res.ok) alert(res.error);
            setPendingId(null);
            router.refresh();
        });
    };

    const handleOrderChange = (productId: number, value: string) => {
        const orden = value === '' ? null : Number(value);
        setPendingId(productId);
        startTransition(async () => {
            const res = await updateFeaturedOrderAction(productId, orden);
            if (!res.ok) alert(res.error);
            setPendingId(null);
            router.refresh();
        });
    };

    return (
        <div className="container-shell py-10 space-y-8">
            {/* Encabezado */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-default pb-5">
                <div>
                    <h1 className="font-title text-3xl font-semibold text-primary">
                        Panel de Administración
                    </h1>
                    <p className="text-sm text-secondary mt-1">
                        Sube productos nuevos y decide cuáles se muestran en la vitrina del Inicio.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 bg-surface-raised border border-default text-primary py-2 px-4 rounded-lg hover:bg-red-500 hover:text-white hover:border-red-500 transition text-sm font-medium"
                >
                    <LogOut size={16} aria-hidden="true" />
                    Cerrar Sesión
                </button>
            </div>


            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Columna izquierda: Subir producto */}
                <div className="lg:col-span-5">
                    <UploadImages categories={categories} />
                </div>

                {/* Columna derecha: Gestionar destacados del Inicio */}
                <div className="lg:col-span-7 p-6 bg-surface-raised rounded-2xl border border-default shadow-card space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-title text-2xl font-semibold text-primary">
                                Productos en catálogo ({initialProducts.length})
                            </h2>
                            <p className="text-xs text-secondary mt-0.5">
                                Destacados activos: <strong className="text-primary">{featuredCount}</strong>{' '}
                                (el Inicio muestra los primeros 4 según su posición).
                            </p>
                        </div>

                        {featuredCount > 4 && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-flame-500/15 text-flame-600 dark:text-flame-400">
                                Tienes más de 4; solo salen 4 en Inicio
                            </span>
                        )}
                    </div>

                    {/* Buscador + Filtro por categoría  */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-7 flex items-center gap-2.5 px-3.5 py-2 rounded-sm border border-default bg-surface-base focus-within:ring-2 focus-within:ring-brand">
                            <Search size={16} className="shrink-0 text-secondary" aria-hidden="true" />
                            <input
                                type="text"
                                placeholder="Buscar por nombre, ref. o presentación..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full bg-transparent text-sm text-primary placeholder:text-secondary/60 focus:outline-none"
                            />
                        </div>

                        <select
                            aria-label="Filtrar por categoría"
                            value={selectedCategory}
                            onChange={(e) => {
                                setSelectedCategory(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="sm:col-span-5 px-3 py-2 rounded-sm border border-default bg-surface-base text-sm text-primary focus:outline-none focus:ring-2 focus:ring-brand"
                        >
                            <option value="all">Todas las categorías</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Lista */}
                    <div className="space-y-2.5">
                        {paginatedProducts.map((product) => {
                            const isBusy = isPending && pendingId === product.id;

                            return (
                                <div
                                    key={product.id}
                                    className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-md border transition-colors ${product.destacado
                                        ? 'bg-surface-base border-flame-500/60'
                                        : 'bg-surface-base/60 border-default'
                                        }`}
                                >

                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="size-14 shrink-0 rounded-lg overflow-hidden bg-surface-overlay">
                                            <Image
                                                src={product.imagen_url}
                                                alt={product.nombre}
                                                width={56}
                                                height={56}
                                                className="size-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-primary truncate">
                                                {product.nombre}
                                            </p>
                                            <p className="text-xs text-secondary truncate">
                                                {[
                                                    product.categoria_id ? categoryMap.get(product.categoria_id) : null,
                                                    product.presentacion,
                                                    product.descripcion,
                                                ]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 ml-auto shrink-0">
                                        {product.destacado && (
                                            <select
                                                aria-label={`Orden de ${product.nombre} en Inicio`}
                                                value={product.orden_destacado ?? ''}
                                                disabled={isBusy}
                                                onChange={(e) => handleOrderChange(product.id, e.target.value)}
                                                className="border border-default rounded-lg py-1.5 px-2 text-xs bg-surface-raised text-primary"
                                            >
                                                <option value="">Auto</option>
                                                <option value="1">Pos. 1</option>
                                                <option value="2">Pos. 2</option>
                                                <option value="3">Pos. 3</option>
                                                <option value="4">Pos. 4</option>
                                            </select>
                                        )}

                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleToggleFeatured(product)}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors disabled:opacity-50 ${product.destacado
                                                ? 'border border-amber-400/60 bg-amber-400/15 text-amber-700 dark:text-amber-300 hover:bg-amber-400/25'
                                                : 'border border-default bg-surface-raised text-secondary hover:text-primary hover:border-amber-400/60'
                                                }`}
                                        >
                                            <Star
                                                size={14}
                                                className={
                                                    product.destacado
                                                        ? 'text-amber-400 fill-amber-400'
                                                        : 'text-secondary'
                                                }
                                                aria-hidden="true"
                                            />
                                            {isBusy
                                                ? 'Guardando...'
                                                : product.destacado
                                                    ? 'Destacado'
                                                    : 'Destacar'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {/* Paginación */}
                    {filteredProducts.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-default text-xs text-secondary">
                            <span>
                                Mostrando <strong className="text-primary">{startIndex + 1}</strong>–
                                <strong className="text-primary">
                                    {Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length)}
                                </strong>{' '}
                                de <strong className="text-primary">{filteredProducts.length}</strong>
                            </span>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-default bg-surface-base text-primary font-medium hover:border-brand disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronLeft size={14} aria-hidden="true" />
                                    Anterior
                                </button>

                                <span className="px-2 font-medium text-primary">
                                    {safePage} / {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-default bg-surface-base text-primary font-medium hover:border-brand disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    Siguiente
                                    <ChevronRight size={14} aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}