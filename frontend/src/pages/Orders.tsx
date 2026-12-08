import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, Package } from 'lucide-react';
import { clsx } from 'clsx';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuthStore } from '../lib/store';
import { ordersApi, type Order } from '../lib/api';
import { money, shortDate } from '../lib/format';

const statusStyles: Record<string, string> = {
  pending: 'border-sand bg-sand/40 text-ink',
  processing: 'border-moss/50 bg-moss/15 text-olive',
  shipped: 'border-olive/40 bg-olive/10 text-olive',
  delivered: 'border-olive/40 bg-olive/15 text-olive',
  cancelled: 'border-clay/40 bg-clay-soft/50 text-clay-deep',
};

export function Orders() {
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    ordersApi
      .list()
      .then((response) => setOrders(response.data.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="shell py-10 lg:py-14">
        <div className="border-b border-line pb-6">
          <p className="eyebrow">Your history</p>
          <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h1 className="display text-[clamp(2.4rem,5vw,3.8rem)]">Orders</h1>
            <p className="text-sm text-ink-soft">
              {loading ? 'Loading…' : `${orders.length} order${orders.length === 1 ? '' : 's'}`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 space-y-3">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="h-28 animate-pulse border border-line bg-surface" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-8 border border-line bg-surface px-6 py-20 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-line text-ink-soft">
              <Package className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-6 font-display text-3xl">No orders yet</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
              When you place your first order, it will live here — with tracking, totals and everything in
              between.
            </p>
            <Link to="/products" className="btn btn-primary mt-7">
              Start shopping
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-line border-y border-line">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="group flex flex-col justify-between gap-4 py-6 transition-colors sm:flex-row sm:items-center"
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <p className="font-display text-2xl leading-none">#{order.number}</p>
                  <span
                    className={clsx(
                      'status-chip',
                      statusStyles[order.status] ?? 'border-line bg-paper-deep text-ink-soft',
                    )}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-ink-soft">
                  <span>{shortDate(order.created_at)}</span>
                  <span>
                    {order.items?.length ?? 0} item{(order.items?.length ?? 0) === 1 ? '' : 's'}
                  </span>
                  <span className="font-semibold tabular-nums text-ink">{money(order.total)}</span>
                  <ChevronRight
                    className="h-4 w-4 text-ink-soft transition-transform group-hover:translate-x-1 group-hover:text-clay"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
