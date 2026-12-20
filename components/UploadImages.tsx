'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Category } from '@/types/product';
import { refreshProductsCacheAction } from '@/app/admin/dashboard/actions';

interface UploadImagesProps {
    categories: Category[];
}

const INITIAL_FORM = {
    nombre: '',
    descripcion: '',
    presentacion: '',
    unidad_paquete: 1,
    precio: 0,
    categoria_id: '',
    destacado: false,
    orden_destacado: '' as string,
};

async function compressImage(file: File, maxSize = 1000, quality = 0.82): Promise<File> {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', quality)
    );

    if (!blob) return file;
    return new File([blob], `${Date.now()}.jpg`, { type: 'image/jpeg' });
}

export default function UploadImages({ categories }: UploadImagesProps) {
    const supabase = createClient();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (
            !formData.nombre.trim() ||
            !formData.descripcion.trim() ||
            !formData.presentacion.trim() ||
            !formData.unidad_paquete ||
            !formData.precio ||
            !formData.categoria_id
        ) {
            alert('Por favor, complete todos los campos antes de subir.');
            return;
        }
        if (!file) return;

        try {
            setUploading(true);

            // 1. Comprimir imagen y subir con caché largo en CDN
            const optimizedFile = await compressImage(file);
            const filePath = `subidas/${optimizedFile.name}`;

            const { error: uploadError } = await supabase.storage
                .from('imagenes')
                .upload(filePath, optimizedFile, {
                    contentType: 'image/jpeg',
                    cacheControl: '31536000',
                });

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabase.storage
                .from('imagenes')
                .getPublicUrl(filePath);

            // 2. Insertar producto en la tabla (tipos exactos según database.types.ts)
            const ordenParsed =
                formData.destacado && formData.orden_destacado !== ''
                    ? Number(formData.orden_destacado)
                    : null;

            const { error: insertError } = await supabase.from('productos').insert([
                {
                    nombre: formData.nombre.trim(),
                    descripcion: formData.descripcion.trim(),
                    presentacion: formData.presentacion.trim(),
                    unidad_paquete: formData.unidad_paquete,
                    precio: formData.precio,
                    categoria_id: Number(formData.categoria_id),
                    imagen_url: publicUrlData.publicUrl,
                    destacado: formData.destacado,
                    orden_destacado: ordenParsed,
                },
            ]);

            if (insertError) throw insertError;

            // 3. Refrescar caché de Inicio, Catálogo y Dashboard al instante
            await refreshProductsCacheAction();
            router.refresh();

            // 4. Limpiar formulario
            setFormData(INITIAL_FORM);
            setFile(null);
            if (fileInputRef.current) fileInputRef.current.value = '';

            alert('Producto subido correctamente.');
        } catch (error) {
            console.error('Error al subir el producto:', error);
            alert('Hubo un error al subir el producto.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-6 bg-surface-raised rounded-2xl shadow-card space-y-4 border border-default">
            <h2 className="font-title text-2xl font-semibold text-primary">
                Agregar nuevo producto
            </h2>

            <div className="space-y-3">
                <input
                    type="text"
                    placeholder="Nombre del producto"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full border border-default rounded-lg py-2 px-4 bg-surface-base text-primary focus:outline-none focus:ring-2 focus:ring-brand"
                />

                <input
                    type="text"
                    placeholder="Descripción / Referencia (ej. No. 2)"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="w-full border border-default rounded-lg py-2 px-4 bg-surface-base text-primary focus:outline-none focus:ring-2 focus:ring-brand"
                />

                <select
                    value={formData.categoria_id}
                    onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                    className="w-full border border-default rounded-lg py-2 px-3 bg-surface-base text-primary"
                >
                    <option value="">Seleccionar categoría</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.nombre}
                        </option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Presentación (ej. Docena, Unidad)"
                    value={formData.presentacion}
                    onChange={(e) => setFormData({ ...formData, presentacion: e.target.value })}
                    className="w-full border border-default rounded-lg py-2 px-4 bg-surface-base text-primary focus:outline-none focus:ring-2 focus:ring-brand"
                />

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-xs text-secondary mb-1">Unidades / paquete</label>
                        <input
                            type="number"
                            min={1}
                            value={formData.unidad_paquete}
                            onChange={(e) =>
                                setFormData({ ...formData, unidad_paquete: parseInt(e.target.value, 10) || 0 })
                            }
                            className="w-full border border-default rounded-lg py-2 px-3 bg-surface-base text-primary focus:outline-none focus:ring-2 focus:ring-brand"
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-secondary mb-1">Precio</label>
                        <input
                            type="number"
                            min={0}
                            value={formData.precio}
                            onChange={(e) =>
                                setFormData({ ...formData, precio: parseFloat(e.target.value) || 0 })
                            }
                            className="w-full border border-default rounded-lg py-2 px-3 bg-surface-base text-primary focus:outline-none focus:ring-2 focus:ring-brand"
                        />
                    </div>
                </div>

                {/* Opción para destacar en el Inicio */}
                <div className="p-3 rounded-xl bg-surface-base border border-default space-y-2.5">
                    <label className="flex items-center gap-2.5 text-sm font-medium text-primary cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={formData.destacado}
                            onChange={(e) => setFormData({ ...formData, destacado: e.target.checked })}
                            className="size-4 accent-brand rounded"
                        />
                        Mostrar en el Inicio (Producto destacado)
                    </label>

                    {formData.destacado && (
                        <div className="flex items-center gap-3 pl-6">
                            <label className="text-xs text-secondary">Posición en Inicio (opcional):</label>
                            <input
                                type="number"
                                min={1}
                                max={4}
                                placeholder="1 - 4"
                                value={formData.orden_destacado}
                                onChange={(e) =>
                                    setFormData({ ...formData, orden_destacado: e.target.value })
                                }
                                className="w-20 border border-default rounded-md py-1 px-2 text-sm bg-surface-raised text-primary"
                            />
                        </div>
                    )}
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-100 file:text-brand-700 hover:file:bg-brand-200 cursor-pointer"
                />

                <button
                    type="button"
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    className="w-full bg-cta-bg text-cta-text py-2.5 px-4 rounded-lg hover:bg-cta-hover disabled:opacity-50 disabled:cursor-not-allowed transition font-semibold"
                >
                    {uploading ? 'Subiendo...' : 'Subir Producto'}
                </button>
            </div>
        </div>
    );
}