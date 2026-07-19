'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Download, Package, Eye } from 'lucide-react';

const STATUSES = [
  { v: 'new', label: 'New' },
  { v: 'confirmed', label: 'Confirmed' },
  { v: 'packed', label: 'Packed' },
  { v: 'shipped', label: 'Shipped' },
  { v: 'delivered', label: 'Delivered' },
  { v: 'cancelled', label: 'Cancelled' },
];
const COLORS = { new: 'bg-amber-100 text-amber-800', confirmed: 'bg-sky-100 text-sky-800', packed: 'bg-indigo-100 text-indigo-800', shipped: 'bg-purple-100 text-purple-800', delivered: 'bg-emerald-100 text-emerald-800', cancelled: 'bg-red-100 text-red-700' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState(null);

  const load = async () => { setLoading(true); const d = await (await fetch('/api/admin/orders')).json(); setOrders(d.orders || []); setLoading(false); };
  useEffect(() => { load(); }, []);

  const setStatus = async (orderId, status) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    if (res.ok) { toast.success('Status updated'); load(); }
  };

  const exportCsv = () => {
    if (!orders.length) return;
    const rows = orders.map(o => ({ orderNumber: o.orderNumber, status: o.status, total: o.total, items: o.items.length, name: o.customer?.name, phone: o.customer?.phone, city: o.shippingAddress?.city, createdAt: o.createdAt }));
    const keys = Object.keys(rows[0]);
    const csv = [keys.join(','), ...rows.map(r => keys.map(k => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `orders-${new Date().toISOString().slice(0,10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <Badge className="mb-2 bg-emerald-100 text-emerald-800">Sales</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Orders</h1>
          <p className="text-emerald-950/60 mt-1">Track and update every DUST™ order.</p>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={!orders.length} className="gap-2"><Download className="w-4 h-4"/> Export CSV</Button>
      </div>

      <Card className="border-emerald-100"><CardContent className="p-0">
        <Table>
          <TableHeader><TableRow className="bg-emerald-50/50">
            <TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Items</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Placed</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={7} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
            {!loading && orders.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-16 text-emerald-950/50">No orders yet.</TableCell></TableRow>}
            {orders.map(o => (
              <TableRow key={o.id}>
                <TableCell><div className="font-mono text-sm font-semibold text-emerald-800">#{o.orderNumber}</div><div className="text-xs text-emerald-950/50">{o.paymentMethod?.toUpperCase()}</div></TableCell>
                <TableCell><div className="font-medium text-emerald-950">{o.customer?.name}</div><div className="text-xs text-emerald-950/60">{o.customer?.phone} · {o.shippingAddress?.city}</div></TableCell>
                <TableCell><Badge className="bg-emerald-50 text-emerald-800">{o.items.length} item{o.items.length !== 1 ? 's' : ''}</Badge></TableCell>
                <TableCell className="font-bold text-emerald-950">₹{o.total}</TableCell>
                <TableCell>
                  <Select value={o.status} onValueChange={v => setStatus(o.id, v)}>
                    <SelectTrigger className={`w-[130px] h-8 text-xs font-medium border-0 ${COLORS[o.status] || 'bg-slate-100'}`}><SelectValue/></SelectTrigger>
                    <SelectContent>{STATUSES.map(s => <SelectItem key={s.v} value={s.v}>{s.label}</SelectItem>)}</SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-xs text-emerald-950/60">{new Date(o.createdAt).toLocaleString()}</TableCell>
                <TableCell className="text-right"><Button size="icon" variant="ghost" onClick={() => setView(o)}><Eye className="w-4 h-4"/></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={!!view} onOpenChange={o => !o && setView(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif text-2xl">Order #{view?.orderNumber}</DialogTitle></DialogHeader>
          {view && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><div className="text-emerald-950/60">Customer</div><div className="font-medium text-emerald-950">{view.customer?.name}</div><div>{view.customer?.email}</div><div>{view.customer?.phone}</div></div>
                <div><div className="text-emerald-950/60">Ship to</div><div className="font-medium text-emerald-950">{view.shippingAddress?.line1}</div><div>{view.shippingAddress?.city}, {view.shippingAddress?.state} - {view.shippingAddress?.pincode}</div>{view.shippingAddress?.notes && <div className="italic text-emerald-950/60 mt-1">Note: {view.shippingAddress.notes}</div>}</div>
              </div>
              <div className="rounded-xl border border-emerald-100 divide-y divide-emerald-100">
                {view.items.map((i, k) => (
                  <div key={k} className="flex justify-between p-3">
                    <div><div className="font-medium text-emerald-950">{i.name}</div><div className="text-xs text-emerald-950/60">{i.size} · Qty {i.qty}</div></div>
                    <div className="font-semibold text-emerald-950">₹{i.price * i.qty}</div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-bold text-emerald-950 text-lg pt-2 border-t border-emerald-100"><span>Total</span><span>₹{view.total}</span></div>
              <div className="flex justify-end"><Button variant="outline" onClick={() => window.print()} className="gap-2"><Package className="w-4 h-4"/> Print packing slip</Button></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
