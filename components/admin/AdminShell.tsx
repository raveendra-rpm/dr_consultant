'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const navItems = [
  { href: '/admin/bookings', label: 'Bookings', icon: '🗓️' },
  { href: '/admin/health-tips', label: 'Health Tips', icon: '📝' },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  if (isLoginPage) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Fixed Sidebar */}
      <aside className="fixed left-0 top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 z-40">
        {/* Logo */}
        <div className="flex items-center gap-3 border-b border-slate-700/60 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-base font-bold text-white shadow">
            Dr
          </div>
          <div>
            <p className="text-sm font-bold text-white">Dr. Divya Admin</p>
            <p className="text-xs text-slate-400">Control Panel</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Management
          </p>
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${active
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-700/60 p-4">
          <Link
            href="/"
            target="_blank"
            className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <span>🌐</span> View Website
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-400 transition hover:bg-red-900/40 hover:text-red-400"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main content — offset by sidebar width */}
      <main className="ml-64 min-w-0 flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-5xl p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
