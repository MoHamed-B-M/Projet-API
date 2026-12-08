import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, DollarSign, Package, ShoppingCart, Tag } from 'lucide-react';
import { clsx } from 'clsx';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuthStore } from '../lib/store';
import { ordersApi, productsApi, type Order } from '../lib/api';
import { money, shortDate } from '../lib/format';

export function AdminDashboard() {
  const { isAuthenticated, user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [productTotal, setProductTotal] = useState(0);
  const [categoryTotal, setCategoryTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') return;

    Promise.allSettled([
      ordersApi.list().then((response) => setOrders(response.data.data || [])),
      productsApi.list({ per_page: 1 }).then((response) => setProductTotal(response.data.meta?.total ?? 0)),
      fetch('/api/categories')
        .then((response) => response.json())
        .then((data) => setCategoryTotal((data.data ?? []).length)),
    ]).finally(() => setLoading(false));
  }, [isAuthenticated, user]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/" replace />;

  const revenue = orders.reduce((sum, order) => sum + Number.parseFloat(order.total || '0'), 0);

  const stats = [
    { label: 'Revenue', value: money(revenue), icon: DollarSign, copy: 'Across visible orders' },
    { label: 'Orders', value: String(orders.length), icon: ShoppingCart, copy: 'In your order history' },
    { label: 'Products', value: String(productTotal), icon: Package, copy: 'Live in the catalogue' },
    { label: 'Collections', value: String(categoryTotal), icon: Tag, copy: 'Active categories' },
  ];

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="shell py-10 lg:py-14">
        <div className="flex flex-col justify-between gap-5 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Admin</p>
            <h1 className="display mt-3 text-[clamp(2.4rem,5vw,3.8rem)]">Dashboard</h1>
            <p className="mt-2 text-sm text-ink-soft">A quiet overview of the shop.</p>
          </div>
          <Link to="/products" className="btn btn-secondary shrink-0">
            View storefront
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="border border-line bg-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="eyebrow text-[0.68rem]">{stat.label}</p>
                  <Icon className="h-4 w-4 text-clay" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-none tabular-nums">
                  {loading ? '—' : stat.value}
                </p>
                <p className="mt-2 text-[0.68rem] text-ink-soft">{stat.copy}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <section className="border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-xl">Recent orders</h2>
              <Link to="/orders" className="text-xs text-ink-soft underline-offset-4 hover:text-ink hover:underline">
                View all
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3 p-5">
                {[...Array(4)].map((_, index) => (
                  <div key={index} className="h-12 animate-pulse bg-paper-deep" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <p className="px-5 py-12 text-center text-sm text-ink-soft">No orders yet.</p>
            ) : (
              <div className="divide-y divide-line">
                {orders.slice(0, 8).map((order) => (
                  <Link
                    key={order.id}
                    to={`/orders/${order.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-paper"
                  >
                    <div>
                      <p className="font-display text-lg leading-tight">#{order.number}</p>
                      <p className="mt-0.5 text-xs capitalize text-ink-soft">
                        {order.status} · {shortDate(order.created_at)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums">{money(order.total)}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <p className="eyebrow">Manage</p>
            <div className="mt-4 divide-y divide-line border-y border-line">
              {[
                { to: '/products', label: 'Catalogue', copy: 'Browse and audit the edit.' },
                { to: '/categories', label: 'Collections', copy: 'See how the shop is grouped.' },
                { to: '/orders', label: 'Orders', copy: 'Review the order history.' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={clsx('group flex items-center gap-4 py-5 transition-colors hover:text-clay')}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl leading-tight">{link.label}</span>
                    <span className="mt-0.5 block text-xs text-ink-soft">{link.copy}</span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-hover:translate-x-1 group-hover:text-clay"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
