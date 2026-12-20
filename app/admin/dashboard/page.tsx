import Dashboard from '@/components/dashboard/Dashboard';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardScreen() {
    const supabase = await createClient();

    const [{ data: products }, { data: categories }] = await Promise.all([
        supabase
            .from('productos')
            .select('id, nombre, descripcion, presentacion, imagen_url, destacado, orden_destacado, categoria_id')
            .order('destacado', { ascending: false })
            .order('orden_destacado', { ascending: true, nullsFirst: false })
            .order('created_at', { ascending: false }),
        supabase
            .from('categorias')
            .select('*')
            .order('nombre', { ascending: true }),
    ]);

    return (
        <Dashboard
            initialProducts={products ?? []}
            categories={categories ?? []}
        />
    );
}