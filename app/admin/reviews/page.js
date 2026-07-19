'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Star, Check, X, Trash2, MessageSquare, ExternalLink } from 'lucide-react';

const STATUS_COLORS = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-emerald-100 text-emerald-800', rejected: 'bg-red-100 text-red-700' };

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => { setLoading(true); const d = await (await fetch('/api/admin/reviews')).json(); setReviews(d.reviews || []); setLoading(false); };
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    const res = await fetch(`/api/admin/reviews/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    if (res.ok) { toast.success('Review updated'); load(); }
  };
  const remove = async (id) => {
    if (!confirm('Delete this review permanently?')) return;
    const res = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted'); load(); }
  };

  const filtered = filter === 'all' ? reviews : reviews.filter(r => r.status === filter);
  const counts = { pending: reviews.filter(r => r.status === 'pending').length, approved: reviews.filter(r => r.status === 'approved').length, rejected: reviews.filter(r => r.status === 'rejected').length };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <Badge className="mb-2 bg-amber-100 text-amber-800">Community</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Reviews</h1>
          <p className="text-emerald-950/60 mt-1">Moderate customer reviews. Approved ones appear on the live product page.</p>
        </div>
        <div className="flex gap-2 text-sm">
          <div className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800">Pending: <b>{counts.pending}</b></div>
          <div className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800">Approved: <b>{counts.approved}</b></div>
          <div className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700">Rejected: <b>{counts.rejected}</b></div>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {['all', 'pending', 'approved', 'rejected'].map(k => (
          <button key={k} onClick={() => setFilter(k)} className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${filter === k ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'}`}>{k}</button>
        ))}
      </div>

      <Card className="border-emerald-100"><CardContent className="p-0">
        <Table>
          <TableHeader><TableRow className="bg-emerald-50/50">
            <TableHead>Reviewer</TableHead><TableHead>Product</TableHead><TableHead>Rating</TableHead><TableHead>Review</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={7} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
            {!loading && filtered.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-16 text-emerald-950/50"><MessageSquare className="w-10 h-10 mx-auto opacity-30 mb-2"/>No reviews.</TableCell></TableRow>}
            {filtered.map(r => (
              <TableRow key={r.id}>
                <TableCell><div className="font-medium text-emerald-950">{r.name}</div><div className="text-xs text-emerald-950/60">{r.email}</div></TableCell>
                <TableCell><a href={`/products/${r.productId}`} target="_blank" className="text-emerald-800 hover:underline text-sm inline-flex items-center gap-1">{r.productId}<ExternalLink className="w-3 h-3"/></a></TableCell>
                <TableCell><div className="flex">{[1,2,3,4,5].map(n => <Star key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}/>)}</div></TableCell>
                <TableCell className="max-w-[280px]"><div className="font-medium text-emerald-950 text-sm">{r.title || '—'}</div><div className="text-xs text-emerald-950/70 line-clamp-2">{r.comment}</div></TableCell>
                <TableCell><Badge className={STATUS_COLORS[r.status]}>{r.status}</Badge></TableCell>
                <TableCell className="text-xs text-emerald-950/60">{new Date(r.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-1">
                    {r.status !== 'approved' && <Button size="icon" variant="ghost" onClick={() => setStatus(r.id, 'approved')} title="Approve"><Check className="w-4 h-4 text-emerald-600"/></Button>}
                    {r.status !== 'rejected' && <Button size="icon" variant="ghost" onClick={() => setStatus(r.id, 'rejected')} title="Reject"><X className="w-4 h-4 text-red-500"/></Button>}
                    <Button size="icon" variant="ghost" onClick={() => remove(r.id)}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
