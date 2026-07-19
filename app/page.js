'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { InstagramFeed } from '@/components/instagram-feed';
import { useLang } from '@/components/providers';
import { CartButton } from '@/components/cart-drawer';
import {
  Leaf, Sparkles, Package, Plane, ShieldCheck, MapPin, ArrowRight, Check, X,
  Play, Instagram, Twitter, Facebook, Youtube, Mail, Phone, Send, Star,
  Droplet, Zap, Heart, TrendingUp, Award, ChevronDown, Menu, ShoppingBag
} from 'lucide-react';

const FEATURES = [
  { icon: Leaf,        title: 'Made from Real Fruits',   desc: 'Cold-processed powder from farm-fresh Indian fruits.' },
  { icon: ShieldCheck, title: 'No Preservatives',        desc: 'Absolutely zero artificial preservatives or colours.' },
  { icon: Zap,         title: 'Instant Preparation',     desc: 'Mix with water. Real drink in under 8 seconds.' },
  { icon: Plane,       title: 'Travel Friendly',         desc: 'Featherlight sachets. Backpack, office, treks.' },
  { icon: Sparkles,    title: 'Clean Label',             desc: 'Every ingredient earned its place. Nothing hidden.' },
  { icon: MapPin,      title: 'Made in India',           desc: 'Sourced from Indian farmers. Made with pride.' },
];

const CATEGORIES = [
  { emoji: '🍋', slug: 'fruit-drinks',        title: 'Fruit Drinks',         desc: 'Real fruit, instant sip' },
  { emoji: '🥭', slug: 'digestive-shots',     title: 'Digestive Shots',      desc: 'Ancient roots, modern format' },
  { emoji: '🌿', slug: 'herbal-wellness',     title: 'Herbal Wellness',      desc: 'Adaptogens & calm rituals' },
  { emoji: '☕',        slug: 'tea-premixes',        title: 'Tea Premixes',         desc: 'Chai. Anywhere. Anytime.' },
  { emoji: '💪', slug: 'protein-mixes',       title: 'Protein Mixes',        desc: '20g plant protein, clean' },
  { emoji: '🥤', slug: 'functional-nutrition',title: 'Functional Nutrition', desc: 'Electrolytes & performance' },
];

const COMPARISON = [
  { feature: 'Real Fruit Powder',   dust: true, others: false },
  { feature: 'No Preservatives',    dust: true, others: false },
  { feature: 'Portable Sachets',    dust: true, others: false },
  { feature: 'Long Shelf Life',     dust: true, others: false },
  { feature: 'Instant Preparation', dust: true, others: false },
  { feature: 'Made in India',       dust: true, others: 'sometimes' },
];

const TESTIMONIALS = [
  { name: 'Aarav Mehta',      role: 'Retailer, Mumbai',       quote: 'Sold out in a week. My customers keep coming back for the mango.', rating: 5 },
  { name: 'Dr. Nidhi Sharma', role: 'Nutritionist, Bengaluru', quote: 'Finally a clean-label Indian brand I can recommend without hesitation.', rating: 5 },
  { name: 'Karan Patel',      role: 'Customer, Ahmedabad',    quote: 'Tastes like a proper fruit stall drink. My kids beg for it every morning.', rating: 5 },
];

