import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/mongo';
import { signToken, sessionCookie, clearCookie, getSessionFromRequest, hashPassword, verifyPassword } from '@/lib/auth';
import { ensureProductsSeeded, SEED_PRODUCTS } from '@/lib/products-seed';
import { normalizeProduct } from '@/lib/product-helpers';
import { getHomepageContent, saveHomepageContent, DEFAULT_HOMEPAGE } from '@/lib/site-content';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function audit(db, session, action, resource, resourceId, meta) {
  try {
    await db.collection('audit_logs').insertOne({
      id: uuidv4(), userEmail: session?.email || 'system', userId: session?.userId || null,
      action, resource: resource || null, resourceId: resourceId || null, meta: meta || null,
      createdAt: new Date().toISOString(),
    });
  } catch (e) {}
}

function requireAdmin(request) {
  const s = getSessionFromRequest(request);
  if (!s || !['super_admin', 'admin', 'manager', 'content_editor', 'inventory_manager'].includes(s.role)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return null;
}
function requireSuper(request) {
  const s = getSessionFromRequest(request);
  if (!s || s.role !== 'super_admin') return NextResponse.json({ error: 'Only Super Admin can perform this action' }, { status: 403 });
  return null;
}

/* Trims images down to a hard cap so DB payload stays sane. */
function sanitizeImages(images) {
  if (!Array.isArray(images)) return [];
  return images.slice(0, 6).map((img, i) => {
    if (typeof img === 'string') return { url: img, alt: '' };
    return {
      url: String(img.url || '').slice(0, 2_500_000),
      alt: String(img.alt || '').slice(0, 200),
    };
  }).filter(i => i.url);
}

function sanitizeVariants(variants) {
  if (!Array.isArray(variants)) return [];
  return variants.slice(0, 12).map(v => ({
    id: v.id || uuidv4(),
    size: String(v.size || '').slice(0, 40),
    price: Number(v.price) || 0,
    mrp: Number(v.mrp) || 0,
    stock: Number(v.stock) || 0,
    sku: String(v.sku || '').slice(0, 60),
    weight: String(v.weight || '').slice(0, 40),
    barcode: String(v.barcode || '').slice(0, 40),
    gst: Number(v.gst) || 0,
  })).filter(v => v.size);
}

async function handler(request, ctx) {
  const params = (ctx && ctx.params) ? await ctx.params : {};
  const path = (params && Array.isArray(params.path)) ? params.path.join('/') : '';
  const method = (request && request.method) || 'GET';

  try {
    if (path === '' || path === 'health') {
      return NextResponse.json({ ok: true, service: 'DUST API', timestamp: new Date().toISOString() });
    }

    // Public products list
    if (path === 'products' && method === 'GET') {
      const { searchParams } = new URL(request.url);
      const category = searchParams.get('category');
      const bestSeller = searchParams.get('bestSeller');
      const search = (searchParams.get('search') || '').trim().toLowerCase();
      try {
        const db = await getDb();
        await ensureProductsSeeded(db);
        const query = {};
        if (category && category !== 'all') query.category = category;
        if (bestSeller === 'true') query.bestSeller = true;
        let list = await db.collection('products').find(query, { projection: { _id: 0 } }).sort({ order: 1, name: 1 }).toArray();
        if (search) list = list.filter(p => (p.name || '').toLowerCase().includes(search) || (p.tagline || '').toLowerCase().includes(search) || (p.id || '').toLowerCase().includes(search));
        return NextResponse.json({ products: list.map(normalizeProduct) });
      } catch {
        let list = [...SEED_PRODUCTS];
        if (category && category !== 'all') list = list.filter(p => p.category === category);
        if (bestSeller === 'true') list = list.filter(p => p.bestSeller);
        return NextResponse.json({ products: list.map(normalizeProduct) });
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
        return NextResponse.json({ product: normalizeProduct(product) });
      } catch {
        const product = SEED_PRODUCTS.find(p => p.id === id);
        if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json({ product: normalizeProduct(product) });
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

    // Public homepage content
    if (path === 'site-content' && method === 'GET') {
      try {
        const db = await getDb();
        const content = await getHomepageContent(db);
        return NextResponse.json({ content });
      } catch {
        return NextResponse.json({ content: DEFAULT_HOMEPAGE });
      }
    }

    // ============ AUTH ============
    if (path === 'admin/login' && method === 'POST') {
      const { email, password } = await request.json();
      const cleanEmail = String(email).trim().toLowerCase();
      const db = await getDb();
      let user = await db.collection('admin_users').findOne({ email: cleanEmail });
      let role = null, name = null, userId = null;
      if (user) {
        if (user.active === false) return NextResponse.json({ error: 'Account disabled' }, { status: 403 });
        if (!verifyPassword(String(password), user.passwordHash)) {
          await new Promise(r => setTimeout(r, 400));
          return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }
        role = user.role; name = user.name; userId = user.id;
      } else if (cleanEmail === String(process.env.ADMIN_EMAIL || '').trim().toLowerCase() && String(password) === String(process.env.ADMIN_PASSWORD || '')) {
        role = 'super_admin'; name = 'Super Admin';
      } else {
        await new Promise(r => setTimeout(r, 400));
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
      if (user) await db.collection('admin_users').updateOne({ id: user.id }, { $set: { lastLoginAt: new Date().toISOString() }, $inc: { loginCount: 1 } });
      await audit(db, { email: cleanEmail, userId }, 'login', 'admin', userId, { role });
      const token = signToken({ email: cleanEmail, role, name, userId });
      const res = NextResponse.json({ ok: true, email: cleanEmail, role, name });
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
      return NextResponse.json({ user: { email: s.email, role: s.role, name: s.name || s.email } });
    }

    // ==== Admin Users ====
    if (path === 'admin/users' && method === 'GET') {
      const guard = requireAdmin(request); if (guard) return guard;
      const db = await getDb();
      const list = await db.collection('admin_users').find({}, { projection: { _id: 0, passwordHash: 0 } }).sort({ createdAt: 1 }).toArray();
      return NextResponse.json({ users: list });
    }
    if (path === 'admin/users' && method === 'POST') {
      const guard = requireSuper(request); if (guard) return guard;
      const s = getSessionFromRequest(request);
      const body = await request.json();
      const email = String(body.email || '').trim().toLowerCase();
      if (!email || !body.password) return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
      const db = await getDb();
      if (await db.collection('admin_users').findOne({ email })) return NextResponse.json({ error: 'User already exists' }, { status: 400 });
      const doc = { id: uuidv4(), email, name: body.name || '', role: body.role || 'admin', passwordHash: hashPassword(body.password), active: body.active !== false, createdAt: new Date().toISOString(), loginCount: 0, lastLoginAt: null };
      await db.collection('admin_users').insertOne(doc);
      await audit(db, s, 'user.create', 'user', doc.id, { email, role: doc.role });
      return NextResponse.json({ ok: true, user: { ...doc, passwordHash: undefined, _id: undefined } });
    }
    if (path.startsWith('admin/users/') && method === 'PUT') {
      const guard = requireSuper(request); if (guard) return guard;
      const s = getSessionFromRequest(request);
      const id = path.split('/')[2];
      const body = await request.json();
      const update = {};
      if (body.name !== undefined) update.name = body.name;
      if (body.role) update.role = body.role;
      if (body.active !== undefined) update.active = !!body.active;
      if (body.password) update.passwordHash = hashPassword(body.password);
      update.updatedAt = new Date().toISOString();
      const db = await getDb();
      const r = await db.collection('admin_users').updateOne({ id }, { $set: update });
      if (!r.matchedCount) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      await audit(db, s, 'user.update', 'user', id, { fields: Object.keys(body) });
      return NextResponse.json({ ok: true });
    }
    if (path.startsWith('admin/users/') && method === 'DELETE') {
      const guard = requireSuper(request); if (guard) return guard;
      const s = getSessionFromRequest(request);
      const id = path.split('/')[2];
      const db = await getDb();
      const user = await db.collection('admin_users').findOne({ id });
      if (user?.role === 'super_admin') return NextResponse.json({ error: 'Cannot delete Super Admin' }, { status: 400 });
      await db.collection('admin_users').deleteOne({ id });
      await audit(db, s, 'user.delete', 'user', id, { email: user?.email });
      return NextResponse.json({ ok: true });
    }

    // ==== Inventory / Purchases ====
    if (path === 'admin/inventory/purchases' && method === 'GET') {
      const guard = requireAdmin(request); if (guard) return guard;
      const db = await getDb();
      const list = await db.collection('inventory_purchases').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(500).toArray();
      return NextResponse.json({ purchases: list });
    }
    if (path === 'admin/inventory/purchases' && method === 'POST') {
      const guard = requireAdmin(request); if (guard) return guard;
      const s = getSessionFromRequest(request);
      const body = await request.json();
      const qty = Number(body.qty);
      if (!body.productId || !body.variantId || !qty || qty <= 0) return NextResponse.json({ error: 'Missing productId, variantId or qty' }, { status: 400 });
      const db = await getDb();
      const product = await db.collection('products').findOne({ id: body.productId });
      if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      const variant = (product.variants || []).find(v => (v.id === body.variantId || v.sku === body.variantId));
      if (!variant) return NextResponse.json({ error: 'Variant not found' }, { status: 404 });
      // Increment stock
      await db.collection('products').updateOne(
        { id: body.productId },
        { $inc: { 'variants.$[v].stock': qty } },
        { arrayFilters: [{ $or: [{ 'v.id': body.variantId }, { 'v.sku': body.variantId }] }] }
      );
      const doc = { id: uuidv4(), productId: body.productId, productName: product.name, variantId: body.variantId, size: variant.size, qty, cost: Number(body.cost) || 0, supplier: body.supplier || '', note: body.note || '', createdBy: s?.email, createdAt: new Date().toISOString() };
      await db.collection('inventory_purchases').insertOne(doc);
      await audit(db, s, 'inventory.purchase', 'variant', body.variantId, { productId: body.productId, qty });
      return NextResponse.json({ ok: true, purchase: doc });
    }

    // ==== Reviews ====
    if (path === 'reviews' && method === 'GET') {
      const { searchParams } = new URL(request.url);
      const productId = searchParams.get('productId');
      if (!productId) return NextResponse.json({ reviews: [] });
      const db = await getDb();
      const reviews = await db.collection('product_reviews').find({ productId, status: 'approved' }, { projection: { _id: 0, email: 0 } }).sort({ createdAt: -1 }).limit(200).toArray();
      return NextResponse.json({ reviews });
    }
    if (path === 'reviews' && method === 'POST') {
      const body = await request.json();
      if (!body.productId || !body.name || !body.email || !body.comment || !body.rating) return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      const db = await getDb();
      const doc = { id: uuidv4(), productId: body.productId, name: String(body.name).slice(0, 80), email: String(body.email).slice(0, 120), rating: Math.min(5, Math.max(1, Number(body.rating))), title: String(body.title || '').slice(0, 120), comment: String(body.comment).slice(0, 2000), verified: false, status: 'pending', createdAt: new Date().toISOString() };
      await db.collection('product_reviews').insertOne(doc);
      return NextResponse.json({ ok: true, id: doc.id });
    }

    // Admin reviews
    if (path === 'admin/reviews' && method === 'GET') {
      const guard = requireAdmin(request); if (guard) return guard;
      const db = await getDb();
      const reviews = await db.collection('product_reviews').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(500).toArray();
      return NextResponse.json({ reviews });
    }
    if (path.startsWith('admin/reviews/') && method === 'PUT') {
      const guard = requireAdmin(request); if (guard) return guard;
      const s = getSessionFromRequest(request);
      const id = path.split('/')[2];
      const body = await request.json();
      const db = await getDb();
      const update = { status: body.status, updatedAt: new Date().toISOString() };
      if (body.status === 'approved') update.verified = true;
      const r = await db.collection('product_reviews').updateOne({ id }, { $set: update });
      if (!r.matchedCount) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      await audit(db, s, `review.${body.status}`, 'review', id, null);
      return NextResponse.json({ ok: true });
    }
    if (path.startsWith('admin/reviews/') && method === 'DELETE') {
      const guard = requireAdmin(request); if (guard) return guard;
      const s = getSessionFromRequest(request);
      const id = path.split('/')[2];
      const db = await getDb();
      await db.collection('product_reviews').deleteOne({ id });
      await audit(db, s, 'review.delete', 'review', id, null);
      return NextResponse.json({ ok: true });
    }

    // ==== Audit log ====
    if (path === 'admin/audit' && method === 'GET') {
      const guard = requireAdmin(request); if (guard) return guard;
      const db = await getDb();
      const items = await db.collection('audit_logs').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(1000).toArray();
      return NextResponse.json({ items });
    }

    // ============ ADMIN (protected) ============
    if (path.startsWith('admin/')) {
      const guard = requireAdmin(request);
      if (guard) return guard;
    }

    if (path === 'admin/stats' && method === 'GET') {
      const db = await getDb();
      await ensureProductsSeeded(db);
      const [products, newsletter, distributor, contacts, outOfStock] = await Promise.all([
        db.collection('products').countDocuments(),
        db.collection('newsletter').countDocuments(),
        db.collection('distributor_inquiries').countDocuments(),
        db.collection('contacts').countDocuments().catch(() => 0),
        db.collection('products').countDocuments({ 'variants.stock': { $lte: 5 } }).catch(() => 0),
      ]);
      return NextResponse.json({ products, newsletter, distributor, contacts, outOfStock });
    }

    // Products CRUD
    if (path === 'admin/products' && method === 'GET') {
      const db = await getDb();
      await ensureProductsSeeded(db);
      const list = await db.collection('products').find({}, { projection: { _id: 0 } }).sort({ order: 1, name: 1 }).toArray();
      return NextResponse.json({ products: list.map(normalizeProduct) });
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
        color: body.color || 'from-emerald-500 to-emerald-700',
        ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
        nutrition: body.nutrition || {},
        badges: Array.isArray(body.badges) ? body.badges : [],
        bestSeller: !!body.bestSeller,
        order: Number(body.order) || 999,
        images: sanitizeImages(body.images),
        variants: sanitizeVariants(body.variants),
        details: {
          sku: String(body.details?.sku || '').slice(0, 60),
          barcode: String(body.details?.barcode || '').slice(0, 40),
          brand: String(body.details?.brand || 'DUST™').slice(0, 60),
          shelfLife: String(body.details?.shelfLife || '').slice(0, 60),
          allergens: String(body.details?.allergens || '').slice(0, 200),
          storage: String(body.details?.storage || '').slice(0, 300),
          description: String(body.details?.description || '').slice(0, 5000),
        },
        createdAt: new Date().toISOString(),
      };
      await db.collection('products').insertOne(doc);
      return NextResponse.json({ ok: true, product: normalizeProduct({ ...doc, _id: undefined }) });
    }

    // Duplicate
    if (path.match(/^admin\/products\/[^/]+\/duplicate$/) && method === 'POST') {
      const id = path.split('/')[2];
      const db = await getDb();
      const src = await db.collection('products').findOne({ id }, { projection: { _id: 0 } });
      if (!src) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      let newId = `${src.id}-copy`; let n = 1;
      while (await db.collection('products').findOne({ id: newId })) { n++; newId = `${src.id}-copy-${n}`; }
      const copy = { ...src, id: newId, name: `${src.name} (Copy)`, order: (src.order || 999) + 1, createdAt: new Date().toISOString() };
      await db.collection('products').insertOne(copy);
      return NextResponse.json({ ok: true, product: normalizeProduct(copy) });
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
      if (update.images !== undefined) update.images = sanitizeImages(update.images);
      if (update.variants !== undefined) update.variants = sanitizeVariants(update.variants);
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

    // Homepage content editor
    if (path === 'admin/site-content' && method === 'GET') {
      const db = await getDb();
      const content = await getHomepageContent(db);
      return NextResponse.json({ content });
    }
    if (path === 'admin/site-content' && method === 'PUT') {
      const body = await request.json();
      const db = await getDb();
      await saveHomepageContent(db, body);
      const content = await getHomepageContent(db);
      return NextResponse.json({ ok: true, content });
    }
    if (path === 'admin/site-content/reset' && method === 'POST') {
      const db = await getDb();
      await db.collection('site_content').deleteOne({ key: 'homepage' });
      return NextResponse.json({ ok: true, content: DEFAULT_HOMEPAGE });
    }

    // ==== Public Pages ====
    if (path === 'pages' && method === 'GET') {
      try {
        const db = await getDb();
        const { ensurePagesSeeded } = await import('@/lib/pages-seed');
        await ensurePagesSeeded(db);
        const list = await db.collection('site_pages').find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray();
        return NextResponse.json({ pages: list });
      } catch { return NextResponse.json({ pages: [] }); }
    }
    if (path.startsWith('pages/') && method === 'GET') {
      const slug = path.split('/')[1];
      try {
        const db = await getDb();
        const { ensurePagesSeeded } = await import('@/lib/pages-seed');
        await ensurePagesSeeded(db);
        const page = await db.collection('site_pages').findOne({ slug }, { projection: { _id: 0 } });
        if (!page) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json({ page });
      } catch { return NextResponse.json({ error: 'Not found' }, { status: 404 }); }
    }

    // Admin Pages CRUD
    if (path === 'admin/pages' && method === 'GET') {
      const db = await getDb();
      const { ensurePagesSeeded } = await import('@/lib/pages-seed');
      await ensurePagesSeeded(db);
      const list = await db.collection('site_pages').find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray();
      return NextResponse.json({ pages: list });
    }
    if (path === 'admin/pages' && method === 'POST') {
      const body = await request.json();
      if (!body.slug || !body.title) return NextResponse.json({ error: 'slug & title required' }, { status: 400 });
      const db = await getDb();
      const exists = await db.collection('site_pages').findOne({ slug: body.slug });
      if (exists) return NextResponse.json({ error: 'Slug already exists' }, { status: 400 });
      const doc = { slug: body.slug, title: body.title, tagline: body.tagline || '', body: body.body || '', seo: body.seo || { title: '', description: '' }, order: Number(body.order) || 999, createdAt: new Date().toISOString() };
      await db.collection('site_pages').insertOne(doc);
      return NextResponse.json({ ok: true, page: doc });
    }
    if (path.startsWith('admin/pages/') && method === 'PUT') {
      const slug = path.split('/')[2];
      const body = await request.json();
      const db = await getDb();
      const update = { ...body }; delete update._id;
      if (update.order !== undefined) update.order = Number(update.order);
      update.updatedAt = new Date().toISOString();
      const r = await db.collection('site_pages').updateOne({ slug }, { $set: update });
      if (!r.matchedCount) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ ok: true });
    }
    if (path.startsWith('admin/pages/') && method === 'DELETE') {
      const slug = path.split('/')[2];
      const db = await getDb();
      await db.collection('site_pages').deleteOne({ slug });
      return NextResponse.json({ ok: true });
    }

    // ==== Orders ====
    if (path === 'orders' && method === 'POST') {
      const body = await request.json();
      if (!Array.isArray(body.items) || !body.items.length) return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
      if (!body.customer?.name || !body.customer?.phone) return NextResponse.json({ error: 'Missing customer info' }, { status: 400 });
      const db = await getDb();
      const orderNumber = 'DUST' + Date.now().toString().slice(-8);
      const doc = {
        id: uuidv4(), orderNumber,
        items: body.items, customer: body.customer, shippingAddress: body.shippingAddress || {},
        subtotal: Number(body.subtotal) || 0, shipping: Number(body.shipping) || 0,
        discount: Number(body.discount) || 0, coupon: body.coupon || null,
        total: Number(body.total) || 0,
        paymentMethod: body.paymentMethod || 'cod',
        paymentStatus: body.paymentMethod === 'cod' ? 'pending_cod' : 'pending',
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      await db.collection('orders').insertOne(doc);
      // Decrement stock for each variant purchased
      for (const it of body.items) {
        if (it.variantId) {
          try {
            await db.collection('products').updateOne(
              { id: it.productId },
              { $inc: { 'variants.$[v].stock': -Number(it.qty || 1) } },
              { arrayFilters: [{ $or: [{ 'v.id': it.variantId }, { 'v.sku': it.variantId }] }] }
            );
          } catch (e) {}
        }
      }
      if (body.coupon) await db.collection('coupons').updateOne({ code: body.coupon }, { $inc: { usageCount: 1 } });
      return NextResponse.json({ ok: true, orderId: doc.id, orderNumber });
    }
    if (path.startsWith('orders/') && method === 'GET') {
      const id = path.split('/')[1];
      const db = await getDb();
      const order = await db.collection('orders').findOne({ id }, { projection: { _id: 0 } });
      if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ order });
    }
    if (path === 'admin/orders' && method === 'GET') {
      const db = await getDb();
      const orders = await db.collection('orders').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(500).toArray();
      return NextResponse.json({ orders });
    }
    if (path.startsWith('admin/orders/') && method === 'PUT') {
      const id = path.split('/')[2];
      const body = await request.json();
      const db = await getDb();
      const update = { ...body }; delete update._id; delete update.id;
      update.updatedAt = new Date().toISOString();
      const r = await db.collection('orders').updateOne({ id }, { $set: update });
      if (!r.matchedCount) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ ok: true });
    }

    // ==== Coupons ====
    if (path === 'coupons/validate' && method === 'POST') {
      const { code, subtotal } = await request.json();
      if (!code) return NextResponse.json({ valid: false, error: 'Enter a code' }, { status: 400 });
      const db = await getDb();
      const c = await db.collection('coupons').findOne({ code: String(code).trim().toUpperCase() });
      if (!c) return NextResponse.json({ valid: false, error: 'Invalid coupon' }, { status: 404 });
      if (!c.active) return NextResponse.json({ valid: false, error: 'This coupon is inactive' }, { status: 400 });
      if (c.expiresAt && new Date(c.expiresAt) < new Date()) return NextResponse.json({ valid: false, error: 'Coupon expired' }, { status: 400 });
      if (c.usageLimit > 0 && (c.usageCount || 0) >= c.usageLimit) return NextResponse.json({ valid: false, error: 'Coupon usage limit reached' }, { status: 400 });
      const sub = Number(subtotal) || 0;
      if (c.minOrder > 0 && sub < c.minOrder) return NextResponse.json({ valid: false, error: `Minimum order \u20b9${c.minOrder} required` }, { status: 400 });
      let discount = 0, freeShipping = false;
      if (c.type === 'percentage') { discount = Math.round(sub * c.value / 100); if (c.maxDiscount > 0) discount = Math.min(discount, c.maxDiscount); }
      else if (c.type === 'fixed') { discount = Math.min(c.value, sub); }
      else if (c.type === 'free_shipping') { freeShipping = true; }
      return NextResponse.json({ valid: true, code: c.code, type: c.type, discount, freeShipping, message: c.type === 'free_shipping' ? 'FREE shipping applied' : `\u20b9${discount} off applied` });
    }

    if (path === 'admin/coupons' && method === 'GET') {
      const db = await getDb();
      const list = await db.collection('coupons').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
      return NextResponse.json({ coupons: list });
    }
    if (path === 'admin/coupons' && method === 'POST') {
      const body = await request.json();
      if (!body.code) return NextResponse.json({ error: 'Code required' }, { status: 400 });
      const db = await getDb();
      const code = body.code.trim().toUpperCase();
      const exists = await db.collection('coupons').findOne({ code });
      if (exists) return NextResponse.json({ error: 'Code already exists' }, { status: 400 });
      const doc = { id: uuidv4(), code, type: body.type || 'percentage', value: Number(body.value) || 0, minOrder: Number(body.minOrder) || 0, maxDiscount: Number(body.maxDiscount) || 0, expiresAt: body.expiresAt || null, usageLimit: Number(body.usageLimit) || 0, usageCount: 0, active: body.active !== false, description: body.description || '', createdAt: new Date().toISOString() };
      await db.collection('coupons').insertOne(doc);
      return NextResponse.json({ ok: true, coupon: doc });
    }
    if (path.startsWith('admin/coupons/') && method === 'PUT') {
      const id = path.split('/')[2];
      const body = await request.json();
      const db = await getDb();
      const update = { ...body }; delete update._id; delete update.id;
      if (update.code) update.code = String(update.code).trim().toUpperCase();
      ['value', 'minOrder', 'maxDiscount', 'usageLimit'].forEach(k => { if (update[k] !== undefined) update[k] = Number(update[k]); });
      update.updatedAt = new Date().toISOString();
      const r = await db.collection('coupons').updateOne({ id }, { $set: update });
      if (!r.matchedCount) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ ok: true });
    }
    if (path.startsWith('admin/coupons/') && method === 'DELETE') {
      const id = path.split('/')[2];
      const db = await getDb();
      await db.collection('coupons').deleteOne({ id });
      return NextResponse.json({ ok: true });
    }    return NextResponse.json({ error: 'Not found', path }, { status: 404 });
  } catch (err) {
    console.error('API error:', err);
    return NextResponse.json({ error: 'Server error', detail: String(err?.message || err) }, { status: 500 });
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
