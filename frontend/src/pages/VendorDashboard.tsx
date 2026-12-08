import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ArrowRight, Package, Plus, ShoppingCart, Wallet } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useAuthStore } from '../lib/store';
import { productsApi } from '../lib/api';

export function VendorDashboard() {
  const { isAuthenticated, user } = useAuthStore();
  const [productTotal, setProductTotal] = useState<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'vendor') return;
    productsApi
      .list({ per_page: 1 })
      .then((response) => setProductTotal(response.data.meta?.total ?? 0))
      .catch(() => setProductTotal(null));
  }, [isAuthenticated, user]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'vendor') return <Navigate to="/" replace />;

  const cards = [
    { label: 'Public catalogue', value: productTotal === null ? '—' : String(productTotal), icon: Package },
    { label: 'Orders', value: 'Tracked', icon: ShoppingCart },
    { label: 'Payouts', value: 'Soon', icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="shell py-10 lg:py-14">
        <div className="flex flex-col justify-between gap-5 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Vendor</p>
            <h1 className="display mt-3 text-[clamp(2.4rem,5vw,3.8rem)]">Your studio</h1>
            <p className="mt-2 text-sm text-ink-soft">Manage what you make and how it reaches the shop.</p>
          </div>
          <Link to="/products" className="btn btn-primary shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" />
            View catalogue
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="border border-line bg-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="eyebrow text-[0.68rem]">{card.label}</p>
                  <Icon className="h-4 w-4 text-clay" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-3xl leading-none">{card.value}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <section className="border border-line bg-surface p-6 sm:p-8">
            <p className="eyebrow">Next up</p>
            <h2 className="mt-3 font-display text-3xl leading-tight">Product tools, connected.</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
              The product creation and editing screens can be wired to the existing vendor endpoints next.
              Until then, the public catalogue is the source of truth for what is live.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/products" className="btn btn-primary">
                Browse live products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/orders" className="btn btn-secondary">
                Orders
              </Link>
            </div>
          </section>

          <section className="border border-line bg-paper-deep/50 p-6">
            <p className="eyebrow">Vendor endpoints</p>
            <ul className="mt-4 space-y-3 text-sm text-ink-soft">
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 rounded-full bg-clay" aria-hidden="true" />
                <code className="font-mono text-xs text-ink">POST /api/products</code>
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 rounded-full bg-clay" aria-hidden="true" />
                <code className="font-mono text-xs text-ink">PATCH /api/products/:id</code>
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 rounded-full bg-clay" aria-hidden="true" />
                <code className="font-mono text-xs text-ink">DELETE /api/products/:id</code>
              </li>
            </ul>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
