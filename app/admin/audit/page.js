'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Search, Activity, User as UserIcon } from 'lucide-react';

const ACTION_COLORS = { login: 'bg-emerald-100 text-emerald-800', logout: 'bg-slate-100 text-slate-700', 'user.create': 'bg-purple-100 text-purple-800', 'user.update': 'bg-purple-50 text-purple-700', 'user.delete': 'bg-red-100 text-red-700', 'product.create': 'bg-emerald-100 text-emerald-800', 'product.update': 'bg-amber-100 text-amber-800', 'product.delete': 'bg-red-100 text-red-700', 'order.update': 'bg-sky-100 text-sky-800', 'coupon.create': 'bg-fuchsia-100 text-fuchsia-800' };

export default function AuditLog() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  useEffect(() => { fetch('/api/admin/audit').then(r => r.json()).then(d => { setItems(d.items || []); setLoading(false); }); }, []);

  const filtered = items.filter(i => !q || i.action?.includes(q.toLowerCase()) || i.userEmail?.toLowerCase().includes(q.toLowerCase()) || (i.resourceId || '').toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="mb-6">
        <Badge className="mb-2 bg-purple-100 text-purple-800">Security</Badge>
        <h1 className="font-serif text-4xl font-bold text-emerald-950">Audit Log</h1>
        <p className="text-emerald-950/60 mt-1">Every important change in your DUST™ admin — who, what, when.</p>
      </div>

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-700"/>
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search action, email, resource…" className="pl-9 bg-white"/>
      </div>

      <Card className="border-emerald-100"><CardContent className="p-0">
        <Table>
          <TableHeader><TableRow className="bg-emerald-50/50">
            <TableHead>When</TableHead><TableHead>Who</TableHead><TableHead>Action</TableHead><TableHead>Resource</TableHead><TableHead>Details</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
            {!loading && filtered.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-16 text-emerald-950/50"><Activity className="w-10 h-10 mx-auto opacity-30 mb-2"/>No activity yet.</TableCell></TableRow>}
            {filtered.map((r, i) => (
              <TableRow key={r.id || i}>
                <TableCell className="text-xs text-emerald-950/70 whitespace-nowrap">{new Date(r.createdAt).toLocaleString()}</TableCell>
                <TableCell><div className="flex items-center gap-2 text-sm"><UserIcon className="w-4 h-4 text-emerald-700"/>{r.userEmail}</div></TableCell>
                <TableCell><Badge className={ACTION_COLORS[r.action] || 'bg-slate-100 text-slate-700'}>{r.action}</Badge></TableCell>
                <TableCell className="text-sm text-emerald-950/70">{r.resource || '—'}{r.resourceId && <div className="text-xs opacity-60 font-mono">{r.resourceId}</div>}</TableCell>
                <TableCell className="text-xs text-emerald-950/60 max-w-[300px] truncate">{r.meta ? JSON.stringify(r.meta) : ''}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
