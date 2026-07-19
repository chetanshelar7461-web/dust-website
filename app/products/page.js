'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Leaf } from 'lucide-react';

const CATS = [
  { slug: 'all',                   title: 'All' },
  { slug: 'fruit-drinks',          title: 'Fruit Drinks' },
  { slug: 'digestive-shots',       title: 'Digestive' },
  { slug: 'herbal-wellness',       title: 'Wellness' },
  { slug: 'tea-premixes',          title: 'Tea' },
  { slug: 'protein-mixes',         title: 'Protein' },
  { slug: 'functional-nutrition',  title: 'Functional' },
];

function ProductsInner() {
  const searchParams = useSearchParams();
  const initial = searchParams.get('category') || 'all';
  const [active, setActive] = useState(initial);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch(`/api/products?category=${active}`).then(r => r.json()).then(d => setProducts(d.products || []));
  }, [active]);

  return (
    <main className="min-h-screen bg-white">
      <div className="sticky top-0 z-40 glass border-b border-emerald-100">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-lg shadow-emerald-500/30">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-2xl font-bold">DUST<span className="text-emerald-600">™</span></span>
          </Link>
          <Link href="/"><Button variant="ghost" className="gap-2"><ArrowLeft className="w-4 h-4"/> Back home</Button></Link>
        </div>
      </div>

      <section className="py-20 hero-gradient">
        <div className="container text-center">
          <Badge className="mb-4 bg-emerald-100 text-emerald-800 border-emerald-200">The DUST™ Collection</Badge>
          <h1 className="font-serif text-5xl md:text-7xl font-bold text-emerald-950">Every ritual. One <em className="shimmer-text not-italic">brand</em>.</h1>
          <p className="mt-4 text-emerald-950/70 max-w-2xl mx-auto">Cold-processed powders that meet water and become full-flavour drinks in seconds.</p>
        </div>
      </section>

      <section className="py-6 sticky top-16 bg-white/90 backdrop-blur z-30 border-b border-emerald-100">
        <div className="container flex flex-wrap gap-2">
          {CATS.map(c => (
            <button
              key={c.slug}
              onClick={() => setActive(c.slug)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                active === c.slug ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >{c.title}</button>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="container">
          {products.length === 0 && <div className="text-center py-24 text-emerald-950/50">No products yet in this category. Coming soon.</div>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="overflow-hidden group border-emerald-100 hover:border-emerald-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/20 transition-all">
                  <div className={`relative aspect-[4/3] bg-gradient-to-br ${p.color} overflow-hidden`}>
                    <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${p.images?.[0]?.url || p.image})` }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                      {p.badges.map(b => <Badge key={b} className="bg-white/90 text-emerald-900 hover:bg-white text-[10px]">{b}</Badge>)}
                    </div>
                    {p.bestSeller && <Badge className="absolute top-4 right-4 bg-amber-500 hover:bg-amber-500 text-white">Best Seller</Badge>}
                  </div>
                  <CardContent className="p-6">
                    <h3 className="font-serif text-2xl font-bold text-emerald-950">{p.name}</h3>
                    <p className="text-emerald-950/60 text-sm mt-1">{p.tagline}</p>
                    <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                      {['calories','protein','carbs','sugar'].map(k => (
                        <div key={k} className="p-2 rounded-lg bg-emerald-50/60">
                          <div className="text-[10px] uppercase tracking-wider text-emerald-950/60">{k}</div>
                          <div className="text-xs font-bold text-emerald-950">{p.nutrition[k]}</div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <div className="text-2xl font-bold text-emerald-950">₹{p.price}</div>
                        <div className="text-xs text-emerald-950/50 line-through">MRP ₹{p.mrp}</div>
                      </div>
                      <Button className="bg-emerald-600 hover:bg-emerald-700 gap-2">Buy Now <ArrowRight className="w-4 h-4"/></Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function App() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center">Loading…</div>}>
      <ProductsInner/>
    </Suspense>
  );
}

export default App;
