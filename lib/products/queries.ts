import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database.types';

const FEATURED_COLUMNS =
    'id, nombre, descripcion, presentacion, unidad_paquete, imagen_url, destacado, orden_destacado';



export const getFeaturedProducts = unstable_cache(
    async (limit = 4) => {
        const supabase = createClient<Database>(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
        );

        // 1. Buscar productos marcados como destacados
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

        // 2. Fallback, mostrar los últimos creados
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