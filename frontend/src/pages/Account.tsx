import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, LogOut, Package, ShieldCheck, User } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuthStore } from '../lib/store';

export function Account() {
  const { user, isAuthenticated, logout } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const quickLinks = [
    { to: '/orders', label: 'Your orders', copy: 'Track, review and revisit.', icon: Package },
    ...(user?.role === 'admin'
      ? [{ to: '/admin', label: 'Admin dashboard', copy: 'Store performance at a glance.', icon: LayoutDashboard }]
      : []),
    ...(user?.role === 'vendor'
      ? [{ to: '/vendor', label: 'Vendor dashboard', copy: 'Your products and payouts.', icon: LayoutDashboard }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="shell py-10 lg:py-14">
        <div className="border-b border-line pb-6">
          <p className="eyebrow">Your account</p>
          <h1 className="display mt-3 text-[clamp(2.4rem,5vw,3.8rem)]">Hello, {user?.name?.split(' ')[0]}.</h1>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <section className="border border-line bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-5">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-ink font-display text-2xl text-paper">
                {user?.name?.charAt(0).toUpperCase() ?? <User className="h-6 w-6" />}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-3xl leading-none">{user?.name}</h2>
                <p className="mt-1.5 truncate text-sm text-ink-soft">{user?.email}</p>
              </div>
              <span className="status-chip ml-auto capitalize text-ink-soft">{user?.role}</span>
            </div>

            <dl className="mt-8 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-[0.68rem]">Member since</dt>
                <dd className="mt-2 text-sm">
                  {user?.email_verified_at ? new Date(user.email_verified_at).getFullYear() : '2026'}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.68rem]">Account status</dt>
                <dd className="mt-2 flex items-center gap-2 text-sm">
                  <ShieldCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                  Active and verified
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
              <Link to="/products" className="btn btn-primary">
                Continue shopping
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button type="button" onClick={logout} className="btn btn-secondary">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </section>

          <section>
            <p className="eyebrow">Shortcuts</p>
            <div className="mt-4 divide-y divide-line border-y border-line">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="group flex items-center gap-4 py-5 transition-colors hover:text-clay"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-ink-soft transition-colors group-hover:border-clay group-hover:text-clay">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl leading-tight">{link.label}</span>
                      <span className="mt-0.5 block text-xs text-ink-soft">{link.copy}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-hover:translate-x-1 group-hover:text-clay" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
