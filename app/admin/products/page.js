'use client';
import { useEffect, useMemo, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Plus, Pencil, Trash2, Star, ExternalLink, Loader2, Search, Copy, Download, Upload, X, ChevronUp, ChevronDown, ImagePlus } from 'lucide-react';

const CATEGORIES = [
  { slug: 'fruit-drinks', label: 'Fruit Drinks' },
  { slug: 'digestive-shots', label: 'Digestive Shots' },
  { slug: 'herbal-wellness', label: 'Herbal Wellness' },
  { slug: 'tea-premixes', label: 'Tea Premixes' },
  { slug: 'protein-mixes', label: 'Protein Mixes' },
  { slug: 'functional-nutrition', label: 'Functional Nutrition' },
];

const GRADIENTS = [
  'from-amber-400 to-orange-500', 'from-lime-400 to-emerald-500', 'from-purple-500 to-fuchsia-600',
  'from-emerald-500 to-teal-600', 'from-green-600 to-emerald-700', 'from-stone-600 to-amber-800',
  'from-cyan-400 to-sky-500', 'from-pink-400 to-rose-500', 'from-rose-500 to-red-600', 'from-yellow-400 to-amber-600',
];

const MAX_IMG_KB = 800; // per image

const empty = () => ({
  id: '', name: '', category: 'fruit-drinks', tagline: '', price: 0, mrp: 0,
  color: 'from-emerald-500 to-emerald-700',
  ingredients: '', badges: '', bestSeller: false, order: 100,
  calories: 0, protein: '', carbs: '', sugar: '', fat: '',
  images: [],
  variants: [],
  details: { sku: '', barcode: '', brand: 'DUST™', shelfLife: '', allergens: '', storage: '', description: '' },
});

