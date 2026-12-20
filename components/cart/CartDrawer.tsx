'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { X, Plus, Minus, Trash2, MessageCircle } from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';
import { SITE } from '@/lib/config';

export default function CartDrawer() {
  const { items, isOpen, totalItems, removeItem, updateQuantity, clearCart, toggleDrawer } =
    useCart();
  const drawerRef = useRef<HTMLDivElement>(null);

  // Cerrar con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) toggleDrawer();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, toggleDrawer]);

  // Bloquear scroll del body cuando está abierto
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Construir mensaje de WhatsApp con todos los productos
  const buildWhatsAppMessage = () => {
    const header = `¡Hola! Me gustaría consultar sobre los siguientes productos de *${SITE.name}*:\n\n`;

    const productLines = items
      .map((item, index) => {
        const meta = [item.product.presentacion, item.product.descripcion]
          .filter(Boolean)
          .join(' · ');

        return (
          `*${index + 1}. ${item.product.nombre}* — *Cant: ${item.quantity}*` +
          (meta ? `\n   _${meta}_` : '')
        );
      })
      .join('\n\n');

    const footer = `\n---\n Total de productos: ${totalItems}\n\n¿Podrían darme información sobre disponibilidad y precio? ¡Gracias!`;

    return encodeURIComponent(header + productLines + footer);
  };

  const handleWhatsApp = () => {
    const message = buildWhatsAppMessage();
    window.open(
      `https://wa.me/${SITE.whatsapp}?text=${message}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <>
      {/* Fondo oscuro */}
      <div
        className={`
          fixed inset-0 z-50 bg-black/50 backdrop-blur-sm
          transition-opacity duration-300
          ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
        `}
        onClick={toggleDrawer}
        aria-hidden="true"
      />

      {/* Panel lateral */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de consulta"
        className={`
          fixed top-0 right-0 z-50 h-full w-full max-w-md
          flex flex-col bg-surface-base border-l border-default shadow-float
          transition-transform duration-300 ease-gentle
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        {/* Encabezado del drawer */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-default">
          <div>
            <h2 className="font-title text-xl font-semibold text-primary">
              Tu selección
            </h2>
            <p className="text-secondary text-xs mt-0.5">
              {totalItems === 0
                ? 'No tienes productos aún'
                : `${totalItems} producto${totalItems > 1 ? 's' : ''} seleccionado${totalItems > 1 ? 's' : ''}`}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleDrawer}
            aria-label="Cerrar carrito"
            className="inline-flex items-center justify-center size-9 rounded-lg border border-default text-primary hover:bg-surface-raised transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
              <div className="size-16 rounded-full bg-surface-overlay flex items-center justify-center">
                <MessageCircle size={28} className="text-secondary" />
              </div>
              <p className="text-secondary text-sm max-w-[28ch]">
                Agrega productos desde el catálogo para consultarlos todos juntos por WhatsApp.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.product.id}
                className="flex gap-4 p-3 rounded-xl bg-surface-raised border border-default"
              >
                {/* Miniatura */}
                <div className="size-20 shrink-0 rounded-lg overflow-hidden bg-surface-overlay">
                  <Image
                    src={item.product.imagen_url}
                    alt={item.product.nombre}
                    width={80}
                    height={80}
                    className="size-full object-cover"
                  />
                </div>

                {/* Info + Controles */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-primary truncate">
                      {item.product.nombre}
                    </h3>
                    {item.product.presentacion && (
                      <p className="text-xs text-secondary mt-0.5">
                        {item.product.presentacion}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    {/* Control de cantidad */}
                    <div className="inline-flex items-center gap-1 rounded-lg border border-default">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                        aria-label={`Reducir cantidad de ${item.product.nombre}`}
                        className="size-7 flex items-center justify-center text-secondary hover:text-primary transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-6 text-center text-sm font-medium text-primary">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                        aria-label={`Aumentar cantidad de ${item.product.nombre}`}
                        className="size-7 flex items-center justify-center text-secondary hover:text-primary transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    {/* Botón eliminar */}
                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id)}
                      aria-label={`Eliminar ${item.product.nombre} del carrito`}
                      className="size-7 flex items-center justify-center rounded-lg text-secondary hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer del drawer */}
        {items.length > 0 && (
          <div className="px-5 py-4 border-t border-default space-y-3">
            <button
              type="button"
              onClick={handleWhatsApp}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <MessageCircle size={18} aria-hidden="true" />
              Consultar todo por WhatsApp
            </button>

            <button
              type="button"
              onClick={clearCart}
              className="w-full py-2.5 rounded-xl text-secondary text-sm font-medium hover:text-red-500 transition-colors"
            >
              Vaciar selección
            </button>
          </div>
        )}
      </aside>
    </>
  );
}