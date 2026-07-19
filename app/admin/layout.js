'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin-sidebar';
import { Leaf, Loader2 } from 'lucide-react';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  const isLogin = pathname === '/admin/login';

  useEffect(() => {
    let mounted = true;
    fetch('/api/admin/me').then(r => r.json()).then(d => {
      if (!mounted) return;
      if (d?.user) {
        setUser(d.user);
        if (isLogin) router.replace('/admin');
      } else {
        setUser(null);
        if (!isLogin) router.replace('/admin/login');
      }
      setChecking(false);
    }).catch(() => setChecking(false));
    return () => { mounted = false; };
  }, [pathname]);

  if (isLogin) return <>{children}</>;

  if (checking || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-gradient-to-br from-emerald-50 via-white to-emerald-100">
        <div className="flex flex-col items-center gap-3 text-emerald-800">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-lg">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <Loader2 className="w-5 h-5 animate-spin" />
          <div className="text-sm">Loading admin console…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-50/30 flex">
      <AdminSidebar email={user.email} />
      <div className="flex-1 lg:ml-64">
        <div className="px-6 lg:px-10 py-8 max-w-7xl">{children}</div>
      </div>
    </div>
  );
}