function slugify(s) { return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/* Downscale an image and re-encode as JPEG for reasonable payload sizes. */
async function compressImage(file, maxDim = 1400, quality = 0.82) {
  const dataUrl = await fileToDataUrl(file);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      const scale = Math.min(1, maxDim / Math.max(width, height));
      width = Math.round(width * scale); height = Math.round(height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function ImageUploader({ images, onChange, gradient }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);
  const [urlInput, setUrlInput] = useState('');

  const addFiles = async (files) => {
    if (!files || !files.length) return;
    setUploading(true);
    const next = [...images];
    for (const file of files) {
      if (next.length >= 6) { toast.warning('Max 6 images per product'); break; }
      if (!file.type.startsWith('image/')) { toast.error(`Not an image: ${file.name}`); continue; }
      try {
        const compressed = await compressImage(file, 1400, 0.82);
        const sizeKb = Math.round(compressed.length * 0.75 / 1024);
        if (sizeKb > MAX_IMG_KB) toast.warning(`${file.name} is large (${sizeKb}KB) — consider resizing`);
        next.push({ url: compressed, alt: file.name.replace(/\.[^.]+$/, '') });
      } catch (e) { toast.error('Failed to read image'); }
    }
    onChange(next);
    setUploading(false);
  };

  const addUrl = () => {
    if (!urlInput.trim()) return;
    if (images.length >= 6) { toast.warning('Max 6 images'); return; }
    onChange([...images, { url: urlInput.trim(), alt: '' }]);
    setUrlInput('');
  };

  const remove = (i) => onChange(images.filter((_, idx) => idx !== i));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const updateAlt = (i, alt) => {
    const next = [...images]; next[i] = { ...next[i], alt }; onChange(next);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${dragOver ? 'border-emerald-500 bg-emerald-50' : 'border-emerald-200 hover:border-emerald-400 bg-emerald-50/30'}`}
      >
        <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
        <ImagePlus className="w-8 h-8 mx-auto text-emerald-600 mb-2" />
        <div className="font-medium text-emerald-950">Drag & drop images, or click to browse</div>
        <div className="text-xs text-emerald-950/60 mt-1">JPG / PNG / WebP · auto-compressed to ~1400px · up to 6 images</div>
        {uploading && <div className="mt-3 text-sm text-emerald-700 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/> Processing…</div>}
      </div>

      <div className="flex gap-2">
        <Input placeholder="Or paste an image URL (Pexels, Cloudinary, Imgur…)" value={urlInput} onChange={e => setUrlInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addUrl())} />
        <Button type="button" variant="outline" onClick={addUrl}><Plus className="w-4 h-4"/></Button>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {images.map((img, i) => (
            <div key={i} className="group relative rounded-xl overflow-hidden border border-emerald-100 bg-white">
              <div className={`aspect-square bg-gradient-to-br ${gradient || 'from-emerald-500 to-emerald-700'} relative`}>
                <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${img.url})` }} />
                {i === 0 && <Badge className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px]">Primary</Badge>}
              </div>
              <div className="p-2 space-y-1">
                <Input value={img.alt || ''} onChange={e => updateAlt(i, e.target.value)} placeholder="Alt text" className="h-8 text-xs" />
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => move(i, -1)} disabled={i === 0}><ChevronUp className="w-3.5 h-3.5"/></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => move(i, 1)} disabled={i === images.length - 1}><ChevronDown className="w-3.5 h-3.5"/></Button>
                  </div>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => remove(i)}><X className="w-3.5 h-3.5 text-red-500"/></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function VariantsEditor({ variants, onChange }) {
  const add = () => onChange([...variants, { size: '', price: 0, mrp: 0, stock: 0, sku: '', weight: '', barcode: '', gst: 5 }]);
  const update = (i, patch) => onChange(variants.map((v, idx) => idx === i ? { ...v, ...patch } : v));
  const remove = (i) => onChange(variants.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-emerald-950/70">Add sizes like <em>10g Sachet</em>, <em>100g Pouch</em>, <em>500g Jar</em>. Leave empty for a single-size product (uses base price).</p>
        <Button type="button" variant="outline" size="sm" onClick={add} className="gap-1"><Plus className="w-3.5 h-3.5"/> Add variant</Button>
      </div>
      {variants.length === 0 && (
        <div className="text-center py-10 rounded-xl border-2 border-dashed border-emerald-200 text-emerald-950/60 text-sm">
          No variants. This product sells as a single size using base price.
        </div>
      )}
      {variants.map((v, i) => (
        <div key={i} className="grid grid-cols-2 md:grid-cols-9 gap-2 p-3 rounded-xl border border-emerald-100 bg-emerald-50/30 items-end">
          <div className="col-span-2"><Label className="text-[10px] uppercase tracking-wide text-emerald-800">Size</Label><Input value={v.size} onChange={e => update(i, { size: e.target.value })} placeholder="10g Sachet" className="h-9"/></div>
          <div><Label className="text-[10px] uppercase tracking-wide text-emerald-800">Price ₹</Label><Input type="number" value={v.price} onChange={e => update(i, { price: e.target.value })} className="h-9"/></div>
          <div><Label className="text-[10px] uppercase tracking-wide text-emerald-800">MRP ₹</Label><Input type="number" value={v.mrp} onChange={e => update(i, { mrp: e.target.value })} className="h-9"/></div>
          <div><Label className="text-[10px] uppercase tracking-wide text-emerald-800">Stock</Label><Input type="number" value={v.stock} onChange={e => update(i, { stock: e.target.value })} className="h-9"/></div>
          <div><Label className="text-[10px] uppercase tracking-wide text-emerald-800">Weight</Label><Input value={v.weight} onChange={e => update(i, { weight: e.target.value })} placeholder="10g" className="h-9"/></div>
          <div><Label className="text-[10px] uppercase tracking-wide text-emerald-800">SKU</Label><Input value={v.sku} onChange={e => update(i, { sku: e.target.value })} placeholder="DUST-MM-10" className="h-9"/></div>
          <div><Label className="text-[10px] uppercase tracking-wide text-emerald-800">Barcode</Label><Input value={v.barcode} onChange={e => update(i, { barcode: e.target.value })} placeholder="EAN" className="h-9"/></div>
          <div className="flex items-end"><Button size="icon" variant="ghost" onClick={() => remove(i)}><Trash2 className="w-4 h-4 text-red-500"/></Button></div>
        </div>
      ))}
    </div>
  );
}

