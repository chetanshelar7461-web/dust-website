'use client';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Loader2, Package, Plus, Search, TrendingDown, AlertTriangle, Warehouse } from 'lucide-react';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState([]);
  const [q, setQ] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [target, setTarget] = useState(null);
  const [form, setForm] = useState({ qty: 0, cost: 0, supplier: '', note: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const [p, pu] = await Promise.all([fetch('/api/admin/products').then(r => r.json()), fetch('/api/admin/inventory/purchases').then(r => r.json())]);
    setProducts(p.products || []); setPurchases(pu.purchases || []); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const rows = useMemo(() => {
    const out = [];
    products.forEach(p => {
      if (!p.variants || p.variants.length === 0) {
        out.push({ productId: p.id, productName: p.name, image: p.images?.[0]?.url, variantId: null, size: 'Standard', sku: p.details?.sku, stock: null });
      } else {
        p.variants.forEach(v => out.push({ productId: p.id, productName: p.name, image: p.images?.[0]?.url, variantId: v.id || v.sku, size: v.size, sku: v.sku, price: v.price, stock: Number(v.stock) || 0 }));
      }
    });
    const s = q.trim().toLowerCase();
    return out.filter(r => !s || r.productName.toLowerCase().includes(s) || (r.sku || '').toLowerCase().includes(s) || (r.size || '').toLowerCase().includes(s));
  }, [products, q]);

  const lowStock = rows.filter(r => r.stock !== null && r.stock <= 5).length;
  const outOfStock = rows.filter(r => r.stock === 0).length;
  const totalUnits = rows.reduce((s, r) => s + (r.stock || 0), 0);

  const openAdd = (row) => { setTarget(row); setForm({ qty: 0, cost: 0, supplier: '', note: '' }); setAddOpen(true); };

  const submit = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/inventory/purchases', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: target.productId, variantId: target.variantId, qty: Number(form.qty), cost: Number(form.cost), supplier: form.supplier, note: form.note }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed');
      toast.success(`Added ${form.qty} units to ${target.productName} (${target.size})`);
      setAddOpen(false); load();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  return (
    <div>
      <div className="mb-6">
        <Badge className="mb-2 bg-fuchsia-100 text-fuchsia-800">Operations</Badge>
        <h1 className="font-serif text-4xl font-bold text-emerald-950">Inventory</h1>
        <p className="text-emerald-950/60 mt-1">Track stock across every variant. Record purchases. Watch low-stock alerts.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card className="border-emerald-100"><CardContent className="p-5">
          <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-emerald-500/10 grid place-items-center"><Warehouse className="w-5 h-5 text-emerald-600"/></div>
          <div><div className="text-xs text-emerald-950/60">Total units in stock</div><div className="font-serif text-3xl font-bold text-emerald-950">{totalUnits}</div></div></div>
        </CardContent></Card>
        <Card className="border-amber-100"><CardContent className="p-5">
          <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-500/10 grid place-items-center"><TrendingDown className="w-5 h-5 text-amber-600"/></div>
          <div><div className="text-xs text-emerald-950/60">Low stock (≤5)</div><div className="font-serif text-3xl font-bold text-amber-700">{lowStock}</div></div></div>
        </CardContent></Card>
        <Card className="border-red-100"><CardContent className="p-5">
          <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-red-500/10 grid place-items-center"><AlertTriangle className="w-5 h-5 text-red-600"/></div>
          <div><div className="text-xs text-emerald-950/60">Out of stock</div><div className="font-serif text-3xl font-bold text-red-700">{outOfStock}</div></div></div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="stock">
        <TabsList className="grid grid-cols-2 w-full max-w-md">
          <TabsTrigger value="stock">Stock levels</TabsTrigger>
          <TabsTrigger value="purchases">Purchase log ({purchases.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="pt-4">
          <div className="relative mb-4 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-700"/>
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search product, SKU, size…" className="pl-9 bg-white"/>
          </div>
          <Card className="border-emerald-100"><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="bg-emerald-50/50">
                <TableHead>Product</TableHead><TableHead>Variant</TableHead><TableHead>SKU</TableHead><TableHead>Stock</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {loading && <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
                {!loading && rows.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-16 text-emerald-950/50">No inventory data.</TableCell></TableRow>}
                {rows.map((r, i) => {
                  const noStock = r.stock === null;
                  return (
                    <TableRow key={i}>
                      <TableCell><div className="flex items-center gap-2">{r.image && <div className="w-8 h-8 rounded-lg bg-emerald-100 bg-cover bg-center" style={{ backgroundImage: `url(${r.image})` }}/>}<span className="font-medium text-emerald-950">{r.productName}</span></div></TableCell>
                      <TableCell className="text-sm">{r.size}</TableCell>
                      <TableCell><code className="text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">{r.sku || '—'}</code></TableCell>
                      <TableCell>
                        {noStock ? <span className="text-emerald-950/40 text-xs italic">No variant</span> : (
                          <Badge className={r.stock === 0 ? 'bg-red-100 text-red-700' : r.stock <= 5 ? 'bg-amber-100 text-amber-800' : r.stock <= 20 ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'}>
                            {r.stock === 0 ? 'Out of stock' : `${r.stock} units`}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {!noStock && <Button size="sm" variant="outline" onClick={() => openAdd(r)} className="gap-1"><Plus className="w-3.5 h-3.5"/>Add stock</Button>}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="purchases" className="pt-4">
          <Card className="border-emerald-100"><CardContent className="p-0">
            <Table>
              <TableHeader><TableRow className="bg-emerald-50/50">
                <TableHead>When</TableHead><TableHead>Product</TableHead><TableHead>Qty</TableHead><TableHead>Cost</TableHead><TableHead>Supplier</TableHead><TableHead>Note</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {purchases.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-16 text-emerald-950/50"><Package className="w-10 h-10 mx-auto opacity-30 mb-2"/>No purchase entries yet.</TableCell></TableRow>}
                {purchases.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="text-xs text-emerald-950/70 whitespace-nowrap">{new Date(p.createdAt).toLocaleString()}</TableCell>
                    <TableCell><div className="font-medium text-emerald-950">{p.productName}</div><div className="text-xs text-emerald-950/60">{p.size}</div></TableCell>
                    <TableCell><Badge className="bg-emerald-100 text-emerald-800">+{p.qty}</Badge></TableCell>
                    <TableCell>{p.cost > 0 ? `₹${p.cost}` : '—'}</TableCell>
                    <TableCell className="text-sm">{p.supplier || '—'}</TableCell>
                    <TableCell className="text-xs text-emerald-950/60">{p.note || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        </TabsContent>
      </Tabs>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="font-serif text-2xl">Add stock</DialogTitle></DialogHeader>
          {target && <div className="space-y-4">
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
              <div className="font-medium text-emerald-950">{target.productName}</div>
              <div className="text-xs text-emerald-950/60">{target.size} · SKU {target.sku || '—'} · Current: <b>{target.stock}</b> units</div>
            </div>
            <div className="space-y-2"><Label>Quantity received</Label><Input type="number" required min={1} value={form.qty} onChange={e => setForm({ ...form, qty: e.target.value })} placeholder="120"/></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Cost per unit ₹ (optional)</Label><Input type="number" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })}/></div>
              <div className="space-y-2"><Label>Supplier (optional)</Label><Input value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} placeholder="Ratnagiri Farms"/></div>
            </div>
            <div className="space-y-2"><Label>Note (optional)</Label><Textarea rows={2} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="Batch #, quality check, etc."/></div>
          </div>}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={submit} disabled={saving || !form.qty || Number(form.qty) <= 0} className="bg-emerald-600 hover:bg-emerald-700 gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin"/>} Add {form.qty} units</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
