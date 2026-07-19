'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Download, Mail, Calendar } from 'lucide-react';

function toCsv(rows) {
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [keys.join(','), ...rows.map(r => keys.map(k => esc(r[k])).join(','))].join('\n');
}

export default function AdminSubscribers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/newsletter').then(r => r.json()).then(d => { setItems(d.items || []); setLoading(false); });
  }, []);

  const download = () => {
    const csv = toCsv(items);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `newsletter-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Badge className="mb-2 bg-sky-100 text-sky-800">Marketing</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Newsletter Subscribers</h1>
          <p className="text-emerald-950/60 mt-1">Everyone who signed up to hear from DUST™.</p>
        </div>
        <Button onClick={download} disabled={!items.length} variant="outline" className="gap-2"><Download className="w-4 h-4"/> Export CSV</Button>
      </div>

      <Card className="border-emerald-100">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-emerald-50/50">
                <TableHead>Email</TableHead>
                <TableHead>Subscribed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={2} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
              {!loading && items.length === 0 && <TableRow><TableCell colSpan={2} className="text-center py-16 text-emerald-950/50">No subscribers yet.</TableCell></TableRow>}
              {items.map((r, i) => (
                <TableRow key={r.id || i}>
                  <TableCell><span className="inline-flex items-center gap-2"><Mail className="w-4 h-4 text-emerald-600"/><a href={`mailto:${r.email}`} className="font-medium text-emerald-950 hover:underline">{r.email}</a></span></TableCell>
                  <TableCell className="text-sm text-emerald-950/70"><span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5"/>{new Date(r.createdAt).toLocaleString()}</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
