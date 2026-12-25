import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fv_cart') || '[]');
    } catch {
      return [];
    }
  });

  // Persist any change to localStorage
  useEffect(() => {
    localStorage.setItem('fv_cart', JSON.stringify(items));
  }, [items]);

  const add = (product, qty = 1) =>
    setItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i._id === product._id
            ? { ...i, qty: Math.min(i.qty + qty, product.stock || 99) }
            : i
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          price: product.price,
          unit: product.unit,
          category: product.category,
          image: product.image,
          stock: product.stock,
          qty: Math.min(qty, product.stock || 99),
        },
      ];
    });

  const setQty = (id, qty) =>
    setItems((prev) =>
      prev.map((i) =>
        i._id === id
          ? { ...i, qty: Math.max(1, Math.min(qty, i.stock || 99)) }
          : i
      )
    );

  const remove = (id) => setItems((prev) => prev.filter((i) => i._id !== id));
  const clear = () => setItems([]);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [items]
  );
  const count = useMemo(
    () => items.reduce((sum, i) => sum + i.qty, 0),
    [items]
  );

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
