'use client';
import { useEffect, useState } from 'react';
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
import { Plus, Pencil, Trash2, Star, ExternalLink, Loader2 } from 'lucide-react';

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

const empty = {
  id: '', name: '', category: 'fruit-drinks', tagline: '', price: 0, mrp: 0, image: '',
  color: 'from-emerald-500 to-emerald-700', ingredients: '', badges: '', bestSeller: false, order: 100,
  calories: 0, protein: '', carbs: '', sugar: '', fat: '',
};

function slugify(s) { return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

export default function AdminProducts() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await fetch('/api/admin/products'); const d = await r.json();
    setProducts(d.products || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { if (searchParams.get('new') === '1') openNew(); }, [searchParams]);

  const openNew = () => {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p.id);
    setForm({
      ...empty,
      ...p,
      ingredients: (p.ingredients || []).join(', '),
      badges: (p.badges || []).join(', '),
      calories: p.nutrition?.calories ?? 0,
      protein: p.nutrition?.protein ?? '',
      carbs: p.nutrition?.carbs ?? '',
      sugar: p.nutrition?.sugar ?? '',
      fat: p.nutrition?.fat ?? '',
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
        image: form.image,
        color: form.color,
        ingredients: form.ingredients.split(',').map(s => s.trim()).filter(Boolean),
        badges: form.badges.split(',').map(s => s.trim()).filter(Boolean),
        bestSeller: !!form.bestSeller,
        order: Number(form.order),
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
      setOpen(false);
      load();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  const remove = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (!res.ok) { toast.error('Delete failed'); return; }
    toast.success('Product deleted');
    load();
  };

  const toggleBest = async (p) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bestSeller: !p.bestSeller }),
    });
    if (res.ok) { toast.success('Updated'); load(); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Badge className="mb-2 bg-emerald-100 text-emerald-800">Catalog</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Products</h1>
          <p className="text-emerald-950/60 mt-1">Add, edit, and organise everything customers can buy.</p>
        </div>
        <Button onClick={openNew} className="bg-emerald-600 hover:bg-emerald-700 gap-2"><Plus className="w-4 h-4"/> New product</Button>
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
                <TableHead>Best Seller</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={6} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
              {!loading && products.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-12 text-emerald-950/50">No products yet.</TableCell></TableRow>}
              {products.map(p => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${p.color || 'from-emerald-500 to-emerald-700'} overflow-hidden`}>
                      {p.image && <div className="w-full h-full bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${p.image})` }} />}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-emerald-950">{p.name}</div>
                    <div className="text-xs text-emerald-950/50">{p.id}</div>
                  </TableCell>
                  <TableCell><Badge variant="secondary" className="bg-emerald-50 text-emerald-800">{p.category}</Badge></TableCell>
                  <TableCell>
                    <div className="font-semibold text-emerald-950">₹{p.price}</div>
                    <div className="text-xs text-emerald-950/50 line-through">₹{p.mrp}</div>
                  </TableCell>
                  <TableCell>
                    <button onClick={() => toggleBest(p)} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${p.bestSeller ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}`}>
                      <Star className={`w-3 h-3 ${p.bestSeller ? 'fill-amber-500 text-amber-500' : ''}`} />
                      {p.bestSeller ? 'Yes' : 'No'}
                    </button>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <a href={`/products/${p.id}`} target="_blank" rel="noopener noreferrer"><Button size="icon" variant="ghost"><ExternalLink className="w-4 h-4"/></Button></a>
                      <Button size="icon" variant="ghost" onClick={() => openEdit(p)}><Pencil className="w-4 h-4"/></Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(p.id)}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">{editing ? 'Edit product' : 'New product'}</DialogTitle>
          </DialogHeader>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value, id: editing ? form.id : slugify(e.target.value) })} placeholder="Pineapple Punch" />
            </div>
            <div className="space-y-2">
              <Label>Product ID (URL slug)</Label>
              <Input value={form.id} onChange={e => setForm({ ...form, id: slugify(e.target.value) })} disabled={!!editing} placeholder="pineapple-punch" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Tagline</Label>
              <Input value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })} placeholder="Tropical energy, instant" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c.slug} value={c.slug}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Card gradient</Label>
              <Select value={form.color} onValueChange={v => setForm({ ...form, color: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {GRADIENTS.map(g => <SelectItem key={g} value={g}><div className={`inline-block w-6 h-4 rounded bg-gradient-to-r ${g} mr-2 align-middle`}/> {g}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Price (₹)</Label>
              <Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>MRP (₹)</Label>
              <Input type="number" value={form.mrp} onChange={e => setForm({ ...form, mrp: e.target.value })} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Image URL</Label>
              <Input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="https://images.pexels.com/... or https://res.cloudinary.com/..." />
              {form.image && <div className={`w-32 h-32 rounded-lg bg-gradient-to-br ${form.color} overflow-hidden`}><div className="w-full h-full bg-cover bg-center mix-blend-overlay opacity-70" style={{ backgroundImage: `url(${form.image})` }} /></div>}
              <p className="text-xs text-emerald-950/50">Paste a public image URL from Cloudinary, Imgur, Pexels, or your own host.</p>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Ingredients (comma separated)</Label>
              <Textarea value={form.ingredients} onChange={e => setForm({ ...form, ingredients: e.target.value })} rows={2} placeholder="Pineapple Powder, Cane Sugar, Sea Salt" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Badges (comma separated)</Label>
              <Input value={form.badges} onChange={e => setForm({ ...form, badges: e.target.value })} placeholder="Real Fruit, No Preservatives" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-sm text-emerald-950/70">Nutrition (per sachet)</Label>
              <div className="grid grid-cols-5 gap-2">
                <Input placeholder="Calories" type="number" value={form.calories} onChange={e => setForm({ ...form, calories: e.target.value })} />
                <Input placeholder="Protein" value={form.protein} onChange={e => setForm({ ...form, protein: e.target.value })} />
                <Input placeholder="Carbs" value={form.carbs} onChange={e => setForm({ ...form, carbs: e.target.value })} />
                <Input placeholder="Sugar" value={form.sugar} onChange={e => setForm({ ...form, sugar: e.target.value })} />
                <Input placeholder="Fat" value={form.fat} onChange={e => setForm({ ...form, fat: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Sort order</Label>
              <Input type="number" value={form.order} onChange={e => setForm({ ...form, order: e.target.value })} />
            </div>
            <div className="flex items-center gap-3 pt-6">
              <Switch checked={form.bestSeller} onCheckedChange={v => setForm({ ...form, bestSeller: v })} />
              <Label className="cursor-pointer">Show as Best Seller</Label>
            </div>
          </div>
          <DialogFooter>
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