const HERO_IMAGE = 'https://images.pexels.com/photos/12738991/pexels-photo-12738991.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1920';
const HERO_VIDEO = 'https://assets.mixkit.co/videos/preview/mixkit-strawberry-falling-into-water-1119-large.mp4';
const FARMER_IMAGE = 'https://images.pexels.com/photos/29039800/pexels-photo-29039800.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1920';

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on(); window.addEventListener('scroll', on);
    return () => window.removeEventListener('scroll', on);
  }, []);
  const links = [
    { href: '#products', label: 'Products' },
    { href: '#story', label: 'Story' },
    { href: '#distributor', label: 'Distributor' },
    { href: '#investor', label: 'Investors' },
    { href: '/products', label: 'Shop' },
  ];
  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all ${scrolled ? 'glass shadow-sm' : 'bg-transparent'}`}>
      <div className="container flex items-center justify-between h-16 md:h-20">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-lg shadow-emerald-500/30">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span className="font-serif text-2xl font-bold tracking-tight">DUST<span className="text-emerald-600">™</span></span>
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-foreground/80 hover:text-emerald-700 transition">{l.label}</a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-2">
          <LanguageSwitcher/>
          <ThemeToggle/>
          <CartButton/>
          <Link href="/products"><Button variant="ghost" className="gap-2"><ShoppingBag className="w-4 h-4"/> Shop</Button></Link>
          <a href="#distributor"><Button className="bg-emerald-600 hover:bg-emerald-700 gap-2">Become Distributor <ArrowRight className="w-4 h-4"/></Button></a>
        </div>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}><Menu className="w-6 h-6"/></button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="md:hidden glass overflow-hidden">
            <div className="container py-4 flex flex-col gap-3">
              {links.map(l => <a key={l.href} href={l.href} className="py-2 border-b" onClick={() => setOpen(false)}>{l.label}</a>)}
              <a href="#distributor" onClick={() => setOpen(false)}><Button className="w-full bg-emerald-600">Become Distributor</Button></a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  const { t } = useLang();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y   = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  return (
    <section ref={ref} className="relative min-h-[100svh] hero-gradient overflow-hidden grain pt-24 pb-16">
      {/* Cinematic background video */}
      <motion.div style={{ y, opacity }} className="absolute inset-0">
        <video
          autoPlay muted loop playsInline
          poster={HERO_IMAGE}
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        >
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-cover bg-center opacity-25" style={{ backgroundImage: `url(${HERO_IMAGE})` }} />
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/30 to-white/90 dark:from-emerald-950/60 dark:via-emerald-950/50 dark:to-emerald-950/95" />
      </motion.div>

      {/* Floating fruit orbs */}
      <div className="absolute top-24 left-8 w-24 h-24 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-amber-300 to-orange-500 opacity-30 blur-2xl float-slow" />
      <div className="absolute top-40 right-16 w-32 h-32 md:w-56 md:h-56 rounded-full bg-gradient-to-br from-lime-300 to-emerald-500 opacity-30 blur-2xl float-med" />
      <div className="absolute bottom-24 left-1/3 w-28 h-28 md:w-48 md:h-48 rounded-full bg-gradient-to-br from-fuchsia-300 to-purple-500 opacity-20 blur-2xl float-fast" />

      <div className="container relative z-10 grid lg:grid-cols-2 gap-10 items-center min-h-[85svh]">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <Badge className="mb-6 bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200 gap-1.5 py-1.5 px-3">
            <Sparkles className="w-3.5 h-3.5" /> {t('hero_badge')}
          </Badge>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl leading-[0.95] font-bold text-emerald-950 dark:text-emerald-50">
            {t('hero_tag1')}<br/>
            <span className="shimmer-text">{t('hero_tag2')}</span>.
          </h1>
          <p className="mt-4 font-serif italic text-xl md:text-2xl text-emerald-800 dark:text-emerald-300">{t('hero_sub')}</p>
          <p className="mt-6 text-lg md:text-xl text-emerald-950/70 dark:text-emerald-100/70 max-w-xl">
            {t('hero_desc')}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products">
              <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 h-14 px-8 text-base shadow-xl shadow-emerald-500/30">
                {t('cta_shop')} <ArrowRight className="w-5 h-5 ml-1"/>
              </Button>
            </Link>
            <a href="#distributor">
              <Button size="lg" variant="outline" className="h-14 px-8 text-base border-emerald-200 hover:bg-emerald-50 dark:border-emerald-700 dark:hover:bg-emerald-900">
                {t('cta_dist')}
              </Button>
            </a>
            <a href="#products">
              <Button size="lg" variant="ghost" className="h-14 px-6 text-base gap-2">
                <Play className="w-4 h-4"/> {t('cta_explore')}
              </Button>
            </a>
          </div>
          <div className="mt-10 flex items-center gap-6 text-sm text-emerald-950/60 dark:text-emerald-200/60">
            <div className="flex -space-x-2">
              {[0,1,2,3].map(i => <div key={i} className={`w-8 h-8 rounded-full border-2 border-white bg-gradient-to-br ${['from-amber-400 to-orange-500','from-lime-400 to-emerald-500','from-purple-500 to-fuchsia-600','from-cyan-400 to-sky-500'][i]}`} />)}
            </div>
            <div><span className="font-semibold text-emerald-900 dark:text-emerald-100">12,000+</span> {t('happy')}</div>
          </div>
        </motion.div>

        {/* Product mockup / cinematic card */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.2 }} className="relative hidden lg:block">
          <div className="relative aspect-square max-w-lg mx-auto">
            <div className="absolute inset-8 rounded-full bg-gradient-to-br from-emerald-300 via-lime-200 to-amber-200 blur-3xl opacity-70 animate-pulse" />
            <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 6, repeat: Infinity }} className="relative w-full h-full rounded-[3rem] overflow-hidden glass shadow-2xl">
              <div className="absolute inset-0" style={{ backgroundImage: `url(${HERO_IMAGE})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-8 text-white">
                <div className="flex items-center gap-2 mb-2">
                  <Droplet className="w-4 h-4"/>
                  <span className="text-xs uppercase tracking-widest opacity-80">Just add water</span>
                </div>
                <div className="font-serif text-3xl font-bold">10g powder = 250ml drink</div>
              </div>
              <div className="absolute top-6 right-6 glass px-3 py-1.5 rounded-full text-xs font-semibold text-emerald-900">✨ New</div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="absolute bottom-6 left-1/2 -translate-x-1/2 text-emerald-800/60 flex flex-col items-center gap-1">
        <span className="text-xs uppercase tracking-widest">Scroll</span>
        <ChevronDown className="w-5 h-5 animate-bounce"/>
      </motion.div>
    </section>
  );
}

