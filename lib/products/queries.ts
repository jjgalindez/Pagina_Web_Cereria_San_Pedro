
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';

const FEATURED_COLUMNS =
    'id, nombre, descripcion, presentacion, unidad_paquete, imagen_url, destacado, orden_destacado';

const CATALOG_COLUMNS =
    'id, nombre, descripcion, presentacion, unidad_paquete, imagen_url, categoria_id';

const DETAIL_COLUMNS =
    'id, nombre, descripcion, presentacion, unidad_paquete, precio, imagen_url';

function getPublicSupabase() {
    return createClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );
}

export const getFeaturedProducts = unstable_cache(
    async (limit = 4) => {
        const supabase = getPublicSupabase();

        const { data: featured } = await supabase
            .from('productos')
            .select(FEATURED_COLUMNS)
            .eq('destacado', true)
            .order('orden_destacado', { ascending: true, nullsFirst: false })
            .order('created_at', { ascending: false })
            .limit(limit);

        if (featured && featured.length > 0) {
            return featured;
        }

        const { data: latest } = await supabase
            .from('productos')
            .select(FEATURED_COLUMNS)
            .order('created_at', { ascending: false })
            .limit(limit);

        return latest ?? [];
    },
    ['home-featured-products'],
    { revalidate: 3600, tags: ['productos'] }
);

export const getCatalogProducts = unstable_cache(
    async () => {
        const supabase = getPublicSupabase();

        const { data, error } = await supabase
            .from('productos')
            .select(CATALOG_COLUMNS)
            .order('id', { ascending: true });

        if (error) {
            console.error('Error fetching catalog products:', error);
            return [];
        }

        return data ?? [];
    },
    ['catalog-products'],
    { revalidate: 3600, tags: ['productos'] }
);

export const getProductById = cache(async (id: number) => {
    if (!Number.isInteger(id) || id <= 0) {
        return null;
    }

    return unstable_cache(
        async () => {
            const supabase = getPublicSupabase();

            const { data, error } = await supabase
                .from('productos')
                .select(DETAIL_COLUMNS)
                .eq('id', id)
                .single();

            if (error) {
                return null;
            }

            return data;
        },
        [`product-${id}`],
        { revalidate: 3600, tags: ['productos', `product-${id}`] }
    )();
});

export const getCatalogCategories = unstable_cache(
    async () => {
        const supabase = getPublicSupabase();

        const { data, error } = await supabase
            .from('categorias')
            .select('id, nombre, slug')
            .order('id', { ascending: true });

        if (error) {
            console.error('Error fetching categories:', error);
            return [];
        }

        return data ?? [];
    },
    ['catalog-categories'],
    { revalidate: 3600, tags: ['productos', 'categorias'] }
);