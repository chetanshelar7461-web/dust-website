'use client';
import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Leaf, CheckCircle2, Package, Loader2, Home } from 'lucide-react';

export default function OrderPage({ params }) {
  const { id } = use(params);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${id}`).then(r => r.json()).then(d => { setOrder(d.order); setLoading(false); });
  }, [id]);

  if (loading) return <div className="min-h-screen grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-600"/></div>;
  if (!order) return <div className="min-h-screen grid place-items-center text-emerald-950/60">Order not found.</div>;

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40">
      <div className="container max-w-3xl py-16">
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-full bg-emerald-600 text-white grid place-items-center mx-auto mb-6 shadow-2xl shadow-emerald-500/30">
            <CheckCircle2 className="w-10 h-10"/>
          </div>
          <Badge className="mb-3 bg-emerald-100 text-emerald-800">Order confirmed</Badge>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-emerald-950">Thank you, {order.customer?.name?.split(' ')[0] || 'friend'}!</h1>
          <p className="mt-3 text-emerald-950/70">Your DUST™ is on the way. Order <span className="font-mono font-semibold text-emerald-800">#{order.orderNumber}</span></p>
        </div>

        <Card className="border-emerald-100 shadow-xl mb-6"><CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4"><Package className="w-5 h-5 text-emerald-600"/><h2 className="font-serif text-xl font-bold text-emerald-950">Order details</h2></div>
          <div className="space-y-3">
            {order.items.map((i, k) => (
              <div key={k} className="flex justify-between items-start p-3 rounded-lg bg-emerald-50/40">
                <div><div className="font-medium text-emerald-950">{i.name}</div><div className="text-xs text-emerald-950/60">{i.size} · Qty {i.qty}</div></div>
                <div className="font-semibold text-emerald-950">₹{i.price * i.qty}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-emerald-100 space-y-1 text-sm">
            <div className="flex justify-between text-emerald-950/70"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
            <div className="flex justify-between text-emerald-950/70"><span>Shipping</span><span>{order.shipping === 0 ? 'FREE' : `₹${order.shipping}`}</span></div>
            <div className="flex justify-between text-lg font-bold text-emerald-950 pt-2 border-t border-emerald-100 mt-2"><span>Total</span><span>₹{order.total}</span></div>
          </div>
        </CardContent></Card>

        <Card className="border-emerald-100"><CardContent className="p-6 grid md:grid-cols-2 gap-6 text-sm">
          <div>
            <div className="font-serif text-lg font-bold text-emerald-950 mb-2">Shipping to</div>
            <div className="text-emerald-950/80">
              <div className="font-medium">{order.customer?.name}</div>
              <div>{order.shippingAddress?.line1}</div>
              <div>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</div>
              <div className="mt-2">{order.customer?.phone} · {order.customer?.email}</div>
            </div>
          </div>
          <div>
            <div className="font-serif text-lg font-bold text-emerald-950 mb-2">Payment</div>
            <div className="text-emerald-950/80">
              <div>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}</div>
              <div className="text-emerald-700 font-medium mt-1 capitalize">Status: {order.status}</div>
            </div>
          </div>
        </CardContent></Card>

        <div className="mt-8 text-center">
          <Link href="/"><Button variant="outline" className="gap-2 border-emerald-200"><Home className="w-4 h-4"/> Back to home</Button></Link>
        </div>
      </div>
    </main>
  );
}
