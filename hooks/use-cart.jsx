'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const KEY = 'dust_cart_v1';
const CartCtx = createContext({ items: [], add: () => {}, remove: () => {}, update: () => {}, clear: () => {}, open: false, setOpen: () => {}, subtotal: 0, count: 0 });

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setItems(JSON.parse(raw)); } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items]);

  const add = useCallback((product, variantId = null, qty = 1) => {
    setItems(prev => {
      const key = `${product.id}::${variantId || 'default'}`;
      const idx = prev.findIndex(i => i.key === key);
      const variant = variantId && product.variants ? product.variants.find(v => (v.id || v.sku) === variantId) : null;
      const item = {
        key, productId: product.id, variantId,
        name: product.name, size: variant?.size || 'Standard',
        price: Number(variant?.price ?? product.price) || 0,
        mrp: Number(variant?.mrp ?? product.mrp) || 0,
        image: product.images?.[0]?.url || product.image || '',
        color: product.color || 'from-emerald-500 to-emerald-700',
        qty,
      };
      if (idx >= 0) {
        const next = [...prev]; next[idx] = { ...next[idx], qty: next[idx].qty + qty }; return next;
      }
      return [...prev, item];
    });
    setOpen(true);
  }, []);

  const remove = useCallback((key) => setItems(prev => prev.filter(i => i.key !== key)), []);
  const update = useCallback((key, qty) => setItems(prev => qty <= 0 ? prev.filter(i => i.key !== key) : prev.map(i => i.key === key ? { ...i, qty } : i)), []);
  const clear = useCallback(() => setItems([]), []);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return <CartCtx.Provider value={{ items, add, remove, update, clear, open, setOpen, subtotal, count }}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
