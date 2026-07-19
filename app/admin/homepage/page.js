'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Loader2, Save, RotateCcw, ExternalLink, Plus, Trash2, Star } from 'lucide-react';

export default function HomepageEditor() {
  const [content, setContent] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const r = await fetch('/api/admin/site-content');
    const d = await r.json();
    setContent(d.content);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/site-content', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Save failed');
      setContent(d.content);
      toast.success('Homepage saved — refresh the live site to see changes');
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  };

  const resetAll = async () => {
    if (!confirm('Reset ALL homepage content to defaults? Your edits will be lost.')) return;
    const res = await fetch('/api/admin/site-content/reset', { method: 'POST' });
    const d = await res.json();
    setContent(d.content);
    toast.success('Homepage reset');
  };

  if (!content) return <div className="py-24 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-600"/></div>;

  const patch = (section, next) => setContent({ ...content, [section]: { ...content[section], ...next } });
  const patchArray = (section, arr) => setContent({ ...content, [section]: arr });

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div>
          <Badge className="mb-2 bg-emerald-100 text-emerald-800">Content</Badge>
          <h1 className="font-serif text-4xl font-bold text-emerald-950">Homepage Builder</h1>
          <p className="text-emerald-950/60 mt-1">Edit hero, story, testimonials, Instagram feed, and footer — no code.</p>
        </div>
        <div className="flex gap-2">
          <a href="/" target="_blank"><Button variant="outline" className="gap-2"><ExternalLink className="w-4 h-4"/> View live</Button></a>
          <Button variant="outline" onClick={resetAll} className="gap-2 text-red-600 border-red-200 hover:bg-red-50"><RotateCcw className="w-4 h-4"/> Reset to defaults</Button>
          <Button onClick={save} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 gap-2">
            {saving ? <><Loader2 className="w-4 h-4 animate-spin"/> Saving…</> : <><Save className="w-4 h-4"/> Save all</>}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="hero">
        <TabsList className="grid grid-cols-6 w-full">
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="story">Story</TabsTrigger>
          <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
          <TabsTrigger value="instagram">Instagram</TabsTrigger>
          <TabsTrigger value="newsletter">Newsletter</TabsTrigger>
          <TabsTrigger value="footer">Footer & WA</TabsTrigger>
        </TabsList>

        <TabsContent value="hero" className="pt-6">
          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Badge (small pill above title)</Label><Input value={content.hero.badge} onChange={e => patch('hero', { badge: e.target.value })}/></div>
              <div/>
              <div className="space-y-2"><Label>Title line 1</Label><Input value={content.hero.titleLine1} onChange={e => patch('hero', { titleLine1: e.target.value })}/></div>
              <div className="space-y-2"><Label>Title line 2 (highlighted)</Label><Input value={content.hero.titleLine2} onChange={e => patch('hero', { titleLine2: e.target.value })}/></div>
              <div className="space-y-2 md:col-span-2"><Label>Tagline (italic subline)</Label><Input value={content.hero.tagline} onChange={e => patch('hero', { tagline: e.target.value })}/></div>
              <div className="space-y-2 md:col-span-2"><Label>Description paragraph</Label><Textarea rows={3} value={content.hero.description} onChange={e => patch('hero', { description: e.target.value })}/></div>
              <div className="space-y-2"><Label>CTA — Shop button label</Label><Input value={content.hero.ctaShop} onChange={e => patch('hero', { ctaShop: e.target.value })}/></div>
              <div className="space-y-2"><Label>CTA — Distributor button label</Label><Input value={content.hero.ctaDist} onChange={e => patch('hero', { ctaDist: e.target.value })}/></div>
              <div className="space-y-2"><Label>CTA — Explore link label</Label><Input value={content.hero.ctaExplore} onChange={e => patch('hero', { ctaExplore: e.target.value })}/></div>
              <div className="space-y-2"><Label>Stat count (e.g. 12,000+)</Label><Input value={content.hero.statCount} onChange={e => patch('hero', { statCount: e.target.value })}/></div>
              <div className="space-y-2 md:col-span-2"><Label>Stat label</Label><Input value={content.hero.statLabel} onChange={e => patch('hero', { statLabel: e.target.value })}/></div>
              <div className="space-y-2 md:col-span-2"><Label>Background video URL (.mp4)</Label><Input value={content.hero.videoUrl} onChange={e => patch('hero', { videoUrl: e.target.value })} placeholder="https://.../hero.mp4"/></div>
              <div className="space-y-2 md:col-span-2"><Label>Background image URL (fallback / poster)</Label><Input value={content.hero.imageUrl} onChange={e => patch('hero', { imageUrl: e.target.value })}/></div>
              <div className="space-y-2"><Label>Right-card mini label (small caps)</Label><Input value={content.hero.cardLabel} onChange={e => patch('hero', { cardLabel: e.target.value })}/></div>
              <div className="space-y-2"><Label>Right-card headline</Label><Input value={content.hero.cardTitle} onChange={e => patch('hero', { cardTitle: e.target.value })}/></div>
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="story" className="pt-6">
          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Section badge</Label><Input value={content.story.badge} onChange={e => patch('story', { badge: e.target.value })}/></div>
              <div/>
              <div className="space-y-2"><Label>Title line 1</Label><Input value={content.story.titleLine1} onChange={e => patch('story', { titleLine1: e.target.value })}/></div>
              <div className="space-y-2"><Label>Title line 2 (highlighted)</Label><Input value={content.story.titleLine2} onChange={e => patch('story', { titleLine2: e.target.value })}/></div>
              <div className="space-y-2 md:col-span-2"><Label>Description</Label><Textarea rows={4} value={content.story.description} onChange={e => patch('story', { description: e.target.value })}/></div>
              <div className="space-y-2 md:col-span-2"><Label>Background image URL</Label><Input value={content.story.imageUrl} onChange={e => patch('story', { imageUrl: e.target.value })}/></div>
            </div>
            <div className="pt-4">
              <Label className="text-emerald-950/70">Stats (3 highlighted numbers)</Label>
              <div className="grid md:grid-cols-3 gap-3 mt-2">
                {content.story.stats.map((s, i) => (
                  <div key={i} className="p-3 rounded-xl border border-emerald-100 space-y-2 bg-emerald-50/30">
                    <Input value={s.k} onChange={e => { const stats = [...content.story.stats]; stats[i] = { ...stats[i], k: e.target.value }; patch('story', { stats }); }} placeholder="120+"/>
                    <Input value={s.v} onChange={e => { const stats = [...content.story.stats]; stats[i] = { ...stats[i], v: e.target.value }; patch('story', { stats }); }} placeholder="Partner Farmers"/>
                  </div>
                ))}
              </div>
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="testimonials" className="pt-6">
          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4">
            {content.testimonials.map((t, i) => (
              <div key={i} className="p-4 rounded-xl border border-emerald-100 grid md:grid-cols-2 gap-3 bg-emerald-50/30 relative">
                <div className="space-y-2"><Label>Name</Label><Input value={t.name} onChange={e => { const arr = [...content.testimonials]; arr[i] = { ...arr[i], name: e.target.value }; patchArray('testimonials', arr); }}/></div>
                <div className="space-y-2"><Label>Role / Location</Label><Input value={t.role} onChange={e => { const arr = [...content.testimonials]; arr[i] = { ...arr[i], role: e.target.value }; patchArray('testimonials', arr); }}/></div>
                <div className="space-y-2 md:col-span-2"><Label>Quote</Label><Textarea rows={2} value={t.quote} onChange={e => { const arr = [...content.testimonials]; arr[i] = { ...arr[i], quote: e.target.value }; patchArray('testimonials', arr); }}/></div>
                <div className="space-y-2">
                  <Label>Rating (1–5)</Label>
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map(n => (
                      <button key={n} type="button" onClick={() => { const arr = [...content.testimonials]; arr[i] = { ...arr[i], rating: n }; patchArray('testimonials', arr); }}>
                        <Star className={`w-6 h-6 ${n <= t.rating ? 'fill-amber-400 text-amber-400' : 'text-emerald-200'}`}/>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="absolute top-3 right-3"><Button size="icon" variant="ghost" onClick={() => patchArray('testimonials', content.testimonials.filter((_, idx) => idx !== i))}><Trash2 className="w-4 h-4 text-red-500"/></Button></div>
              </div>
            ))}
            <Button variant="outline" onClick={() => patchArray('testimonials', [...content.testimonials, { name: '', role: '', quote: '', rating: 5 }])} className="gap-2"><Plus className="w-4 h-4"/> Add testimonial</Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="instagram" className="pt-6">
          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4">
            <div className="space-y-2 max-w-md"><Label>Instagram handle (shown as heading)</Label><Input value={content.instagramHandle} onChange={e => setContent({ ...content, instagramHandle: e.target.value })} placeholder="@dust.motherland"/></div>
            <div className="grid md:grid-cols-2 gap-3">
              {content.instagram.map((p, i) => (
                <div key={i} className="p-3 rounded-xl border border-emerald-100 flex gap-3 items-start bg-emerald-50/30">
                  <div className="w-20 h-20 rounded-lg bg-cover bg-center shrink-0 bg-emerald-100" style={{ backgroundImage: `url(${p.img})` }}/>
                  <div className="flex-1 space-y-2">
                    <Input value={p.img} onChange={e => { const arr = [...content.instagram]; arr[i] = { ...arr[i], img: e.target.value }; patchArray('instagram', arr); }} placeholder="Image URL"/>
                    <div className="grid grid-cols-2 gap-2">
                      <Input value={p.caption} onChange={e => { const arr = [...content.instagram]; arr[i] = { ...arr[i], caption: e.target.value }; patchArray('instagram', arr); }} placeholder="Caption"/>
                      <Input value={p.likes} onChange={e => { const arr = [...content.instagram]; arr[i] = { ...arr[i], likes: e.target.value }; patchArray('instagram', arr); }} placeholder="Likes (4.2k)"/>
                    </div>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => patchArray('instagram', content.instagram.filter((_, idx) => idx !== i))}><Trash2 className="w-4 h-4 text-red-500"/></Button>
                </div>
              ))}
            </div>
            <Button variant="outline" onClick={() => patchArray('instagram', [...content.instagram, { img: '', caption: '', likes: '0' }])} className="gap-2"><Plus className="w-4 h-4"/> Add post</Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="newsletter" className="pt-6">
          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4 max-w-2xl">
            <div className="space-y-2"><Label>Section title</Label><Input value={content.newsletter.title} onChange={e => patch('newsletter', { title: e.target.value })}/></div>
            <div className="space-y-2"><Label>Description</Label><Textarea rows={2} value={content.newsletter.description} onChange={e => patch('newsletter', { description: e.target.value })}/></div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="footer" className="pt-6 space-y-6">
          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4">
            <h3 className="font-serif text-xl font-bold text-emerald-950">Footer</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2"><Label>Tagline (under logo)</Label><Textarea rows={2} value={content.footer.tagline} onChange={e => patch('footer', { tagline: e.target.value })}/></div>
              <div className="space-y-2"><Label>Domain (shown as link)</Label><Input value={content.footer.domain} onChange={e => patch('footer', { domain: e.target.value })}/></div>
              <div/>
              <div className="space-y-2"><Label>Instagram URL</Label><Input value={content.footer.instagram} onChange={e => patch('footer', { instagram: e.target.value })}/></div>
              <div className="space-y-2"><Label>Twitter / X URL</Label><Input value={content.footer.twitter} onChange={e => patch('footer', { twitter: e.target.value })}/></div>
              <div className="space-y-2"><Label>Facebook URL</Label><Input value={content.footer.facebook} onChange={e => patch('footer', { facebook: e.target.value })}/></div>
              <div className="space-y-2"><Label>YouTube URL</Label><Input value={content.footer.youtube} onChange={e => patch('footer', { youtube: e.target.value })}/></div>
            </div>
          </CardContent></Card>
          <Card className="border-emerald-100"><CardContent className="p-6 space-y-4 max-w-2xl">
            <h3 className="font-serif text-xl font-bold text-emerald-950">WhatsApp chat</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>WhatsApp number (with country code)</Label><Input value={content.whatsapp.number} onChange={e => patch('whatsapp', { number: e.target.value })} placeholder="919999999999"/></div>
              <div className="space-y-2"><Label>Default message</Label><Input value={content.whatsapp.message} onChange={e => patch('whatsapp', { message: e.target.value })}/></div>
            </div>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
