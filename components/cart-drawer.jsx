'use client';
import Link from 'next/link';
import { useCart } from '@/hooks/use-cart';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';

export function CartDrawer() {
  const { items, open, setOpen, remove, update, subtotal, count } = useCart();
  const shipping = subtotal >= 499 || subtotal === 0 ? 0 : 49;
  const total = subtotal + shipping;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-emerald-100">
          <SheetTitle className="font-serif text-2xl text-emerald-950">Your cart <span className="text-emerald-600">({count})</span></SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {items.length === 0 && (
            <div className="text-center py-16 text-emerald-950/50">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <div className="font-medium text-emerald-950">Cart is empty</div>
              <div className="text-sm mt-1">Start sipping — add a DUST™ to get going.</div>
              <Link href="/products" onClick={() => setOpen(false)}><Button variant="outline" className="mt-6">Browse products</Button></Link>
            </div>
          )}
          {items.map(i => (
            <div key={i.key} className="flex gap-3 items-start p-3 rounded-xl border border-emerald-100 bg-white">
              <div className={`w-16 h-16 rounded-lg bg-gradient-to-br ${i.color} shrink-0 overflow-hidden`}>
                {i.image && <div className="w-full h-full bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${i.image})` }} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-emerald-950 truncate">{i.name}</div>
                <div className="text-xs text-emerald-950/60">{i.size}</div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="inline-flex items-center border border-emerald-200 rounded-full">
                    <button onClick={() => update(i.key, i.qty - 1)} className="w-7 h-7 grid place-items-center hover:bg-emerald-50 rounded-l-full"><Minus className="w-3 h-3"/></button>
                    <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                    <button onClick={() => update(i.key, i.qty + 1)} className="w-7 h-7 grid place-items-center hover:bg-emerald-50 rounded-r-full"><Plus className="w-3 h-3"/></button>
                  </div>
                  <div className="font-semibold text-emerald-950">₹{i.price * i.qty}</div>
                </div>
              </div>
              <button onClick={() => remove(i.key)} className="text-emerald-950/40 hover:text-red-500 p-1"><Trash2 className="w-4 h-4"/></button>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="border-t border-emerald-100 p-6 space-y-3">
            <div className="flex justify-between text-sm text-emerald-950/70"><span>Subtotal</span><span>₹{subtotal}</span></div>
            <div className="flex justify-between text-sm text-emerald-950/70"><span>Shipping</span><span>{shipping === 0 ? <span className="text-emerald-700 font-medium">FREE</span> : `₹${shipping}`}</span></div>
            {shipping > 0 && <div className="text-xs text-emerald-700">Add ₹{499 - subtotal} more for FREE shipping</div>}
            <div className="flex justify-between text-lg font-bold text-emerald-950 pt-3 border-t border-emerald-100"><span>Total</span><span>₹{total}</span></div>
            <Link href="/checkout" onClick={() => setOpen(false)}>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 gap-2">Checkout <ArrowRight className="w-4 h-4"/></Button>
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button onClick={() => setOpen(true)} className="relative w-10 h-10 rounded-full hover:bg-emerald-50 grid place-items-center" aria-label="Cart">
      <ShoppingBag className="w-5 h-5 text-emerald-800"/>
      {count > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold grid place-items-center">{count}</span>}
    </button>
  );
}
