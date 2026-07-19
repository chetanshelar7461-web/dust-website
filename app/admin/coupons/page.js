'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2, Ticket, Loader2, Copy } from 'lucide-react';

const TYPES = [
  { v: 'percentage',    label: 'Percentage off (%)' },
  { v: 'fixed',         label: 'Fixed amount off (₹)' },
  { v: 'free_shipping', label: 'Free shipping' },
];

const empty = () => ({ code: '', type: 'percentage', value: 10, minOrder: 0, maxDiscount: 0, expiresAt: '', usageLimit: 0, active: true, description: '' });

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty());
  const [saving, setSaving] = useState(false);

  const load = async () => { setLoading(true); const d = await (await fetch('/api/admin/coupons')).json(); setCoupons(d.coupons || []); setLoading(false); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(empty()); setOpen(true); };
  const openEdit = (c) => { setEditing(c.id); setForm({ ...empty(), ...c, expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : '' }); setOpen(true); };

  const save = async () => {
    setSaving(true);
    try {
      const body = { ...form, code: form.code.trim().toUpperCase(), value: Number(form.value), minOrder: Number(form.minOrder), maxDiscount: Number(form.maxDiscount), usageLimit: Number(form.usageLimit), expiresAt: form.expiresAt || null };
      const url = editing ? `/api/admin/coupons/${editing}` : '/api/admin/coupons';
      const res = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Save failed');
      toast.success(editing ? 'Coupon updated' : 'Coupon created');
      setOpen(false); load();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  const remove = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    const res = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted'); load(); }
  };

  const toggle = async (c) => {
    const res = await fetch(`/api/admin/coupons/${c.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !c.active }) });
    if (res.ok) load();
  };

  const copy = (code) => { navigator.clipboard.writeText(code); toast.success(`Copied ${code}`); };

  const typeLabel = (t) => TYPES.find(x => x.v === t)?.label || t;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <Badge className="mb-2 bg-emerald-100 text-emerald-800">Marketing</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Coupons</h1>
          <p className="text-emerald-950/60 mt-1">Give customers discounts, free shipping and promo codes.</p>
        </div>
        <Button onClick={openNew} className="bg-emerald-600 hover:bg-emerald-700 gap-2"><Plus className="w-4 h-4"/> New coupon</Button>
      </div>

      <Card className="border-emerald-100"><CardContent className="p-0">
        <Table>
          <TableHeader><TableRow className="bg-emerald-50/50">
            <TableHead>Code</TableHead><TableHead>Type</TableHead><TableHead>Value</TableHead><TableHead>Min order</TableHead><TableHead>Usage</TableHead><TableHead>Expires</TableHead><TableHead>Active</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={8} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
            {!loading && coupons.length === 0 && <TableRow><TableCell colSpan={8} className="text-center py-16 text-emerald-950/50"><Ticket className="w-10 h-10 mx-auto opacity-30 mb-2"/>No coupons yet. Create your first promo!</TableCell></TableRow>}
            {coupons.map(c => (
              <TableRow key={c.id}>
                <TableCell>
                  <button onClick={() => copy(c.code)} className="font-mono font-semibold text-emerald-800 bg-emerald-50 px-2 py-1 rounded hover:bg-emerald-100 inline-flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5"/>{c.code}<Copy className="w-3 h-3 opacity-60"/>
                  </button>
                  {c.description && <div className="text-xs text-emerald-950/60 mt-1">{c.description}</div>}
                </TableCell>
                <TableCell className="text-sm">{typeLabel(c.type)}</TableCell>
                <TableCell className="font-semibold">{c.type === 'free_shipping' ? 'FREE ship' : c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}{c.type === 'percentage' && c.maxDiscount > 0 && <div className="text-xs text-emerald-950/50">max ₹{c.maxDiscount}</div>}</TableCell>
                <TableCell>{c.minOrder > 0 ? `₹${c.minOrder}` : '—'}</TableCell>
                <TableCell><span className="text-sm">{c.usageCount || 0}{c.usageLimit > 0 ? ` / ${c.usageLimit}` : ''}</span></TableCell>
                <TableCell className="text-sm text-emerald-950/70">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : 'Never'}</TableCell>
                <TableCell><Switch checked={c.active} onCheckedChange={() => toggle(c)}/></TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(c)}><Pencil className="w-4 h-4"/></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(c.id)}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif text-2xl">{editing ? 'Edit coupon' : 'New coupon'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Coupon code</Label><Input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="DUST10" className="font-mono uppercase"/></div>
              <div className="space-y-2"><Label>Discount type</Label>
                <Select value={form.type} onValueChange={v => setForm({ ...form, type: v, value: v === 'free_shipping' ? 0 : form.value })}>
                  <SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent>{TYPES.map(t => <SelectItem key={t.v} value={t.v}>{t.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            {form.type !== 'free_shipping' && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>{form.type === 'percentage' ? 'Percentage %' : 'Amount ₹'}</Label><Input type="number" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })}/></div>
                {form.type === 'percentage' && <div className="space-y-2"><Label>Max discount cap ₹ (0 = no cap)</Label><Input type="number" value={form.maxDiscount} onChange={e => setForm({ ...form, maxDiscount: e.target.value })}/></div>}
              </div>
            )}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Minimum order ₹</Label><Input type="number" value={form.minOrder} onChange={e => setForm({ ...form, minOrder: e.target.value })}/></div>
              <div className="space-y-2"><Label>Usage limit (0 = unlimited)</Label><Input type="number" value={form.usageLimit} onChange={e => setForm({ ...form, usageLimit: e.target.value })}/></div>
              <div className="space-y-2"><Label>Expires on</Label><Input type="date" value={form.expiresAt} onChange={e => setForm({ ...form, expiresAt: e.target.value })}/></div>
            </div>
            <div className="space-y-2"><Label>Description (optional, shown internally)</Label><Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Diwali launch promo"/></div>
            <div className="flex items-center gap-3 pt-2"><Switch checked={form.active} onCheckedChange={v => setForm({ ...form, active: v })}/><Label className="cursor-pointer">Active (customers can use this coupon)</Label></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !form.code} className="bg-emerald-600 hover:bg-emerald-700 gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin"/>} {editing ? 'Save' : 'Create coupon'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
