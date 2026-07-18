import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/mongo';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const PRODUCTS = [
  { id: 'mango-magic', name: 'Mango Magic', category: 'fruit-drinks', tagline: 'Sun-ripened Alphonso in every sip', price: 249, mrp: 299, image: 'https://images.pexels.com/photos/37816783/pexels-photo-37816783.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', color: 'from-amber-400 to-orange-500', ingredients: ['Alphonso Mango Powder', 'Cane Sugar', 'Sea Salt', 'Natural Acidifier'], nutrition: { calories: 45, protein: '0.5g', carbs: '11g', sugar: '9g', fat: '0g' }, badges: ['Real Fruit', 'No Preservatives'], bestSeller: true },
  { id: 'lemon-zing', name: 'Lemon Zing', category: 'fruit-drinks', tagline: 'Zesty Nagpur lemon, instantly', price: 199, mrp: 249, image: 'https://images.pexels.com/photos/31428126/pexels-photo-31428126.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', color: 'from-lime-400 to-emerald-500', ingredients: ['Lemon Powder', 'Rock Salt', 'Cane Sugar', 'Mint Extract'], nutrition: { calories: 32, protein: '0.2g', carbs: '8g', sugar: '7g', fat: '0g' }, badges: ['Vitamin C', 'Instant'], bestSeller: true },
  { id: 'jamun-shot', name: 'Jamun Digestive Shot', category: 'digestive-shots', tagline: 'Ancient wisdom, modern format', price: 349, mrp: 399, image: 'https://images.pexels.com/photos/12303101/pexels-photo-12303101.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', color: 'from-purple-500 to-fuchsia-600', ingredients: ['Jamun Powder', 'Ginger', 'Black Salt', 'Ajwain'], nutrition: { calories: 28, protein: '0.4g', carbs: '6g', sugar: '4g', fat: '0g' }, badges: ['Gut Health', 'Ayurvedic'] },
  { id: 'tulsi-tea', name: 'Tulsi Ginger Tea', category: 'tea-premixes', tagline: 'Sip Himalaya, anywhere', price: 279, mrp: 329, image: 'https://images.pexels.com/photos/11490130/pexels-photo-11490130.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', color: 'from-emerald-500 to-teal-600', ingredients: ['Tulsi', 'Ginger', 'Cardamom', 'Assam Tea Powder'], nutrition: { calories: 40, protein: '1g', carbs: '8g', sugar: '6g', fat: '0.5g' }, badges: ['Immunity', 'Warm & Cold'] },
  { id: 'ashwa-wellness', name: 'Ashwagandha Calm', category: 'herbal-wellness', tagline: 'Adaptogenic ritual, on the go', price: 399, mrp: 499, image: 'https://images.pexels.com/photos/2622185/pexels-photo-2622185.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', color: 'from-green-600 to-emerald-700', ingredients: ['Ashwagandha Root', 'Cocoa', 'Cinnamon', 'Coconut Milk Powder'], nutrition: { calories: 60, protein: '2g', carbs: '9g', sugar: '5g', fat: '2g' }, badges: ['Stress Relief', 'Vegan'] },
  { id: 'plant-protein', name: 'Cocoa Plant Protein', category: 'protein-mixes', tagline: '20g plant protein. Zero compromise.', price: 899, mrp: 1099, image: 'https://images.pexels.com/photos/5673668/pexels-photo-5673668.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', color: 'from-stone-600 to-amber-800', ingredients: ['Pea Protein', 'Brown Rice Protein', 'Cocoa', 'Stevia'], nutrition: { calories: 120, protein: '20g', carbs: '6g', sugar: '1g', fat: '2g' }, badges: ['20g Protein', 'Plant-Based'], bestSeller: true },
  { id: 'coconut-electro', name: 'Coconut Electro', category: 'functional-nutrition', tagline: 'Nature’s electrolyte, powdered', price: 329, mrp: 379, image: 'https://images.pexels.com/photos/34239783/pexels-photo-34239783.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', color: 'from-cyan-400 to-sky-500', ingredients: ['Tender Coconut Powder', 'Himalayan Salt', 'Potassium Citrate'], nutrition: { calories: 50, protein: '0.5g', carbs: '12g', sugar: '10g', fat: '0g' }, badges: ['Electrolytes', 'Post-Workout'] },
  { id: 'guava-chilli', name: 'Guava Chilli', category: 'fruit-drinks', tagline: 'Streetside nostalgia, upgraded', price: 219, mrp: 259, image: 'https://images.pexels.com/photos/12738991/pexels-photo-12738991.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', color: 'from-pink-400 to-rose-500', ingredients: ['Guava Powder', 'Red Chilli', 'Black Salt', 'Lemon'], nutrition: { calories: 38, protein: '0.4g', carbs: '9g', sugar: '7g', fat: '0g' }, badges: ['Bold Flavor', 'Real Fruit'] }
];

async function handler(request, ctx) {
  const params = (ctx && ctx.params) ? await ctx.params : {};
  const path = (params && Array.isArray(params.path)) ? params.path.join('/') : '';
  const method = (request && request.method) || 'GET';

  try {
    // Health check
    if (path === '' || path === 'health') {
      return NextResponse.json({ ok: true, service: 'DUST API', timestamp: new Date().toISOString() });
    }

    // Products list
    if (path === 'products' && method === 'GET') {
      const { searchParams } = new URL(request.url);
      const category = searchParams.get('category');
      const bestSeller = searchParams.get('bestSeller');
      let list = [...PRODUCTS];
      if (category && category !== 'all') list = list.filter(p => p.category === category);
      if (bestSeller === 'true') list = list.filter(p => p.bestSeller);
      return NextResponse.json({ products: list });
    }

    // Single product
    if (path.startsWith('products/') && method === 'GET') {
      const id = path.split('/')[1];
      const product = PRODUCTS.find(p => p.id === id);
      if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ product });
    }

    // Newsletter subscribe
    if (path === 'newsletter' && method === 'POST') {
      const { email } = await request.json();
      if (!email || !email.includes('@')) {
        return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
      }
      const db = await getDb();
      const doc = { id: uuidv4(), email, createdAt: new Date().toISOString() };
      await db.collection('newsletter').insertOne(doc);
      return NextResponse.json({ ok: true, id: doc.id });
    }

    // Distributor inquiry
    if (path === 'distributor' && method === 'POST') {
      const body = await request.json();
      const required = ['name', 'email', 'phone', 'city'];
      for (const k of required) if (!body[k]) return NextResponse.json({ error: `Missing ${k}` }, { status: 400 });
      const db = await getDb();
      const doc = { id: uuidv4(), ...body, createdAt: new Date().toISOString(), status: 'new' };
      await db.collection('distributor_inquiries').insertOne(doc);
      return NextResponse.json({ ok: true, id: doc.id });
    }

    // Contact/general inquiry
    if (path === 'contact' && method === 'POST') {
      const body = await request.json();
      if (!body.email || !body.message) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
      const db = await getDb();
      const doc = { id: uuidv4(), ...body, createdAt: new Date().toISOString() };
      await db.collection('contacts').insertOne(doc);
      return NextResponse.json({ ok: true, id: doc.id });
    }

    return NextResponse.json({ error: 'Not found', path }, { status: 404 });
  } catch (err) {
    console.error('API error:', err);
    return NextResponse.json({ error: 'Server error', detail: String(err?.message || err) }, { status: 500 });
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
