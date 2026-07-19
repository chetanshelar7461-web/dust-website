import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDb } from '@/lib/mongo';
import { ensurePagesSeeded, DEFAULT_PAGES } from '@/lib/pages-seed';
import { Leaf, ArrowLeft } from 'lucide-react';

async function getPage(slug) {
  try {
    const db = await getDb();
    await ensurePagesSeeded(db);
    const p = await db.collection('site_pages').findOne({ slug }, { projection: { _id: 0 } });
    return p || DEFAULT_PAGES.find(x => x.slug === slug) || null;
  } catch {
    return DEFAULT_PAGES.find(x => x.slug === slug) || null;
  }
}

const RESERVED = new Set(['api', 'admin', 'products', 'robots.txt', 'sitemap.xml', '_next', 'favicon.ico']);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (RESERVED.has(slug)) return {};
  const page = await getPage(slug);
  if (!page) return {};
  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || page.tagline,
  };
}

export default async function DynamicPage({ params }) {
  const { slug } = await params;
  if (RESERVED.has(slug)) return notFound();
  const page = await getPage(slug);
  if (!page) return notFound();

  const paragraphs = String(page.body || '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean);

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50/40 via-white to-emerald-50/20">
      <header className="glass border-b border-emerald-100 sticky top-0 z-40">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-lg shadow-emerald-500/30">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-2xl font-bold text-emerald-950">DUST<span className="text-emerald-600">™</span></span>
          </Link>
          <Link href="/" className="text-sm text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4"/> Home</Link>
        </div>
      </header>

      <article className="container max-w-3xl py-20">
        {page.tagline && <div className="text-xs uppercase tracking-widest text-emerald-700 font-semibold mb-3">{page.tagline}</div>}
        <h1 className="font-serif text-5xl md:text-6xl font-bold text-emerald-950 leading-tight">{page.title}</h1>
        <div className="h-1 w-16 bg-emerald-600 rounded-full mt-6 mb-10"/>
        <div className="prose prose-emerald max-w-none space-y-5">
          {paragraphs.map((para, i) => (
            <p key={i} className="text-emerald-950/85 text-lg leading-relaxed whitespace-pre-line">{para}</p>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-emerald-100 flex justify-between items-center text-sm text-emerald-950/60">
          <Link href="/" className="hover:text-emerald-800">← Back to home</Link>
          <div>Last updated · DUST™</div>
        </div>
      </article>
    </main>
  );
}
