'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, ArrowRight, Leaf, ShoppingCart, Minus, Plus, Check, Package, Droplet, MessageCircle, Star } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { ProductReviews } from '@/components/product-reviews';

const FAQS = [
  { q: 'How long does the powder stay fresh?', a: 'Each DUST™ sachet stays fresh for 18 months from manufacturing date when stored in a cool, dry place. No refrigeration needed.' },
  { q: 'Do I need cold or hot water?', a: 'Both work! Cold water gives the most authentic fruit-drink experience, but you can use warm water for tea premixes and wellness shots.' },
  { q: 'Is there any added sugar?', a: 'Only a whisper of natural cane sugar to balance the flavour. No artificial sweeteners, no HFCS, no maltodextrin — ever.' },
  { q: 'Can I take it while travelling abroad?', a: 'Absolutely. Sachets are TSA-friendly and cleared for international travel.' },
  { q: 'Is it FSSAI certified?', a: 'Yes. Every batch is manufactured in an FSSAI + ISO 22000 certified facility and tested by independent labs.' },
];

export default function ProductPage({ params }) {
  const { id } = use(params);
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [related, setRelated] = useState([]);
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`).then(r => r.json()).then(d => {
      setProduct(d.product);
      setSelectedImg(0);
      setSelectedVariant(0);
    });
    fetch(`/api/products`).then(r => r.json()).then(d => setRelated((d.products || []).filter(p => p.id !== id).slice(0, 3)));
  }, [id]);

  if (!product) return <div className="min-h-screen grid place-items-center bg-white dark:bg-emerald-950"><div className="text-emerald-700 dark:text-emerald-300">Loading…</div></div>;

  const hasVariants = product.variants && product.variants.length > 0;
  const active = hasVariants ? product.variants[selectedVariant] : { price: product.price, mrp: product.mrp, stock: 999, size: 'Standard', sku: product.details?.sku, weight: '' };
  const price = Number(active.price) || product.price;
  const mrp = Number(active.mrp) || product.mrp;
  const discount = mrp > price ? Math.round((1 - price/mrp) * 100) : 0;
  const inStock = !hasVariants || Number(active.stock) > 0;

  const images = product.images && product.images.length > 0
    ? product.images
    : [{ url: product.image, alt: product.name }];

  const wa = `https://wa.me/919999999999?text=${encodeURIComponent(`Hi! I'd like to order ${qty} x ${product.name}${active.size !== 'Standard' ? ` (${active.size})` : ''} — ₹${price} each.`)}`;

  return (
    <main className="min-h-screen bg-white dark:bg-emerald-950">
      <div className="sticky top-0 z-40 glass border-b border-emerald-100 dark:border-emerald-800">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-lg shadow-emerald-500/30">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-2xl font-bold text-emerald-950 dark:text-emerald-50">DUST<span className="text-emerald-600 dark:text-emerald-400">™</span></span>
          </Link>
          <Link href="/products"><Button variant="ghost" className="gap-2"><ArrowLeft className="w-4 h-4"/> All products</Button></Link>
        </div>
      </div>

      <section className="container py-12 grid lg:grid-cols-2 gap-14">
        {/* Gallery */}
        <div className="space-y-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className={`relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br ${product.color} shadow-2xl cursor-zoom-in`}
            onClick={() => setZoom(true)}>
            <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-60 transition-transform hover:scale-105" style={{ backgroundImage: `url(${images[selectedImg]?.url})` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"/>
            <div className="absolute top-6 left-6 flex flex-wrap gap-2">
              {(product.badges || []).map(b => <Badge key={b} className="bg-white/90 text-emerald-900 hover:bg-white">{b}</Badge>)}
            </div>
            {product.bestSeller && <Badge className="absolute top-6 right-6 bg-amber-500 hover:bg-amber-500 text-white">Best Seller</Badge>}
          </motion.div>
          {images.length > 1 && (
            <div className="grid grid-cols-6 gap-2">
              {images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImg(i)}
                  className={`aspect-square rounded-xl overflow-hidden bg-gradient-to-br ${product.color} border-2 transition ${i === selectedImg ? 'border-emerald-500 ring-2 ring-emerald-300' : 'border-transparent hover:border-emerald-300'}`}>
                  <div className="w-full h-full bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${img.url})` }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-center gap-1 mb-3">
            {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400"/>)}
            <span className="text-sm text-emerald-950/60 dark:text-emerald-300/60 ml-2">4.9 · 1,240 reviews</span>
          </div>
          <h1 className="font-serif text-5xl md:text-6xl font-bold text-emerald-950 dark:text-emerald-50">{product.name}</h1>
          <p className="mt-3 text-lg text-emerald-950/70 dark:text-emerald-300/70">{product.tagline}</p>
          {product.details?.brand && <div className="mt-2 text-xs uppercase tracking-widest text-emerald-700 dark:text-emerald-300">by {product.details.brand}</div>}

          <div className="mt-6 flex items-end gap-3">
            <div className="font-serif text-5xl font-bold text-emerald-950 dark:text-emerald-50">₹{price}</div>
            {mrp > price && <div className="text-lg text-emerald-950/40 dark:text-emerald-300/40 line-through mb-2">₹{mrp}</div>}
            {discount > 0 && <Badge className="bg-emerald-100 text-emerald-800 mb-3">{discount}% off</Badge>}
            {!inStock && <Badge className="bg-red-100 text-red-700 mb-3">Out of stock</Badge>}
          </div>

          {/* Variant selector */}
          {hasVariants && (
            <div className="mt-6">
              <div className="text-sm font-medium text-emerald-950 dark:text-emerald-200 mb-2">Choose size</div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => {
                  const active = i === selectedVariant;
                  const outOfStock = Number(v.stock) <= 0;
                  return (
                    <button key={v.id || i} onClick={() => setSelectedVariant(i)} disabled={outOfStock}
                      className={`px-4 py-2.5 rounded-xl border-2 text-left transition ${
                        active ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/50' : 'border-emerald-100 dark:border-emerald-800 hover:border-emerald-300'
                      } ${outOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      <div className="font-semibold text-emerald-950 dark:text-emerald-50 text-sm">{v.size}</div>
                      <div className="text-xs text-emerald-950/60 dark:text-emerald-300/60">₹{v.price}{v.mrp > v.price && <span className="line-through ml-1 opacity-60">₹{v.mrp}</span>}</div>
                      {outOfStock && <div className="text-[10px] text-red-500 mt-1">Sold out</div>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-full border border-emerald-200 dark:border-emerald-800">
              <button onClick={() => setQty(Math.max(1, qty-1))} className="w-11 h-11 grid place-items-center hover:bg-emerald-50 dark:hover:bg-emerald-900 rounded-l-full"><Minus className="w-4 h-4"/></button>
              <div className="w-10 text-center font-semibold">{qty}</div>
              <button onClick={() => setQty(qty+1)} className="w-11 h-11 grid place-items-center hover:bg-emerald-50 dark:hover:bg-emerald-900 rounded-r-full"><Plus className="w-4 h-4"/></button>
            </div>
            <Button onClick={() => { add(product, hasVariants ? (product.variants[selectedVariant].id || product.variants[selectedVariant].sku || String(selectedVariant)) : null, qty); toast.success(`${qty} × ${product.name}${hasVariants ? ` (${active.size})` : ''} added to cart`); }} disabled={!inStock} className="bg-emerald-600 hover:bg-emerald-700 h-11 px-6 gap-2 flex-1 min-w-[180px]"><ShoppingCart className="w-4 h-4"/> Add to Cart</Button>
            <a href={wa} target="_blank" rel="noopener noreferrer"><Button variant="outline" className="h-11 gap-2 border-emerald-300"><MessageCircle className="w-4 h-4 text-emerald-600"/> WhatsApp</Button></a>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-2 text-center">
            {[
              { icon: Check, l: 'Real Fruit' },
              { icon: Package, l: 'No Preservatives' },
              { icon: Droplet, l: 'Instant Mix' },
            ].map((f, i) => {
              const I = f.icon;
              return <div key={i} className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-900/50 border border-emerald-100 dark:border-emerald-800">
                <I className="w-5 h-5 mx-auto text-emerald-600 dark:text-emerald-400 mb-1"/>
                <div className="text-xs font-medium text-emerald-950 dark:text-emerald-200">{f.l}</div>
              </div>;
            })}
          </div>

          <Tabs defaultValue="description" className="mt-10">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="description">About</TabsTrigger>
              <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
              <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
            </TabsList>
            <TabsContent value="description" className="pt-6">
              <p className="text-emerald-950/80 dark:text-emerald-100/80 whitespace-pre-line leading-relaxed">{product.details?.description || product.tagline}</p>
              <div className="mt-4">
                <div className="text-sm font-medium text-emerald-950 dark:text-emerald-100 mb-2">Preparation</div>
                <ol className="space-y-2 text-sm text-emerald-950/70 dark:text-emerald-300/70">
                  <li><b>1.</b> Tear open the sachet, pour into a glass.</li>
                  <li><b>2.</b> Add 250 ml chilled water (or warm for tea/wellness).</li>
                  <li><b>3.</b> Stir for 8 seconds. Sip and enjoy.</li>
                </ol>
              </div>
            </TabsContent>
            <TabsContent value="ingredients" className="pt-6">
              <div className="flex flex-wrap gap-2">
                {(product.ingredients || []).map(i => <div key={i} className="px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/50 border border-emerald-100 dark:border-emerald-800 text-sm font-medium text-emerald-900 dark:text-emerald-200">{i}</div>)}
              </div>
              {product.details?.allergens && <p className="mt-4 text-sm text-amber-700 dark:text-amber-400"><b>Allergens:</b> {product.details.allergens}</p>}
            </TabsContent>
            <TabsContent value="nutrition" className="pt-6">
              <div className="rounded-2xl border border-emerald-100 dark:border-emerald-800 overflow-hidden">
                {Object.entries(product.nutrition || {}).map(([k, v], i) => (
                  <div key={k} className={`flex justify-between px-5 py-3 ${i % 2 ? 'bg-emerald-50/50 dark:bg-emerald-900/30' : ''}`}>
                    <span className="capitalize text-emerald-950/70 dark:text-emerald-300/70">{k}</span>
                    <span className="font-semibold text-emerald-950 dark:text-emerald-50">{typeof v === 'number' ? `${v} kcal` : v}</span>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="details" className="pt-6 space-y-2 text-sm">
              {[
                ['SKU', active.sku || product.details?.sku],
                ['Weight', active.weight],
                ['Shelf life', product.details?.shelfLife],
                ['Brand', product.details?.brand],
                ['Barcode', active.barcode || product.details?.barcode],
                ['Storage', product.details?.storage],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-emerald-100 dark:border-emerald-800 pb-2">
                  <span className="text-emerald-950/60 dark:text-emerald-300/60">{k}</span>
                  <span className="font-medium text-emerald-950 dark:text-emerald-100 text-right max-w-[65%]">{v}</span>
                </div>
              ))}
            </TabsContent>
          </Tabs>

          <div className="mt-12">
            <h3 className="font-serif text-2xl font-bold text-emerald-950 dark:text-emerald-50 mb-4">FAQ</h3>
            <Accordion type="single" collapsible className="rounded-2xl border border-emerald-100 dark:border-emerald-800 overflow-hidden">
              {FAQS.map((f, i) => (
                <AccordionItem key={i} value={`q${i}`} className="border-b border-emerald-100 dark:border-emerald-800 last:border-b-0 bg-white dark:bg-emerald-900/30">
                  <AccordionTrigger className="px-5 hover:no-underline text-left text-emerald-950 dark:text-emerald-100">{f.q}</AccordionTrigger>
                  <AccordionContent className="px-5 text-emerald-950/70 dark:text-emerald-300/70">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <ProductReviews productId={product.id} productName={product.name}/>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container pb-24">
          <h3 className="font-serif text-3xl md:text-4xl font-bold text-emerald-950 dark:text-emerald-50 mb-8">You might also love</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map(p => (
              <Link key={p.id} href={`/products/${p.id}`}>
                <Card className="overflow-hidden group border-emerald-100 dark:border-emerald-800 hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all bg-white dark:bg-emerald-900/30">
                  <div className={`relative aspect-[4/3] bg-gradient-to-br ${p.color} overflow-hidden`}>
                    <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${p.images?.[0]?.url || p.image})` }} />
                  </div>
                  <CardContent className="p-5">
                    <h4 className="font-serif text-xl font-bold text-emerald-950 dark:text-emerald-50">{p.name}</h4>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="font-bold text-emerald-950 dark:text-emerald-50">₹{p.price}</div>
                      <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition"/>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Zoom modal */}
      {zoom && (
        <div className="fixed inset-0 z-[70] bg-black/90 grid place-items-center p-4 cursor-zoom-out" onClick={() => setZoom(false)}>
          <img src={images[selectedImg]?.url} alt={product.name} className="max-w-full max-h-[90vh] rounded-2xl" />
        </div>
      )}
    </main>
  );
}
