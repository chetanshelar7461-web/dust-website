import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/mongo';
import { signToken, sessionCookie, clearCookie, getSessionFromRequest } from '@/lib/auth';
import { ensureProductsSeeded, SEED_PRODUCTS } from '@/lib/products-seed';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function requireAdmin(request) {
  const s = getSessionFromRequest(request);
  if (!s || s.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return null;
}

async function handler(request, ctx) {
  const params = (ctx && ctx.params) ? await ctx.params : {};
  const path = (params && Array.isArray(params.path)) ? params.path.join('/') : '';
  const method = (request && request.method) || 'GET';

  try {
    // ============ PUBLIC ROUTES ============
    if (path === '' || path === 'health') {
      return NextResponse.json({ ok: true, service: 'DUST API', timestamp: new Date().toISOString() });
    }

    // Products list (reads from MongoDB, seeds if empty)
    if (path === 'products' && method === 'GET') {
      const { searchParams } = new URL(request.url);
      const category = searchParams.get('category');
      const bestSeller = searchParams.get('bestSeller');
      try {
        const db = await getDb();
        await ensureProductsSeeded(db);
        const query = {};
        if (category && category !== 'all') query.category = category;
        if (bestSeller === 'true') query.bestSeller = true;
        const list = await db.collection('products').find(query, { projection: { _id: 0 } }).sort({ order: 1, name: 1 }).toArray();
        return NextResponse.json({ products: list });
      } catch {
        let list = [...SEED_PRODUCTS];
        if (category && category !== 'all') list = list.filter(p => p.category === category);
        if (bestSeller === 'true') list = list.filter(p => p.bestSeller);
        return NextResponse.json({ products: list });
      }
    }

    // Single product
    if (path.startsWith('products/') && method === 'GET') {
      const id = path.split('/')[1];
      try {
        const db = await getDb();
        await ensureProductsSeeded(db);
        const product = await db.collection('products').findOne({ id }, { projection: { _id: 0 } });
        if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json({ product });
      } catch {
        const product = SEED_PRODUCTS.find(p => p.id === id);
        if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json({ product });
      }
    }

    if (path === 'newsletter' && method === 'POST') {
      const { email } = await request.json();
      if (!email || !email.includes('@')) return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
      const db = await getDb();
      const doc = { id: uuidv4(), email, createdAt: new Date().toISOString() };
      await db.collection('newsletter').insertOne(doc);
      return NextResponse.json({ ok: true, id: doc.id });
    }

    if (path === 'distributor' && method === 'POST') {
      const body = await request.json();
      const required = ['name', 'email', 'phone', 'city'];
      for (const k of required) if (!body[k]) return NextResponse.json({ error: `Missing ${k}` }, { status: 400 });
      const db = await getDb();
      const doc = { id: uuidv4(), ...body, createdAt: new Date().toISOString(), status: 'new' };
      await db.collection('distributor_inquiries').insertOne(doc);
      return NextResponse.json({ ok: true, id: doc.id });
    }

    if (path === 'contact' && method === 'POST') {
      const body = await request.json();
      if (!body.email || !body.message) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
      const db = await getDb();
      const doc = { id: uuidv4(), ...body, createdAt: new Date().toISOString() };
      await db.collection('contacts').insertOne(doc);
      return NextResponse.json({ ok: true, id: doc.id });
    }

    // ============ AUTH ============
    if (path === 'admin/login' && method === 'POST') {
      const { email, password } = await request.json();
      const okEmail = String(email).trim().toLowerCase() === String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
      const okPass = String(password) === String(process.env.ADMIN_PASSWORD || '');
      if (!okEmail || !okPass) {
        await new Promise(r => setTimeout(r, 400));
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
      const token = signToken({ email, role: 'admin' });
      const res = NextResponse.json({ ok: true, email });
      res.headers.set('Set-Cookie', sessionCookie(token));
      return res;
    }

    if (path === 'admin/logout' && method === 'POST') {
      const res = NextResponse.json({ ok: true });
      res.headers.set('Set-Cookie', clearCookie());
      return res;
    }

    if (path === 'admin/me' && method === 'GET') {
      const s = getSessionFromRequest(request);
      if (!s) return NextResponse.json({ user: null }, { status: 200 });
      return NextResponse.json({ user: { email: s.email, role: s.role } });
    }

    // ============ ADMIN (protected) ============
    if (path.startsWith('admin/')) {
      const guard = requireAdmin(request);
      if (guard) return guard;
    }

    // Dashboard stats
    if (path === 'admin/stats' && method === 'GET') {
      const db = await getDb();
      await ensureProductsSeeded(db);
      const [products, newsletter, distributor, contacts] = await Promise.all([
        db.collection('products').countDocuments(),
        db.collection('newsletter').countDocuments(),
        db.collection('distributor_inquiries').countDocuments(),
        db.collection('contacts').countDocuments().catch(() => 0),
      ]);
      return NextResponse.json({ products, newsletter, distributor, contacts });
    }

    // Products CRUD
    if (path === 'admin/products' && method === 'GET') {
      const db = await getDb();
      await ensureProductsSeeded(db);
      const list = await db.collection('products').find({}, { projection: { _id: 0 } }).sort({ order: 1, name: 1 }).toArray();
      return NextResponse.json({ products: list });
    }

    if (path === 'admin/products' && method === 'POST') {
      const body = await request.json();
      if (!body.name || !body.id) return NextResponse.json({ error: 'id and name required' }, { status: 400 });
      const db = await getDb();
      const exists = await db.collection('products').findOne({ id: body.id });
      if (exists) return NextResponse.json({ error: 'Product ID already exists' }, { status: 400 });
      const doc = {
        id: body.id,
        name: body.name,
        category: body.category || 'fruit-drinks',
        tagline: body.tagline || '',
        price: Number(body.price) || 0,
        mrp: Number(body.mrp) || 0,
        image: body.image || '',
        color: body.color || 'from-emerald-500 to-emerald-700',
        ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
        nutrition: body.nutrition || {},
        badges: Array.isArray(body.badges) ? body.badges : [],
        bestSeller: !!body.bestSeller,
        order: Number(body.order) || 999,
        createdAt: new Date().toISOString(),
      };
      await db.collection('products').insertOne(doc);
      return NextResponse.json({ ok: true, product: { ...doc, _id: undefined } });
    }

    if (path.startsWith('admin/products/') && method === 'PUT') {
      const id = path.split('/')[2];
      const body = await request.json();
      const db = await getDb();
      const update = { ...body };
      delete update._id; delete update.id;
      if (update.price !== undefined) update.price = Number(update.price);
      if (update.mrp !== undefined) update.mrp = Number(update.mrp);
      if (update.order !== undefined) update.order = Number(update.order);
      if (update.bestSeller !== undefined) update.bestSeller = !!update.bestSeller;
      update.updatedAt = new Date().toISOString();
      const r = await db.collection('products').updateOne({ id }, { $set: update });
      if (!r.matchedCount) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ ok: true });
    }

    if (path.startsWith('admin/products/') && method === 'DELETE') {
      const id = path.split('/')[2];
      const db = await getDb();
      const r = await db.collection('products').deleteOne({ id });
      return NextResponse.json({ ok: true, deleted: r.deletedCount });
    }

    // Inquiries / subscribers
    if (path === 'admin/newsletter' && method === 'GET') {
      const db = await getDb();
      const list = await db.collection('newsletter').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(500).toArray();
      return NextResponse.json({ items: list });
    }
    if (path === 'admin/distributor' && method === 'GET') {
      const db = await getDb();
      const list = await db.collection('distributor_inquiries').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(500).toArray();
      return NextResponse.json({ items: list });
    }
    if (path === 'admin/contacts' && method === 'GET') {
      const db = await getDb();
      const list = await db.collection('contacts').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(500).toArray();
      return NextResponse.json({ items: list });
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
