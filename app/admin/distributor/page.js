'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Download, Mail, Phone, MapPin, Calendar } from 'lucide-react';

function toCsv(rows) {
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [keys.join(','), ...rows.map(r => keys.map(k => esc(r[k])).join(','))].join('\n');
}

export default function AdminDistributor() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/distributor').then(r => r.json()).then(d => { setItems(d.items || []); setLoading(false); });
  }, []);

  const download = () => {
    const csv = toCsv(items);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `distributor-inquiries-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Badge className="mb-2 bg-amber-100 text-amber-800">Business</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Distributor Inquiries</h1>
          <p className="text-emerald-950/60 mt-1">Applications from businesses wanting to stock DUST™.</p>
        </div>
        <Button onClick={download} disabled={!items.length} variant="outline" className="gap-2"><Download className="w-4 h-4"/> Export CSV</Button>
      </div>

      <Card className="border-emerald-100">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-emerald-50/50">
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Business Type</TableHead>
                <TableHead>Received</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
              {!loading && items.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-16 text-emerald-950/50">No inquiries yet. When distributors submit the form on your site, they’ll show up here.</TableCell></TableRow>}
              {items.map((r, i) => (
                <TableRow key={r.id || i}>
                  <TableCell className="font-medium text-emerald-950">{r.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm text-emerald-950"><Mail className="w-3.5 h-3.5 text-emerald-600"/> <a href={`mailto:${r.email}`} className="hover:underline">{r.email}</a></div>
                    <div className="flex items-center gap-1.5 text-sm text-emerald-950/70 mt-1"><Phone className="w-3.5 h-3.5 text-emerald-600"/> <a href={`tel:${r.phone}`} className="hover:underline">{r.phone}</a></div>
                  </TableCell>
                  <TableCell><span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-emerald-600"/>{r.city}</span></TableCell>
                  <TableCell className="text-sm text-emerald-950/70">{r.businessType || '—'}</TableCell>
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
