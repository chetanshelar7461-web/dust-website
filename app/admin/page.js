'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Mail, Send, TrendingUp, ArrowRight, MessageSquare } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, newsletter: 0, distributor: 0, contacts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats').then(r => r.json()).then(d => { setStats(d); setLoading(false); });
  }, []);

  const cards = [
    { title: 'Products',            value: stats.products,    icon: Package,      color: 'from-emerald-500 to-emerald-700', href: '/admin/products' },
    { title: 'Distributor Inquiries', value: stats.distributor, icon: Send,       color: 'from-amber-500 to-orange-600',   href: '/admin/distributor' },
    { title: 'Newsletter Subscribers', value: stats.newsletter, icon: Mail,       color: 'from-sky-500 to-blue-700',        href: '/admin/subscribers' },
    { title: 'Contact Messages',    value: stats.contacts,    icon: MessageSquare, color: 'from-fuchsia-500 to-purple-700',  href: '/admin/distributor' },
  ];

  return (
    <div>
      <div className="mb-8">
        <Badge className="mb-2 bg-emerald-100 text-emerald-800">Dashboard</Badge>
        <h1 className="font-serif text-4xl font-bold text-emerald-950">Welcome back</h1>
        <p className="text-emerald-950/60 mt-1">Here’s what’s happening with your DUST™ store today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(c => {
          const Icon = c.icon;
          return (
            <Link key={c.title} href={c.href}>
              <Card className="group border-emerald-100 hover:border-emerald-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 transition-all cursor-pointer overflow-hidden bg-white">
                <CardContent className="p-6 relative">
                  <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br ${c.color} opacity-10 group-hover:opacity-20 transition`} />
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.color} grid place-items-center text-white mb-4 shadow-lg`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-sm text-emerald-950/60">{c.title}</div>
                  <div className="font-serif text-4xl font-bold text-emerald-950 mt-1">{loading ? '—' : c.value}</div>
                  <div className="mt-3 flex items-center gap-1 text-xs text-emerald-700 group-hover:gap-2 transition-all">
                    View all <ArrowRight className="w-3 h-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 grid md:grid-cols-2 gap-6">
        <Card className="border-emerald-100">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <h2 className="font-serif text-2xl font-bold text-emerald-950">Quick actions</h2>
            </div>
            <div className="space-y-2">
              <Link href="/admin/products?new=1" className="flex items-center justify-between p-3 rounded-lg hover:bg-emerald-50 group">
                <span className="text-emerald-950">Add a new product</span>
                <ArrowRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-1 transition"/>
              </Link>
              <Link href="/admin/products" className="flex items-center justify-between p-3 rounded-lg hover:bg-emerald-50 group">
                <span className="text-emerald-950">Manage product catalog</span>
                <ArrowRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-1 transition"/>
              </Link>
              <Link href="/admin/distributor" className="flex items-center justify-between p-3 rounded-lg hover:bg-emerald-50 group">
                <span className="text-emerald-950">Review distributor applications</span>
                <ArrowRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-1 transition"/>
              </Link>
              <Link href="/admin/subscribers" className="flex items-center justify-between p-3 rounded-lg hover:bg-emerald-50 group">
                <span className="text-emerald-950">Export newsletter list to CSV</span>
                <ArrowRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-1 transition"/>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-gradient-to-br from-emerald-950 to-emerald-800 text-white">
          <CardContent className="p-6">
            <h2 className="font-serif text-2xl font-bold">Choice of Motherland</h2>
            <p className="text-emerald-100/80 text-sm mt-2">Every product you publish here appears instantly on the live site. Every inquiry you receive is one step closer to a nation of DUST™ sippers.</p>
            <div className="mt-6 pt-6 border-t border-emerald-700">
              <div className="text-xs text-emerald-200/70 uppercase tracking-widest">Live domain</div>
              <div className="font-serif text-lg mt-1">www.dustofficial.com</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
