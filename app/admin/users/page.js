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
import { Plus, Pencil, Trash2, User, Loader2, Shield } from 'lucide-react';

const ROLES = [
  { v: 'super_admin', label: 'Super Admin', desc: 'Full access + manage users' },
  { v: 'admin', label: 'Admin', desc: 'Full access except user management' },
  { v: 'manager', label: 'Manager', desc: 'Orders, inquiries, subscribers' },
  { v: 'content_editor', label: 'Content Editor', desc: 'Homepage, pages, blog' },
  { v: 'inventory_manager', label: 'Inventory Manager', desc: 'Products and stock' },
];
const ROLE_COLORS = { super_admin: 'bg-purple-100 text-purple-800', admin: 'bg-emerald-100 text-emerald-800', manager: 'bg-sky-100 text-sky-800', content_editor: 'bg-amber-100 text-amber-800', inventory_manager: 'bg-fuchsia-100 text-fuchsia-800' };

const empty = () => ({ email: '', name: '', role: 'admin', password: '', active: true });

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty());
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const [u, w] = await Promise.all([fetch('/api/admin/users').then(r => r.json()), fetch('/api/admin/me').then(r => r.json())]);
    setUsers(u.users || []); setMe(w.user); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(empty()); setOpen(true); };
  const openEdit = (u) => { setEditing(u.id); setForm({ email: u.email, name: u.name || '', role: u.role, password: '', active: u.active !== false }); setOpen(true); };

  const save = async () => {
    setSaving(true);
    try {
      const body = { ...form };
      if (editing && !body.password) delete body.password;
      const url = editing ? `/api/admin/users/${editing}` : '/api/admin/users';
      const res = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Save failed');
      toast.success(editing ? 'User updated' : 'User created');
      setOpen(false); load();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  const remove = async (id) => {
    if (!confirm('Delete this user? They will lose admin access immediately.')) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('User deleted'); load(); }
    else { const d = await res.json(); toast.error(d.error || 'Failed'); }
  };

  const isSuper = me?.role === 'super_admin';

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <Badge className="mb-2 bg-purple-100 text-purple-800">Security</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Admin Users</h1>
          <p className="text-emerald-950/60 mt-1">Add team members with role-based access to the admin console.</p>
        </div>
        {isSuper && <Button onClick={openNew} className="bg-emerald-600 hover:bg-emerald-700 gap-2"><Plus className="w-4 h-4"/> Invite user</Button>}
      </div>

      {!isSuper && <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900">You can view users but only <b>Super Admins</b> can add / edit / delete team members.</div>}

      <Card className="border-emerald-100"><CardContent className="p-0">
        <Table>
          <TableHeader><TableRow className="bg-emerald-50/50">
            <TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Last login</TableHead><TableHead>Logins</TableHead><TableHead>Active</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={6} className="text-center py-12"><Loader2 className="w-5 h-5 animate-spin inline"/></TableCell></TableRow>}
            {!loading && users.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-16 text-emerald-950/50">No admin users yet.</TableCell></TableRow>}
            {users.map(u => (
              <TableRow key={u.id}>
                <TableCell><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-emerald-100 grid place-items-center text-emerald-800 text-xs font-bold">{(u.name || u.email).slice(0,2).toUpperCase()}</div><div><div className="font-medium text-emerald-950">{u.name || u.email}</div><div className="text-xs text-emerald-950/60">{u.email}</div></div></div></TableCell>
                <TableCell><Badge className={ROLE_COLORS[u.role] || 'bg-slate-100'}><Shield className="w-3 h-3 mr-1"/>{ROLES.find(r => r.v === u.role)?.label || u.role}</Badge></TableCell>
                <TableCell className="text-sm text-emerald-950/70">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : <span className="italic">Never</span>}</TableCell>
                <TableCell className="text-sm">{u.loginCount || 0}</TableCell>
                <TableCell>{u.active !== false ? <Badge className="bg-emerald-100 text-emerald-800">Active</Badge> : <Badge className="bg-slate-200 text-slate-700">Disabled</Badge>}</TableCell>
                <TableCell className="text-right">{isSuper && (
                  <div className="inline-flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(u)}><Pencil className="w-4 h-4"/></Button>
                    {u.role !== 'super_admin' && <Button size="icon" variant="ghost" onClick={() => remove(u.id)}><Trash2 className="w-4 h-4 text-red-500"/></Button>}
                  </div>
                )}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="font-serif text-2xl">{editing ? 'Edit user' : 'Invite user'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Full name</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Riya Sharma"/></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} disabled={!!editing} placeholder="riya@dustofficial.com"/></div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={v => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent>{ROLES.map(r => <SelectItem key={r.v} value={r.v}><div><div className="font-medium">{r.label}</div><div className="text-xs text-emerald-950/60">{r.desc}</div></div></SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>{editing ? 'New password (leave blank to keep current)' : 'Password'}</Label><Input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••"/></div>
            <div className="flex items-center gap-3"><Switch checked={form.active} onCheckedChange={v => setForm({ ...form, active: v })}/><Label>Active</Label></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !form.email || (!editing && !form.password)} className="bg-emerald-600 hover:bg-emerald-700 gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin"/>} {editing ? 'Save' : 'Invite'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
