'use client';

import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';

export default function CartButton() {
  const { totalItems, toggleDrawer } = useCart();

  return (
    <button
      type="button"
      onClick={toggleDrawer}
      aria-label={`Carrito de consulta, ${totalItems} productos`}
      className="relative inline-flex items-center justify-center size-9 rounded-lg border border-default text-primary hover:bg-surface-raised transition-colors"
    >
      <ShoppingCart size={20} aria-hidden="true" />

      {totalItems > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center size-5 rounded-full bg-flame-500 text-white text-[0.625rem] font-bold leading-none">
          {totalItems > 99 ? '99+' : totalItems}
        </span>
      )}
    </button>
  );
}