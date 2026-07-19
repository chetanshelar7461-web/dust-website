'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useCart } from '@/hooks/use-cart';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Leaf, ArrowLeft, Loader2, ShoppingBag, Truck, CreditCard, Wallet, Ticket, X, CheckCircle2 } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clear } = useCart();
  const [placing, setPlacing] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    address: '', city: '', state: '', pincode: '',
    notes: '', payment: 'cod',
  });

  const discount = coupon?.discount || 0;
  const freeShipping = !!coupon?.freeShipping;
  const shipping = freeShipping ? 0 : (subtotal >= 499 || subtotal === 0 ? 0 : 49);
  const total = Math.max(0, subtotal - discount + shipping);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplying(true);
    try {
      const res = await fetch('/api/coupons/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: couponCode, subtotal }) });
      const d = await res.json();
      if (!d.valid) throw new Error(d.error || 'Invalid coupon');
      setCoupon(d);
      toast.success(d.message);
    } catch (err) { toast.error(err.message); }
    setApplying(false);
  };
  const removeCoupon = () => { setCoupon(null); setCouponCode(''); };

  useEffect(() => {
    if (items.length === 0 && !placing) {
      // Give it a beat in case cart is still loading from localStorage
      const t = setTimeout(() => {
        if (items.length === 0) router.replace('/products');
      }, 400);
      return () => clearTimeout(t);
    }
  }, [items, placing, router]);

  const submit = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ productId: i.productId, variantId: i.variantId, name: i.name, size: i.size, price: i.price, qty: i.qty })),
          customer: { name: form.name, email: form.email, phone: form.phone },
          shippingAddress: { line1: form.address, city: form.city, state: form.state, pincode: form.pincode, notes: form.notes },
          subtotal, shipping, discount, coupon: coupon?.code || null, total,
          paymentMethod: form.payment,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to place order');
      clear();
      toast.success('Order placed!');
      router.push(`/order/${d.orderId}`);
    } catch (err) { toast.error(err.message); setPlacing(false); }
  };

  if (items.length === 0) {
    return (
      <main className="min-h-screen grid place-items-center bg-emerald-50/30">
        <div className="text-center">
          <ShoppingBag className="w-12 h-12 mx-auto text-emerald-600 mb-3 opacity-40" />
          <div className="font-serif text-2xl font-bold text-emerald-950">Your cart is empty</div>
          <Link href="/products"><Button className="mt-6 bg-emerald-600">Continue shopping</Button></Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-emerald-50/30">
      <div className="glass sticky top-0 z-40 border-b border-emerald-100">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-lg shadow-emerald-500/30"><Leaf className="w-5 h-5 text-white"/></div>
            <span className="font-serif text-2xl font-bold text-emerald-950">DUST<span className="text-emerald-600">™</span></span>
          </Link>
          <Link href="/products"><Button variant="ghost" className="gap-2"><ArrowLeft className="w-4 h-4"/> Keep shopping</Button></Link>
        </div>
      </div>

      <div className="container py-10 grid lg:grid-cols-3 gap-6">
        <form onSubmit={submit} className="lg:col-span-2 space-y-6">
          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-emerald-950 flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-sm grid place-items-center">1</span> Contact</h2>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="md:col-span-2 space-y-1"><Label>Full name</Label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></div>
              <div className="space-y-1"><Label>Email</Label><Input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></div>
              <div className="space-y-1"><Label>Phone</Label><Input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}/></div>
            </div>
          </CardContent></Card>

          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-emerald-950 flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-sm grid place-items-center">2</span> Shipping address</h2>
            <div className="space-y-1"><Label>Address</Label><Textarea required rows={2} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="House / flat, street, area"/></div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1"><Label>City</Label><Input required value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}/></div>
              <div className="space-y-1"><Label>State</Label><Input required value={form.state} onChange={e => setForm({ ...form, state: e.target.value })}/></div>
              <div className="space-y-1"><Label>Pincode</Label><Input required maxLength={6} value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })}/></div>
            </div>
            <div className="space-y-1"><Label>Order notes (optional)</Label><Textarea rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Leave at door, ring bell, etc."/></div>
          </CardContent></Card>

          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-emerald-950 flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-sm grid place-items-center">3</span> Payment</h2>
            <RadioGroup value={form.payment} onValueChange={v => setForm({ ...form, payment: v })} className="space-y-2">
              <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${form.payment === 'cod' ? 'border-emerald-600 bg-emerald-50/50' : 'border-emerald-100'}`}>
                <RadioGroupItem value="cod" id="cod"/>
                <Wallet className="w-5 h-5 text-emerald-700"/>
                <div className="flex-1"><div className="font-semibold text-emerald-950">Cash on Delivery</div><div className="text-xs text-emerald-950/60">Pay when your order arrives</div></div>
              </label>
              <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-emerald-100 opacity-60 cursor-not-allowed">
                <RadioGroupItem value="razorpay" id="razorpay" disabled/>
                <CreditCard className="w-5 h-5 text-emerald-700"/>
                <div className="flex-1"><div className="font-semibold text-emerald-950">Card / UPI / Netbanking (Razorpay)</div><div className="text-xs text-emerald-950/60">Coming soon</div></div>
              </label>
            </RadioGroup>
          </CardContent></Card>

          <Button type="submit" disabled={placing} className="w-full bg-emerald-600 hover:bg-emerald-700 h-14 text-base font-semibold">
            {placing ? <><Loader2 className="w-4 h-4 animate-spin mr-2"/> Placing order…</> : `Place order — ₹${total}`}
          </Button>
        </form>

        <div>
          <Card className="border-emerald-100 sticky top-24"><CardContent className="p-6">
            <h3 className="font-serif text-xl font-bold text-emerald-950 mb-4">Order summary</h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {items.map(i => (
                <div key={i.key} className="flex gap-3 items-start">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${i.color} shrink-0 relative overflow-hidden`}>
                    {i.image && <div className="w-full h-full bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${i.image})` }}/>}
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-950 text-white text-[10px] grid place-items-center">{i.qty}</span>
                  </div>
                  <div className="flex-1 text-sm">
                    <div className="font-medium text-emerald-950 leading-tight">{i.name}</div>
                    <div className="text-xs text-emerald-950/60">{i.size}</div>
                  </div>
                  <div className="font-semibold text-emerald-950 text-sm">₹{i.price * i.qty}</div>
                </div>
              ))}
            </div>
            <div className="mt-5 pt-4 border-t border-emerald-100 space-y-1 text-sm">
              <div className="flex justify-between text-emerald-950/70"><span>Subtotal</span><span>₹{subtotal}</span></div>
              {discount > 0 && <div className="flex justify-between text-emerald-700 font-medium"><span className="inline-flex items-center gap-1"><Ticket className="w-3.5 h-3.5"/> {coupon.code}</span><span>−₹{discount}</span></div>}
              <div className="flex justify-between text-emerald-950/70"><span className="inline-flex items-center gap-1"><Truck className="w-3.5 h-3.5"/> Shipping</span><span>{shipping === 0 ? <span className="text-emerald-700 font-medium">FREE</span> : `₹${shipping}`}</span></div>
              <div className="flex justify-between text-lg font-bold text-emerald-950 pt-2 border-t border-emerald-100 mt-2"><span>Total</span><span>₹{total}</span></div>
            </div>
            <div className="mt-5 pt-4 border-t border-emerald-100">
              {coupon ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="flex items-center gap-2 text-emerald-800"><CheckCircle2 className="w-4 h-4"/><span className="font-mono font-semibold text-sm">{coupon.code}</span><span className="text-xs">applied</span></div>
                  <button onClick={removeCoupon} className="text-emerald-700 hover:text-red-500"><X className="w-4 h-4"/></button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label className="text-xs text-emerald-950/60 flex items-center gap-1.5"><Ticket className="w-3.5 h-3.5"/> Have a coupon code?</Label>
                  <div className="flex gap-2">
                    <Input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} placeholder="DUST10" className="font-mono uppercase h-9 text-sm"/>
                    <Button type="button" onClick={applyCoupon} disabled={applying || !couponCode.trim()} variant="outline" className="h-9">{applying ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Apply'}</Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent></Card>
        </div>
      </div>
    </main>
  );
}
