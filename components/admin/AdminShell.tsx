'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const navItems = [
  { href: '/admin/bookings', label: 'Bookings', icon: 'fas fa-calendar-check' },
  { href: '/admin/health-tips', label: 'Blog', icon: 'fas fa-file-lines' },
  { href: '/admin/instagram', label: 'Instagram', icon: 'fab fa-instagram' },
  { href: '/admin/media', label: 'Hero & Video', icon: 'fas fa-photo-film' },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';
  const isEditorialPage =
    pathname === '/admin/health-tips/new' ||
    /^\/admin\/health-tips\/[^/]+\/edit$/.test(pathname ?? '');

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  if (isLoginPage) {
    return <div className="min-h-screen bg-slate-50">{children}</div>;
  }

  if (isEditorialPage) {
    return <div className="admin-editorial-shell min-h-screen">{children}</div>;
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link href="/admin/bookings" className="admin-brand">
          <span className="admin-brand-mark" aria-hidden="true">DS</span>
          <span>Dr. Divya Singh<small>Admin Panel</small></span>
        </Link>

        <nav className="admin-navigation" aria-label="Admin navigation">
          {navItems.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className="admin-sidebar-link"
              aria-current={pathname === href || pathname?.startsWith(`${href}/`) ? 'page' : undefined}
            >
              <i className={icon} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-actions">
          <Link href="/" target="_blank" rel="noopener noreferrer" className="admin-sidebar-link">
            <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" /> View Website
          </Link>
          <button type="button" onClick={handleLogout} className="admin-sidebar-link">
            <i className="fas fa-arrow-right-from-bracket" aria-hidden="true" /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-main-content">{children}</div>
      </main>
    </div>
  );
}
