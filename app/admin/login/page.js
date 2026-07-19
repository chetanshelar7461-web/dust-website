'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Leaf, Lock, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Login failed');
      toast.success('Welcome back');
      router.push('/admin');
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-emerald-50 via-white to-emerald-100 p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-lg shadow-emerald-500/30">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-serif text-3xl font-bold text-emerald-950">DUST™</div>
            <div className="text-xs text-emerald-700 tracking-widest uppercase">Admin Console</div>
          </div>
        </Link>
        <Card className="shadow-2xl border-emerald-100">
          <CardContent className="p-8">
            <div className="flex items-center gap-2 mb-6">
              <Lock className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-medium text-emerald-950/70">Secure sign-in</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-emerald-950">Sign in</h1>
            <p className="text-sm text-emerald-950/60 mt-1 mb-6">Manage products, orders, and inquiries.</p>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@dustofficial.com" className="h-11" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="h-11" />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 h-11 mt-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2"/> Signing in…</> : 'Sign in'}
              </Button>
            </form>
          </CardContent>
        </Card>
        <div className="mt-6 text-center text-xs text-emerald-950/50">
          Trouble signing in? Contact your DUST™ administrator.
        </div>
      </div>
    </div>
  );
}
