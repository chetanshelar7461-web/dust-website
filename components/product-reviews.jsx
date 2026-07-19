'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, Loader2, ShieldCheck } from 'lucide-react';

function Stars({ value, onChange, size = 5, readOnly = false }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(n => (
        <button key={n} type="button" disabled={readOnly}
          onClick={() => onChange && onChange(n)}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => !readOnly && setHover(0)}
          className={readOnly ? '' : 'cursor-pointer'}>
          <Star className={`w-${size} h-${size} transition ${n <= (hover || value) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}/>
        </button>
      ))}
    </div>
  );
}

export function ProductReviews({ productId, productName }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', rating: 5, title: '', comment: '' });

  const load = async () => { setLoading(true); const d = await (await fetch(`/api/reviews?productId=${productId}`)).json(); setReviews(d.reviews || []); setLoading(false); };
  useEffect(() => { load(); }, [productId]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, productId }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed');
      toast.success('Review submitted — we\u2019ll publish it once approved.');
      setForm({ name: '', email: '', rating: 5, title: '', comment: '' });
      setShowForm(false); load();
    } catch (err) { toast.error(err.message); }
    setSubmitting(false);
  };

  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;
  const dist = [5,4,3,2,1].map(n => ({ n, count: reviews.filter(r => r.rating === n).length }));

  return (
    <div className="mt-16 pt-12 border-t border-emerald-100 dark:border-emerald-800">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
        <div>
          <h3 className="font-serif text-3xl md:text-4xl font-bold text-emerald-950 dark:text-emerald-50">Customer reviews</h3>
          {reviews.length > 0 ? (
            <div className="flex items-center gap-3 mt-2">
              <Stars value={Math.round(avg)} readOnly/>
              <span className="text-emerald-950/70 dark:text-emerald-300/70 text-sm">{avg.toFixed(1)} · {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
            </div>
          ) : <p className="text-emerald-950/60 dark:text-emerald-300/60 text-sm mt-1">Be the first to review this product.</p>}
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-emerald-600 hover:bg-emerald-700">{showForm ? 'Cancel' : 'Write a review'}</Button>
      </div>

      {showForm && (
        <Card className="border-emerald-200 mb-8"><CardContent className="p-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1"><Label>Your name</Label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></div>
              <div className="space-y-1"><Label>Email (not shown publicly)</Label><Input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></div>
            </div>
            <div className="space-y-1"><Label>Rating</Label><Stars value={form.rating} onChange={v => setForm({ ...form, rating: v })} size={7}/></div>
            <div className="space-y-1"><Label>Review title (optional)</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Sums up my experience in one line"/></div>
            <div className="space-y-1"><Label>Your review</Label><Textarea required rows={4} value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} placeholder={`Tell us about your DUST™ ${productName} experience…`}/></div>
            <Button type="submit" disabled={submitting} className="bg-emerald-600 hover:bg-emerald-700">{submitting ? <><Loader2 className="w-4 h-4 animate-spin mr-2"/>Submitting…</> : 'Submit review'}</Button>
          </form>
        </CardContent></Card>
      )}

      {reviews.length > 0 && (
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-1 p-6 rounded-2xl bg-emerald-50/50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800">
            <div className="font-serif text-5xl font-bold text-emerald-950 dark:text-emerald-50">{avg.toFixed(1)}</div>
            <Stars value={Math.round(avg)} readOnly/>
            <div className="text-sm text-emerald-950/70 dark:text-emerald-300/70 mt-2">{reviews.length} verified review{reviews.length !== 1 ? 's' : ''}</div>
            <div className="mt-4 space-y-1.5">
              {dist.map(d => (
                <div key={d.n} className="flex items-center gap-2 text-xs">
                  <span className="w-4 text-emerald-950/70 dark:text-emerald-300/70">{d.n}</span><Star className="w-3 h-3 fill-amber-400 text-amber-400"/>
                  <div className="flex-1 h-2 rounded-full bg-emerald-100 dark:bg-emerald-800 overflow-hidden"><div className="h-full bg-amber-400" style={{ width: `${reviews.length ? (d.count / reviews.length) * 100 : 0}%` }}/></div>
                  <span className="w-6 text-right text-emerald-950/60 dark:text-emerald-300/60">{d.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="md:col-span-2 space-y-4">
            {loading && <div className="text-center py-10"><Loader2 className="w-5 h-5 animate-spin inline text-emerald-600"/></div>}
            {reviews.map(r => (
              <div key={r.id} className="p-5 rounded-2xl border border-emerald-100 dark:border-emerald-800 bg-white dark:bg-emerald-900/20">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="font-semibold text-emerald-950 dark:text-emerald-50">{r.name}</div>
                      {r.verified && <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 dark:text-emerald-300"><ShieldCheck className="w-3 h-3"/>Verified</span>}
                    </div>
                    <div className="text-xs text-emerald-950/60 dark:text-emerald-300/60">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                  <Stars value={r.rating} readOnly/>
                </div>
                {r.title && <div className="font-medium text-emerald-950 dark:text-emerald-50 mt-2">{r.title}</div>}
                <p className="text-sm text-emerald-950/80 dark:text-emerald-200/80 mt-1 leading-relaxed">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
