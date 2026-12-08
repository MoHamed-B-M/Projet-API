import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ChevronLeft, Truck } from 'lucide-react';
import { clsx } from 'clsx';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuthStore } from '../lib/store';
import { ordersApi, type Order } from '../lib/api';
import { longDate, money } from '../lib/format';

const statusStyles: Record<string, string> = {
  pending: 'border-sand bg-sand/40 text-ink',
  processing: 'border-moss/50 bg-moss/15 text-olive',
  shipped: 'border-olive/40 bg-olive/10 text-olive',
  delivered: 'border-olive/40 bg-olive/15 text-olive',
  cancelled: 'border-clay/40 bg-clay-soft/50 text-clay-deep',
};

export function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !isAuthenticated) return;
    ordersApi
      .show(Number.parseInt(id))
      .then((response: any) => setOrder(response.data?.data ?? response.data))
      .catch(() => setError('Order not found'))
      .finally(() => setLoading(false));
  }, [id, isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="shell max-w-5xl py-10 lg:py-14">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-xs text-ink-soft transition-colors hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </Link>

        {loading ? (
          <div className="mt-6 h-72 animate-pulse border border-line bg-surface" />
        ) : error || !order ? (
          <div className="mt-6 border border-line bg-surface px-6 py-20 text-center">
            <p className="eyebrow">Not found</p>
            <h1 className="mt-4 font-display text-3xl">We couldn't find that order.</h1>
            <Link to="/orders" className="btn btn-primary mt-7">
              Back to your orders
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-6 border-b border-line pb-6">
              <p className="eyebrow">Order detail</p>
              <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h1 className="display text-[clamp(2.2rem,4.6vw,3.4rem)]">#{order.number}</h1>
                  <p className="mt-2 text-sm text-ink-soft">Placed {longDate(order.created_at)}</p>
                </div>
                <span
                  className={clsx(
                    'status-chip w-fit',
                    statusStyles[order.status] ?? 'border-line bg-paper-deep text-ink-soft',
                  )}
                >
                  {order.status}
                </span>
              </div>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
              <section className="border border-line bg-surface">
                <div className="flex items-center justify-between border-b border-line px-6 py-4">
                  <h2 className="font-display text-xl">Items</h2>
                  <span className="text-xs text-ink-soft">
                    {order.items?.length ?? 0} item{(order.items?.length ?? 0) === 1 ? '' : 's'}
                  </span>
                </div>
                <ul className="divide-y divide-line">
                  {order.items?.map((item) => (
                    <li key={item.id} className="flex items-start justify-between gap-4 px-6 py-5">
                      <div className="min-w-0">
                        <p className="font-display text-lg leading-tight">{item.product_name}</p>
                        <p className="mt-1 text-xs text-ink-soft">
                          Qty {item.quantity} × {money(item.unit_price)}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold tabular-nums">{money(item.total)}</p>
                    </li>
                  ))}
                </ul>
                <dl className="space-y-2.5 border-t border-line px-6 py-5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Subtotal</dt>
                    <dd className="tabular-nums">{money(order.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Tax</dt>
                    <dd className="tabular-nums">{money(order.tax)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Shipping</dt>
                    <dd className="tabular-nums">{Number(order.shipping) === 0 ? 'Free' : money(order.shipping)}</dd>
                  </div>
                  {Number(order.discount) > 0 && (
                    <div className="flex justify-between text-olive">
                      <dt>Discount</dt>
                      <dd className="tabular-nums">−{money(order.discount)}</dd>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between border-t border-line pt-4">
                    <dt className="eyebrow text-ink">Total</dt>
                    <dd className="font-display text-2xl tabular-nums">{money(order.total)}</dd>
                  </div>
                </dl>
              </section>

              <div className="space-y-6">
                {order.shipping_address && (
                  <section className="border border-line bg-surface p-6">
                    <h2 className="flex items-center gap-2 font-display text-xl">
                      <Truck className="h-4 w-4 text-clay" aria-hidden="true" />
                      Shipping address
                    </h2>
                    <address className="mt-4 text-sm not-italic leading-relaxed text-ink-soft">
                      <div className="font-medium text-ink">{order.shipping_address.name}</div>
                      <div>{order.shipping_address.street}</div>
                      <div>
                        {order.shipping_address.city}, {order.shipping_address.postal_code}
                      </div>
                      <div>{order.shipping_address.country}</div>
                    </address>
                  </section>
                )}

                {order.notes && (
                  <section className="border border-line bg-surface p-6">
                    <h2 className="font-display text-xl">Notes</h2>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">{order.notes}</p>
                  </section>
                )}

                <div className="border border-line bg-paper-deep/50 p-6">
                  <p className="eyebrow">Need a hand?</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    Reply to your confirmation email and we'll pick it up from there.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