function Marquee() {
  const items = ['Real Fruit', 'No Preservatives', 'Made in India', 'Clean Label', 'Instant', 'Travel Friendly', 'Farmer First', 'Cold Processed'];
  return (
    <div className="bg-emerald-950 text-emerald-50 py-4 overflow-hidden">
      <div className="flex marquee gap-12 whitespace-nowrap w-max">
        {[...items, ...items, ...items].map((it, i) => (
          <div key={i} className="flex items-center gap-3 font-serif text-2xl">
            <Leaf className="w-5 h-5 text-emerald-400"/> {it}
          </div>
        ))}
      </div>
    </div>
  );
}

function WhyDust() {
  return (
    <section className="py-24 md:py-32 bg-white relative">
      <div className="container">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-2xl mb-16">
          <Badge className="mb-4 bg-emerald-50 text-emerald-700 border-emerald-200">Why DUST™</Badge>
          <h2 className="font-serif text-4xl md:text-6xl font-bold text-emerald-950">A better way to sip <em className="shimmer-text not-italic">nutrition</em>.</h2>
          <p className="mt-4 text-lg text-emerald-950/70">Every sachet is engineered around real fruit — no shortcuts, no filler, no fake anything.</p>
        </motion.div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                <Card className="h-full border-emerald-100 hover:border-emerald-300 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 group">
                  <CardContent className="p-8">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center mb-6 group-hover:scale-110 transition">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-emerald-950 mb-2">{f.title}</h3>
                    <p className="text-emerald-950/70">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Categories() {
  return (
    <section className="py-24 md:py-32 bg-emerald-50/40 relative overflow-hidden">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-14">
          <div>
            <Badge className="mb-4 bg-white text-emerald-700 border-emerald-200">Our Categories</Badge>
            <h2 className="font-serif text-4xl md:text-6xl font-bold text-emerald-950">A DUST™ for every ritual.</h2>
          </div>
          <Link href="/products"><Button variant="outline" className="border-emerald-200 hover:bg-emerald-50 gap-2">View all products <ArrowRight className="w-4 h-4"/></Button></Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORIES.map((c, i) => (
            <motion.a
              key={c.slug}
              href={`/products?category=${c.slug}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="group relative overflow-hidden rounded-3xl bg-white border border-emerald-100 p-8 hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all"
            >
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 opacity-0 group-hover:opacity-100 transition" />
              <div className="relative">
                <div className="text-6xl mb-6">{c.emoji}</div>
                <h3 className="font-serif text-2xl font-bold text-emerald-950">{c.title}</h3>
                <p className="text-emerald-950/70 mt-1">{c.desc}</p>
                <div className="mt-6 flex items-center gap-2 text-emerald-700 font-medium text-sm">Explore <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition"/></div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

function BestSellers() {
  const { t } = useLang();
  const [products, setProducts] = useState([]);
  useEffect(() => {
    fetch('/api/products?bestSeller=true').then(r => r.json()).then(d => setProducts(d.products || []));
  }, []);
  return (
    <section id="products" className="py-24 md:py-32 bg-white">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-14">
          <div>
            <Badge className="mb-4 bg-emerald-50 text-emerald-700 border-emerald-200">Best Sellers</Badge>
            <h2 className="font-serif text-4xl md:text-6xl font-bold text-emerald-950">Loved across India.</h2>
          </div>
          <Link href="/products"><Button variant="ghost" className="gap-2">Shop all <ArrowRight className="w-4 h-4"/></Button></Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link href={`/products/${p.id}`}>
              <Card className="overflow-hidden group border-emerald-100 hover:border-emerald-300 transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/20 dark:bg-emerald-900/30 dark:border-emerald-800 cursor-pointer">
                <div className={`relative aspect-[4/3] bg-gradient-to-br ${p.color} overflow-hidden`}>
                  <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${p.images?.[0]?.url || p.image})` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                    {p.badges.map(b => <Badge key={b} className="bg-white/90 text-emerald-900 hover:bg-white text-[10px]">{b}</Badge>)}
                  </div>
                  <motion.div className="absolute bottom-4 right-4 glass rounded-2xl px-3 py-2 text-emerald-900 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-y-0 translate-y-2">
                    <div className="text-[10px] uppercase tracking-widest opacity-70">Nutrition</div>
                    <div className="text-xs font-semibold">{p.nutrition.calories} kcal · {p.nutrition.protein} protein</div>
                  </motion.div>
                </div>
                <CardContent className="p-6">
                  <h3 className="font-serif text-2xl font-bold text-emerald-950 dark:text-emerald-50">{p.name}</h3>
                  <p className="text-emerald-950/60 dark:text-emerald-300/60 text-sm mt-1">{p.tagline}</p>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <div className="text-2xl font-bold text-emerald-950 dark:text-emerald-50">₹{p.price}</div>
                      <div className="text-xs text-emerald-950/50 dark:text-emerald-300/50 line-through">MRP ₹{p.mrp}</div>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white h-9 px-4 text-sm font-medium">{t('buy_now')} <ArrowRight className="w-4 h-4"/></span>
                  </div>
                </CardContent>
              </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: Package, title: 'Open',            desc: 'Tear open a DUST™ sachet. Pour the powder into your glass.' },
    { icon: Droplet, title: 'Mix with Water',  desc: 'Add 250ml chilled water. Stir gently for 8 seconds.' },
    { icon: Heart,   title: 'Enjoy',           desc: 'Sip a real fruit drink — wherever life takes you.' },
  ];
  return (
    <section className="py-24 md:py-32 bg-gradient-to-b from-white to-emerald-50/50">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Badge className="mb-4 bg-emerald-50 text-emerald-700 border-emerald-200">How it works</Badge>
          <h2 className="font-serif text-4xl md:text-6xl font-bold text-emerald-950">Three seconds to <em className="shimmer-text not-italic">bliss</em>.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 relative">
          <div className="hidden md:block absolute top-16 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-emerald-200 via-emerald-500 to-emerald-200" />
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="relative text-center">
                <div className="relative w-32 h-32 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 blur-2xl" />
                  <div className="relative w-full h-full rounded-full bg-white border-4 border-emerald-500 grid place-items-center shadow-xl shadow-emerald-500/20">
                    <Icon className="w-12 h-12 text-emerald-600"/>
                  </div>
                  <div className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-emerald-950 text-white grid place-items-center font-serif font-bold">{i+1}</div>
                </div>
                <h3 className="font-serif text-3xl font-bold text-emerald-950">{s.title}</h3>
                <p className="mt-2 text-emerald-950/70 max-w-xs mx-auto">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Story() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '15%']);
  return (
    <section id="story" ref={ref} className="relative py-24 md:py-40 overflow-hidden bg-emerald-950 text-emerald-50">
      <motion.div style={{ y }} className="absolute inset-0 opacity-30">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${FARMER_IMAGE})` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 via-emerald-950/70 to-transparent" />
      </motion.div>
      <div className="container relative z-10">
        <div className="max-w-2xl">
          <Badge className="mb-4 bg-emerald-800/60 text-emerald-200 border-emerald-700">Why Motherland</Badge>
          <h2 className="font-serif text-5xl md:text-7xl font-bold leading-tight">
            A brand born in <em className="shimmer-text not-italic">Indian soil</em>.
          </h2>
          <p className="mt-6 text-lg md:text-xl text-emerald-100/80 leading-relaxed">
            DUST™ exists because we believe India’s farmers deserve better markets, and Indian bodies deserve better beverages. We partner directly with small farms across Maharashtra, Andhra, and Himachal to source ripe, whole fruit — then cold-process it into powder that keeps its soul intact.
          </p>
          <div className="mt-10 grid sm:grid-cols-3 gap-6">
            {[
              { k: '120+', v: 'Partner Farmers' },
              { k: '14',   v: 'States Sourced' },
              { k: '0',    v: 'Preservatives' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="border-l-2 border-emerald-400 pl-4">
                <div className="font-serif text-5xl font-bold text-emerald-300">{s.k}</div>
                <div className="text-emerald-100/70 text-sm mt-1">{s.v}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Comparison() {
  return (
    <section className="py-24 md:py-32 bg-white">
      <div className="container max-w-5xl">
        <div className="text-center mb-14">
          <Badge className="mb-4 bg-emerald-50 text-emerald-700 border-emerald-200">Head to Head</Badge>
          <h2 className="font-serif text-4xl md:text-6xl font-bold text-emerald-950">DUST™ vs. Traditional Drinks</h2>
        </div>
        <div className="rounded-3xl border border-emerald-100 overflow-hidden shadow-xl shadow-emerald-500/5">
          <div className="grid grid-cols-3 bg-emerald-950 text-white">
            <div className="p-6 font-semibold">Feature</div>
            <div className="p-6 font-serif text-xl text-center border-l border-emerald-800">DUST™</div>
            <div className="p-6 font-serif text-xl text-center border-l border-emerald-800 opacity-70">Traditional</div>
          </div>
          {COMPARISON.map((row, i) => (
            <div key={i} className={`grid grid-cols-3 items-center ${i % 2 ? 'bg-emerald-50/40' : 'bg-white'}`}>
              <div className="p-6 font-medium text-emerald-950">{row.feature}</div>
              <div className="p-6 text-center border-l border-emerald-100">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white"><Check className="w-5 h-5"/></div>
              </div>
              <div className="p-6 text-center border-l border-emerald-100">
                {row.others === true ? (
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white"><Check className="w-5 h-5"/></div>
                ) : row.others === 'sometimes' ? (
                  <span className="text-emerald-950/50 text-sm italic">Sometimes</span>
                ) : (
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-red-100 text-red-500"><X className="w-5 h-5"/></div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="py-24 md:py-32 bg-emerald-50/40">
      <div className="container">
        <div className="text-center mb-14">
          <Badge className="mb-4 bg-white text-emerald-700 border-emerald-200">Testimonials</Badge>
          <h2 className="font-serif text-4xl md:text-6xl font-bold text-emerald-950">India’s new favourite sip.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Card className="h-full border-emerald-100 hover:shadow-xl hover:shadow-emerald-500/10 transition">
                <CardContent className="p-8">
                  <div className="flex gap-1 mb-4">{[...Array(t.rating)].map((_, k) => <Star key={k} className="w-4 h-4 fill-amber-400 text-amber-400"/>)}</div>
                  <p className="font-serif text-xl text-emerald-950 leading-snug">“{t.quote}”</p>
                  <div className="mt-6 pt-6 border-t border-emerald-100">
                    <div className="font-semibold text-emerald-950">{t.name}</div>
                    <div className="text-sm text-emerald-950/60">{t.role}</div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DistributorCTA() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', businessType: '' });
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/distributor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed');
      toast.success('Application received! Our team will call within 24 hours.');
      setForm({ name: '', email: '', phone: '', city: '', businessType: '' });
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };
  return (
    <section id="distributor" className="py-24 md:py-32 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 text-white relative overflow-hidden">
      <div className="absolute top-1/2 -translate-y-1/2 -left-40 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl"/>
      <div className="absolute top-1/2 -translate-y-1/2 -right-40 w-96 h-96 rounded-full bg-lime-500/20 blur-3xl"/>
      <div className="container relative z-10 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <Badge className="mb-4 bg-emerald-800/60 text-emerald-200 border-emerald-700">For Businesses</Badge>
          <h2 className="font-serif text-4xl md:text-6xl font-bold leading-tight">Become a DUST™ Distributor.</h2>
          <p className="mt-6 text-emerald-100/80 text-lg">High margins, category-defining brand, zero listing fees. Join the fastest-growing clean-label beverage movement in India.</p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[{ k: '35%+', v: 'Margins' }, { k: '48h', v: 'Delivery' }, { k: '₹0', v: 'Listing Fee' }].map((s, i) => (
              <div key={i} className="glass-dark rounded-2xl p-5">
                <div className="font-serif text-3xl font-bold text-emerald-300">{s.k}</div>
                <div className="text-sm text-emerald-100/70">{s.v}</div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="outline" className="border-emerald-400 text-emerald-100 hover:bg-emerald-900 gap-2 bg-transparent">
              Download Catalogue
            </Button>
          </div>
        </div>

        <Card className="bg-white/95 border-none shadow-2xl">
          <CardContent className="p-8">
            <h3 className="font-serif text-2xl font-bold text-emerald-950 mb-1">Apply Online</h3>
            <p className="text-emerald-950/60 text-sm mb-6">We’ll call you within 24 hours.</p>
            <form onSubmit={submit} className="space-y-4">
              <Input required placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/>
              <div className="grid grid-cols-2 gap-3">
                <Input required type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/>
                <Input required placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input required placeholder="City" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}/>
                <Input placeholder="Business type (optional)" value={form.businessType} onChange={e => setForm({ ...form, businessType: e.target.value })}/>
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 gap-2">
                {loading ? 'Sending…' : <>Submit Application <ArrowRight className="w-4 h-4"/></>}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function Investor() {
  return (
    <section id="investor" className="py-24 md:py-32 bg-white">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <Badge className="mb-4 bg-emerald-50 text-emerald-700 border-emerald-200">Investor Relations</Badge>
            <h2 className="font-serif text-4xl md:text-6xl font-bold text-emerald-950">Investing in India’s next iconic F&B brand.</h2>
            <p className="mt-6 text-emerald-950/70 text-lg">DUST™ is building a category-defining beverage business at the intersection of clean-label, functional, and made-in-India — a market projected to reach ₹6,20,000 Cr by 2030.</p>
            <div className="mt-8 space-y-4">
              {[
                { icon: TrendingUp, k: '₹6.2L Cr', v: 'Indian F&B market size by 2030' },
                { icon: Award,      k: '3x YoY',        v: 'Category growth rate' },
                { icon: Heart,      k: '85%',           v: 'Repeat purchase rate (pilot)' },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                    <div className="w-12 h-12 rounded-xl bg-emerald-600 grid place-items-center text-white"><Icon className="w-6 h-6"/></div>
                    <div>
                      <div className="font-serif text-2xl font-bold text-emerald-950">{s.k}</div>
                      <div className="text-sm text-emerald-950/70">{s.v}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button className="bg-emerald-600 hover:bg-emerald-700 gap-2">Request Pitch Deck <ArrowRight className="w-4 h-4"/></Button>
              <Button variant="outline" className="border-emerald-200">Contact Founders</Button>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/5] rounded-3xl bg-gradient-to-br from-emerald-100 via-lime-50 to-amber-50 relative overflow-hidden">
              <div className="absolute inset-0 bg-cover bg-center opacity-70" style={{ backgroundImage: `url(${FARMER_IMAGE})` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 to-transparent"/>
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <div className="text-xs uppercase tracking-widest opacity-80">Our Vision</div>
                <div className="font-serif text-3xl md:text-4xl font-bold mt-2">India’s first ₹ 1,000 Cr clean-label beverage brand — by 2030.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Newsletter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed');
      toast.success('Welcome to the DUST™ circle.');
      setEmail('');
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };
  return (
    <section className="py-16 bg-emerald-50">
      <div className="container max-w-3xl text-center">
        <h3 className="font-serif text-3xl md:text-5xl font-bold text-emerald-950">Sip the news first.</h3>
        <p className="mt-3 text-emerald-950/70">Early launches, farmer stories, recipe drops. Zero spam.</p>
        <form onSubmit={submit} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
          <Input required type="email" placeholder="you@dust.in" value={email} onChange={e => setEmail(e.target.value)} className="h-12 bg-white"/>
          <Button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 h-12 gap-2 px-6">{loading ? 'Sending…' : <>Subscribe <Send className="w-4 h-4"/></>}</Button>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-emerald-950 text-emerald-100/80 pt-20 pb-8">
      <div className="container grid md:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 grid place-items-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-2xl font-bold text-white">DUST<span className="text-emerald-400">™</span></span>
          </Link>
          <p className="mt-4 max-w-sm text-sm">Real Fruit. Real Nutrition. No Preservatives. A ritual crafted from Indian soil for the world to sip.</p>
          <a href="https://www.dustofficial.com" className="mt-4 inline-block text-emerald-300 hover:text-emerald-200 text-sm font-medium tracking-wide">www.dustofficial.com →</a>
          <div className="mt-6 flex gap-3">
            {[
              { I: Instagram, href: 'https://www.instagram.com/dustofficial' },
              { I: Twitter,   href: 'https://twitter.com/dustofficial' },
              { I: Facebook,  href: 'https://www.facebook.com/dustofficial' },
              { I: Youtube,   href: 'https://www.youtube.com/@dustofficial' },
            ].map(({ I, href }, i) => (
              <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full grid place-items-center border border-emerald-800 hover:border-emerald-400 hover:text-emerald-400 transition">
                <I className="w-4 h-4"/>
              </a>
            ))}
          </div>
        </div>
        {[
          { title: 'Company',   links: ['About', 'Story', 'Manufacturing', 'Careers'] },
          { title: 'Products',  links: ['Fruit Drinks', 'Wellness', 'Protein', 'Tea'] },
          { title: 'Business',  links: ['Distributors', 'Investors', 'Press', 'Contact'] },
        ].map(col => (
          <div key={col.title}>
            <h4 className="font-serif text-white text-lg font-bold mb-4">{col.title}</h4>
            <ul className="space-y-2 text-sm">
              {col.links.map(l => <li key={l}><a href="#" className="hover:text-white transition">{l}</a></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="container mt-12 pt-6 border-t border-emerald-900 flex flex-col md:flex-row justify-between gap-4 text-xs">
        <div>© {new Date().getFullYear()} DUST™ · Motherland Foods Pvt. Ltd. · <a href="https://www.dustofficial.com" className="text-emerald-300 hover:text-emerald-200">www.dustofficial.com</a></div>
        <div className="flex gap-6"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Refunds</a></div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <main className="bg-white min-h-screen">
      <Nav/>
      <Hero/>
      <Marquee/>
      <WhyDust/>
      <Categories/>
      <BestSellers/>
      <HowItWorks/>
      <Story/>
      <Comparison/>
      <Testimonials/>
      <DistributorCTA/>
      <Investor/>
      <InstagramFeed/>
      <Newsletter/>
      <Footer/>
    </main>
  );
}

export default App;