export default function AdminProducts() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty());
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    const r = await fetch('/api/admin/products'); const d = await r.json();
    setProducts(d.products || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { if (searchParams.get('new') === '1') openNew(); }, [searchParams]);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return products.filter(p =>
      (catFilter === 'all' || p.category === catFilter) &&
      (!s || p.name.toLowerCase().includes(s) || p.id.toLowerCase().includes(s) || (p.tagline || '').toLowerCase().includes(s) || (p.details?.sku || '').toLowerCase().includes(s))
    );
  }, [products, search, catFilter]);

  const openNew = () => { setEditing(null); setForm(empty()); setOpen(true); };

  const openEdit = (p) => {
    setEditing(p.id);
    setForm({
      ...empty(),
      ...p,
      ingredients: (p.ingredients || []).join(', '),
      badges: (p.badges || []).join(', '),
      calories: p.nutrition?.calories ?? 0,
      protein: p.nutrition?.protein ?? '', carbs: p.nutrition?.carbs ?? '',
      sugar: p.nutrition?.sugar ?? '', fat: p.nutrition?.fat ?? '',
      images: p.images || [],
      variants: p.variants || [],
      details: { ...empty().details, ...(p.details || {}) },
    });
    setOpen(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const body = {
        id: form.id || slugify(form.name),
        name: form.name,
        category: form.category,
        tagline: form.tagline,
        price: Number(form.price),
        mrp: Number(form.mrp),
        color: form.color,
        ingredients: form.ingredients.split(',').map(s => s.trim()).filter(Boolean),
        badges: form.badges.split(',').map(s => s.trim()).filter(Boolean),
        bestSeller: !!form.bestSeller,
        order: Number(form.order),
        images: form.images,
        variants: form.variants,
        details: form.details,
        nutrition: {
          calories: Number(form.calories) || 0,
          protein: form.protein, carbs: form.carbs, sugar: form.sugar, fat: form.fat,
        },
      };
      const url = editing ? `/api/admin/products/${editing}` : '/api/admin/products';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Save failed');
      toast.success(editing ? 'Product updated' : 'Product created');
      setOpen(false); load();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  const remove = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (!res.ok) { toast.error('Delete failed'); return; }
    toast.success('Product deleted'); load();
  };

  const duplicate = async (id) => {
    const res = await fetch(`/api/admin/products/${id}/duplicate`, { method: 'POST' });
    if (!res.ok) { toast.error('Duplicate failed'); return; }
    toast.success('Product duplicated'); load();
  };

  const toggleBest = async (p) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bestSeller: !p.bestSeller }),
    });
    if (res.ok) { toast.success('Updated'); load(); }
  };

  const exportCsv = () => {
    const rows = filtered.map(p => ({
      id: p.id, name: p.name, category: p.category, price: p.price, mrp: p.mrp,
      bestSeller: p.bestSeller ? 'yes' : 'no', variants: (p.variants || []).length,
      sku: p.details?.sku || '', brand: p.details?.brand || '',
    }));
    if (!rows.length) return;
    const keys = Object.keys(rows[0]);
    const csv = [keys.join(','), ...rows.map(r => keys.map(k => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `products-${new Date().toISOString().slice(0,10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const totalStock = (p) => (p.variants || []).reduce((s, v) => s + (Number(v.stock) || 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div>
          <Badge className="mb-2 bg-emerald-100 text-emerald-800">Catalog</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Products</h1>
          <p className="text-emerald-950/60 mt-1">Manage the full DUST™ catalog — variants, images, and everything else.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={!filtered.length} className="gap-2"><Download className="w-4 h-4"/> Export CSV</Button>
          <Button onClick={openNew} className="bg-emerald-600 hover:bg-emerald-700 gap-2"><Plus className="w-4 h-4"/> New product</Button>
        </div>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-700"/>
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products, SKU, ID…" className="pl-9 bg-white" />
        </div>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-[220px] bg-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map(c => <SelectItem key={c.slug} value={c.slug}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="border-emerald-100">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-emerald-50/50">
                <TableHead className="w-16">Image</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Variants</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Best Seller</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={8} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
              {!loading && filtered.length === 0 && <TableRow><TableCell colSpan={8} className="text-center py-12 text-emerald-950/50">No products.</TableCell></TableRow>}
              {filtered.map(p => {
                const stock = totalStock(p);
                const first = p.images?.[0]?.url || p.image;
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${p.color || 'from-emerald-500 to-emerald-700'} overflow-hidden`}>
                        {first && <div className="w-full h-full bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${first})` }} />}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-emerald-950">{p.name}</div>
                      <div className="text-xs text-emerald-950/50">{p.id} {p.details?.sku ? `· ${p.details.sku}` : ''}</div>
                    </TableCell>
                    <TableCell><Badge variant="secondary" className="bg-emerald-50 text-emerald-800">{p.category}</Badge></TableCell>
                    <TableCell>
                      <div className="font-semibold text-emerald-950">₹{p.price}</div>
                      <div className="text-xs text-emerald-950/50 line-through">₹{p.mrp}</div>
                    </TableCell>
                    <TableCell>
                      {p.variants?.length ? <Badge className="bg-emerald-50 text-emerald-800">{p.variants.length} sizes</Badge> : <span className="text-emerald-950/40 text-xs">Single</span>}
                    </TableCell>
                    <TableCell>
                      {p.variants?.length ? (
                        <span className={`text-sm font-semibold ${stock <= 5 ? 'text-red-600' : stock <= 20 ? 'text-amber-600' : 'text-emerald-700'}`}>{stock}</span>
                      ) : <span className="text-emerald-950/40 text-xs">—</span>}
                    </TableCell>
                    <TableCell>
                      <button onClick={() => toggleBest(p)} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${p.bestSeller ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}`}>
                        <Star className={`w-3 h-3 ${p.bestSeller ? 'fill-amber-500 text-amber-500' : ''}`} />
                        {p.bestSeller ? 'Yes' : 'No'}
                      </button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <a href={`/products/${p.id}`} target="_blank" rel="noopener noreferrer" title="View live"><Button size="icon" variant="ghost"><ExternalLink className="w-4 h-4"/></Button></a>
                        <Button size="icon" variant="ghost" onClick={() => duplicate(p.id)} title="Duplicate"><Copy className="w-4 h-4"/></Button>
                        <Button size="icon" variant="ghost" onClick={() => openEdit(p)} title="Edit"><Pencil className="w-4 h-4"/></Button>
                        <Button size="icon" variant="ghost" onClick={() => remove(p.id)} title="Delete"><Trash2 className="w-4 h-4 text-red-500"/></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">{editing ? `Edit product` : 'New product'}</DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="basics">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="basics">Basics</TabsTrigger>
              <TabsTrigger value="images">Images ({form.images.length})</TabsTrigger>
              <TabsTrigger value="variants">Variants ({form.variants.length})</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
            </TabsList>

            <TabsContent value="basics" className="pt-4 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value, id: editing ? form.id : slugify(e.target.value) })} placeholder="Kacha Mango"/></div>
                <div className="space-y-2"><Label>Product ID (URL slug)</Label><Input value={form.id} onChange={e => setForm({ ...form, id: slugify(e.target.value) })} disabled={!!editing} placeholder="kacha-mango"/></div>
                <div className="space-y-2 md:col-span-2"><Label>Tagline</Label><Input value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })} placeholder="Streetside nostalgia, upgraded"/></div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map(c => <SelectItem key={c.slug} value={c.slug}>{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Card gradient</Label>
                  <Select value={form.color} onValueChange={v => setForm({ ...form, color: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{GRADIENTS.map(g => <SelectItem key={g} value={g}><div className={`inline-block w-6 h-4 rounded bg-gradient-to-r ${g} mr-2 align-middle`}/>{g}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Base Price (₹)</Label><Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}/></div>
                <div className="space-y-2"><Label>Base MRP (₹)</Label><Input type="number" value={form.mrp} onChange={e => setForm({ ...form, mrp: e.target.value })}/></div>
                <p className="text-xs text-emerald-950/50 md:col-span-2">Base price is used when no variants are defined. When you add variants, each has its own price.</p>
                <div className="space-y-2 md:col-span-2"><Label>Ingredients (comma separated)</Label><Textarea rows={2} value={form.ingredients} onChange={e => setForm({ ...form, ingredients: e.target.value })} placeholder="Mango Powder, Cane Sugar, Sea Salt"/></div>
                <div className="space-y-2 md:col-span-2"><Label>Badges (comma separated)</Label><Input value={form.badges} onChange={e => setForm({ ...form, badges: e.target.value })} placeholder="Real Fruit, No Preservatives"/></div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-sm text-emerald-950/70">Nutrition (per sachet)</Label>
                  <div className="grid grid-cols-5 gap-2">
                    <Input placeholder="Calories" type="number" value={form.calories} onChange={e => setForm({ ...form, calories: e.target.value })}/>
                    <Input placeholder="Protein" value={form.protein} onChange={e => setForm({ ...form, protein: e.target.value })}/>
                    <Input placeholder="Carbs" value={form.carbs} onChange={e => setForm({ ...form, carbs: e.target.value })}/>
                    <Input placeholder="Sugar" value={form.sugar} onChange={e => setForm({ ...form, sugar: e.target.value })}/>
                    <Input placeholder="Fat" value={form.fat} onChange={e => setForm({ ...form, fat: e.target.value })}/>
                  </div>
                </div>
                <div className="space-y-2"><Label>Sort order</Label><Input type="number" value={form.order} onChange={e => setForm({ ...form, order: e.target.value })}/></div>
                <div className="flex items-center gap-3 pt-6"><Switch checked={form.bestSeller} onCheckedChange={v => setForm({ ...form, bestSeller: v })} /><Label className="cursor-pointer">Show as Best Seller</Label></div>
              </div>
            </TabsContent>

            <TabsContent value="images" className="pt-4">
              <ImageUploader images={form.images} onChange={imgs => setForm({ ...form, images: imgs })} gradient={form.color} />
            </TabsContent>

            <TabsContent value="variants" className="pt-4">
              <VariantsEditor variants={form.variants} onChange={vs => setForm({ ...form, variants: vs })} />
            </TabsContent>

            <TabsContent value="details" className="pt-4 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Master SKU</Label><Input value={form.details.sku} onChange={e => setForm({ ...form, details: { ...form.details, sku: e.target.value } })} placeholder="DUST-MM"/></div>
                <div className="space-y-2"><Label>Master Barcode (EAN)</Label><Input value={form.details.barcode} onChange={e => setForm({ ...form, details: { ...form.details, barcode: e.target.value } })} placeholder="8901234567890"/></div>
                <div className="space-y-2"><Label>Brand</Label><Input value={form.details.brand} onChange={e => setForm({ ...form, details: { ...form.details, brand: e.target.value } })}/></div>
                <div className="space-y-2"><Label>Shelf life</Label><Input value={form.details.shelfLife} onChange={e => setForm({ ...form, details: { ...form.details, shelfLife: e.target.value } })} placeholder="18 months"/></div>
                <div className="space-y-2 md:col-span-2"><Label>Allergens</Label><Input value={form.details.allergens} onChange={e => setForm({ ...form, details: { ...form.details, allergens: e.target.value } })} placeholder="May contain traces of milk, soy"/></div>
                <div className="space-y-2 md:col-span-2"><Label>Storage instructions</Label><Textarea rows={2} value={form.details.storage} onChange={e => setForm({ ...form, details: { ...form.details, storage: e.target.value } })} placeholder="Store in a cool, dry place away from direct sunlight."/></div>
                <div className="space-y-2 md:col-span-2"><Label>Full description</Label><Textarea rows={6} value={form.details.description} onChange={e => setForm({ ...form, details: { ...form.details, description: e.target.value } })} placeholder="Tell the story behind this product…"/></div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !form.name} className="bg-emerald-600 hover:bg-emerald-700 gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin"/>} {editing ? 'Save changes' : 'Create product'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
