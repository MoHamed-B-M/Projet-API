import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function NotFound() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="shell py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="eyebrow">Error 404</p>
            <h1 className="display mt-4 text-[clamp(4rem,10vw,8rem)] leading-[0.85]">
              Lost in
              <br />
              <span className="display-italic text-clay">the edit.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ink-soft">
              This page has been moved, renamed or was never here. The shop, however, is exactly where you
              left it.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/" className="btn btn-primary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back home
              </Link>
              <Link to="/products" className="btn btn-secondary">
                <Search className="h-4 w-4" aria-hidden="true" />
                Browse products
              </Link>
            </div>
          </div>

          <div className="border border-line bg-surface p-8">
            <p className="eyebrow">Try one of these</p>
            <div className="mt-4 divide-y divide-line border-y border-line">
              {[
                { to: '/products', label: 'The full edit' },
                { to: '/categories', label: 'Browse collections' },
                { to: '/orders', label: 'Your orders' },
                { to: '/account', label: 'Your account' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="group flex items-center justify-between gap-4 py-4 font-display text-xl transition-colors hover:text-clay"
                >
                  {link.label}
                  <ArrowRight
                    className="h-4 w-4 text-ink-soft transition-transform group-hover:translate-x-1 group-hover:text-clay"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
