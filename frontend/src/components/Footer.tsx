import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Wordmark } from './Brand';

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', to: '/products' },
      { label: 'Categories', to: '/categories' },
      { label: 'New arrivals', to: '/products?sort=latest' },
      { label: 'Sale', to: '/products' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
      { label: 'Your orders', to: '/orders' },
      { label: 'Account settings', to: '/account' },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState('');

  const subscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    toast.success('You are on the list. Welcome to FORMA.');
    setEmail('');
  };

  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="shell py-16">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow text-paper/55">A quieter kind of shop</p>
            <h2 className="display mt-4 text-[clamp(2.4rem,5vw,4.25rem)]">
              Fewer, better
              <br />
              <span className="display-italic text-sand">things.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-paper/65">
              One considered edit of audio, apparel and objects for the home. Chosen for how they are made,
              not how loudly they shout.
            </p>

            <form onSubmit={subscribe} className="mt-8 max-w-md">
              <label htmlFor="footer-email" className="eyebrow mb-3 block text-paper/55">
                Letters, occasionally
              </label>
              <div className="flex items-center gap-2 border-b border-paper/25 pb-2 focus-within:border-paper">
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full bg-transparent py-2 text-sm text-paper placeholder:text-paper/55 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-paper/30 text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-3 text-xs text-paper/55">No noise. Just new arrivals and occasional notes.</p>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="eyebrow text-paper/50">{column.title}</h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="link-underline text-sm text-paper/75 transition-colors hover:text-paper"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h3 className="eyebrow text-paper/50">Support</h3>
              <ul className="mt-4 space-y-3 text-sm text-paper/75">
                <li>hello@forma.shop</li>
                <li>Mon–Fri, 9–17 CET</li>
                <li className="text-paper/55">Shipping &amp; returns</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-paper/15 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <Wordmark tone="paper" />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-paper/55">
            <span>© 2026 FORMA</span>
            <span>Built with React + Laravel</span>
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
