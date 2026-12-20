'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

async function requireAuthenticatedAdmin() {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    if (error || !data?.claims) {
        throw new Error('No autorizado');
    }

    return supabase;
}

export async function toggleFeaturedProductAction(
    productId: number,
    nextDestacado: boolean
) {
    const supabase = await requireAuthenticatedAdmin();

    const { error } = await supabase
        .from('productos')
        .update({
            destacado: nextDestacado,
            ...(nextDestacado ? {} : { orden_destacado: null }),
        })
        .eq('id', productId);

    if (error) {
        return { ok: false, error: 'No se pudo actualizar el producto.' };
    }

    // Invalida la caché de getFeaturedProducts (tag 'productos')
    updateTag('productos');
    revalidatePath('/');
    revalidatePath('/admin/dashboard');

    return { ok: true };
}

export async function updateFeaturedOrderAction(
    productId: number,
    orden: number | null
) {
    const supabase = await requireAuthenticatedAdmin();

    const { error } = await supabase
        .from('productos')
        .update({ orden_destacado: orden })
        .eq('id', productId);

    if (error) {
        return { ok: false, error: 'No se pudo actualizar el orden.' };
    }

    updateTag('productos');
    revalidatePath('/');
    revalidatePath('/admin/dashboard');

    return { ok: true };
}

export async function refreshProductsCacheAction() {
    await requireAuthenticatedAdmin();

    updateTag('productos');
    revalidatePath('/');
    revalidatePath('/catalog');
    revalidatePath('/admin/dashboard');
}