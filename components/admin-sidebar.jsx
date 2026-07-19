'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Package, Mail, Send, LogOut, Leaf, Menu, X, ExternalLink, Wand2, FileText, ShoppingBag, Ticket, Users, Activity, MessageSquare, Warehouse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/inventory', label: 'Inventory', icon: Warehouse },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { href: '/admin/homepage', label: 'Homepage Builder', icon: Wand2 },
  { href: '/admin/pages', label: 'Pages', icon: FileText },
  { href: '/admin/distributor', label: 'Distributor Inquiries', icon: Send },
  { href: '/admin/subscribers', label: 'Newsletter', icon: Mail },
  { href: '/admin/users', label: 'Admin Users', icon: Users },
  { href: '/admin/audit', label: 'Audit Log', icon: Activity },
];

export function AdminSidebar({ email }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    toast.success('Signed out');
    router.push('/admin/login');
    router.refresh();
  };

  const Item = ({ href, label, Icon }) => {
    const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
    return (
      <Link href={href} onClick={() => setOpen(false)}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${active ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'text-emerald-950/70 hover:bg-emerald-100 hover:text-emerald-950'}`}>
        <Icon className="w-4 h-4" /> {label}
      </Link>
    );
  };

  return (
    <>
      <button className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-full bg-emerald-600 text-white grid place-items-center shadow-lg" onClick={() => setOpen(!open)}>
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>
      <aside className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-emerald-100 flex flex-col z-40 transition-transform ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="p-6 border-b border-emerald-100">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-lg shadow-emerald-500/30"><Leaf className="w-5 h-5 text-white" /></div>
            <div><div className="font-serif text-xl font-bold text-emerald-950">DUST™</div><div className="text-[10px] text-emerald-700 tracking-widest uppercase">Admin</div></div>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">{NAV.map(n => <Item key={n.href} href={n.href} label={n.label} Icon={n.icon} />)}</nav>
        <div className="p-4 border-t border-emerald-100 space-y-3">
          <Link href="/" target="_blank" className="flex items-center gap-2 text-xs text-emerald-700 hover:text-emerald-900"><ExternalLink className="w-3.5 h-3.5" /> View live site</Link>
          <div className="text-xs text-emerald-950/60 truncate">{email}</div>
          <Button onClick={logout} variant="outline" className="w-full justify-start gap-2 border-emerald-200 hover:bg-emerald-50"><LogOut className="w-4 h-4" /> Sign out</Button>
        </div>
      </aside>
      {open && <div className="lg:hidden fixed inset-0 bg-black/40 z-30" onClick={() => setOpen(false)} />}
    </>
  );
}
