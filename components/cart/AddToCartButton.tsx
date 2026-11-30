'use client';

import { useState } from 'react';
import { ShoppingCart, Check } from 'lucide-react';
import { useCart, type CartItem } from '@/lib/cart/cart-context';

interface AddToCartButtonProps {
  product: CartItem['product'];
}

export default function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault(); // Evita la navegación si el botón está dentro de un Link
    e.stopPropagation();
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      aria-label={`Agregar ${product.nombre} al carrito`}
      className={`
        inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl
        text-sm font-semibold transition-all duration-200
        ${
          added
            ? 'bg-emerald-600 text-white'
            : 'bg-surface-overlay text-primary border border-default hover:border-flame-500 hover:text-flame-500'
        }
      `}
    >
      {added ? (
        <>
          <Check size={16} aria-hidden="true" />
          ¡Agregado!
        </>
      ) : (
        <>
          <ShoppingCart size={16} aria-hidden="true" />
          Agregar al carrito
        </>
      )}
    </button>
  );
}