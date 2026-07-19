'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2, ExternalLink, Loader2, Save, FileText } from 'lucide-react';

function slugify(s) { return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
const empty = () => ({ slug: '', title: '', tagline: '', body: '', seo: { title: '', description: '' }, order: 100 });

export default function AdminPages() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty());
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await fetch('/api/admin/pages'); const d = await r.json();
    setPages(d.pages || []); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(empty()); setOpen(true); };
  const openEdit = (p) => { setEditing(p.slug); setForm({ ...empty(), ...p, seo: { ...empty().seo, ...(p.seo || {}) } }); setOpen(true); };

  const save = async () => {
    setSaving(true);
    try {
      const body = { ...form, slug: form.slug || slugify(form.title) };
      const url = editing ? `/api/admin/pages/${editing}` : '/api/admin/pages';
      const res = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Save failed');
      toast.success(editing ? 'Page updated' : 'Page created');
      setOpen(false); load();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  const remove = async (slug) => {
    if (!confirm(`Delete /${slug}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/pages/${slug}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted'); load(); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <Badge className="mb-2 bg-emerald-100 text-emerald-800">Content</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Pages</h1>
          <p className="text-emerald-950/60 mt-1">Edit About, Contact, Privacy, Terms and more — each gets its own public URL.</p>
        </div>
        <Button onClick={openNew} className="bg-emerald-600 hover:bg-emerald-700 gap-2"><Plus className="w-4 h-4"/> New page</Button>
      </div>

      <Card className="border-emerald-100"><CardContent className="p-0">
        <Table>
          <TableHeader><TableRow className="bg-emerald-50/50">
            <TableHead>Title</TableHead><TableHead>URL</TableHead><TableHead>Tagline</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={4} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
            {!loading && pages.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-12 text-emerald-950/50">No pages yet.</TableCell></TableRow>}
            {pages.map(p => (
              <TableRow key={p.slug}>
                <TableCell><div className="flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-600"/><span className="font-medium text-emerald-950">{p.title}</span></div></TableCell>
                <TableCell><code className="text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded">/{p.slug}</code></TableCell>
                <TableCell className="text-sm text-emerald-950/70">{p.tagline || <span className="italic text-emerald-950/40">—</span>}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-1">
                    <a href={`/${p.slug}`} target="_blank" rel="noopener noreferrer" title="View live"><Button size="icon" variant="ghost"><ExternalLink className="w-4 h-4"/></Button></a>
                    <Button size="icon" variant="ghost" onClick={() => openEdit(p)}><Pencil className="w-4 h-4"/></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(p.slug)}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif text-2xl">{editing ? 'Edit page' : 'New page'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value, slug: editing ? form.slug : slugify(e.target.value) })} placeholder="About Us"/></div>
              <div className="space-y-2"><Label>URL slug</Label><Input value={form.slug} onChange={e => setForm({ ...form, slug: slugify(e.target.value) })} disabled={!!editing} placeholder="about"/></div>
            </div>
            <div className="space-y-2"><Label>Tagline (subtitle shown under title)</Label><Input value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })} placeholder="Choice of Motherland"/></div>
            <div className="space-y-2"><Label>Body content</Label><Textarea rows={14} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Write your content here. Blank lines create new paragraphs." className="font-mono text-sm"/></div>
            <div className="pt-4 border-t border-emerald-100">
              <h3 className="font-serif text-lg font-bold text-emerald-950 mb-3">SEO</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Meta title</Label><Input value={form.seo.title} onChange={e => setForm({ ...form, seo: { ...form.seo, title: e.target.value } })} placeholder="About DUST™ | Choice of Motherland"/></div>
                <div className="space-y-2"><Label>Meta description</Label><Input value={form.seo.description} onChange={e => setForm({ ...form, seo: { ...form.seo, description: e.target.value } })} placeholder="Learn the story behind India’s newest fruit-drink ritual."/></div>
              </div>
            </div>
            <div className="space-y-2"><Label>Sort order</Label><Input type="number" value={form.order} onChange={e => setForm({ ...form, order: e.target.value })} className="w-32"/></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !form.title} className="bg-emerald-600 hover:bg-emerald-700 gap-2"><Save className="w-4 h-4"/> {editing ? 'Save changes' : 'Create page'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
