import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { clsx } from 'clsx';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ProductImage } from '../components/ProductImage';
import { useCartStore } from '../lib/store';
import { money } from '../lib/format';

const FREE_SHIPPING = 100;

export function Cart() {
  const { items, removeItem, updateQuantity, getSubtotal, clearCart } = useCartStore();
  const subtotal = getSubtotal();
  const tax = subtotal * 0.2;
  const shipping = subtotal > FREE_SHIPPING ? 0 : 5.99;
  const total = subtotal + tax + shipping;
  const remaining = Math.max(0, FREE_SHIPPING - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <main className="shell flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full border border-line bg-surface text-ink-soft">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-8">Your bag</p>
          <h1 className="display mt-3 text-5xl">Nothing here yet.</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
            Start with the new edit — pieces chosen for how they are made, and kept for how they feel.
          </p>
          <Link to="/products" className="btn btn-primary mt-8">
            Browse the shop
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="shell py-10 lg:py-14">
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Your selection</p>
            <h1 className="display mt-3 text-[clamp(2.4rem,5vw,3.8rem)]">Shopping bag</h1>
          </div>
          <p className="text-sm text-ink-soft">
            {items.reduce((sum, item) => sum + item.quantity, 0)} item
            {items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? '' : 's'} · {money(subtotal)}
          </p>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            <ul className="divide-y divide-line border-y border-line" role="list">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-6 sm:gap-6">
                  <Link
                    to={`/products/${item.productId}`}
                    className="media media-zoom block aspect-[4/5] w-24 shrink-0 sm:w-32"
                    aria-label={`View ${item.name}`}
                  >
                    <ProductImage src={item.image} alt={item.name} initial={item.name} />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="eyebrow text-[0.68rem]">No. {String(item.productId).padStart(3, '0')}</p>
                        <h2 className="mt-1 font-display text-xl leading-tight sm:text-2xl">
                          <Link to={`/products/${item.productId}`} className="hover:text-clay">
                            {item.name}
                          </Link>
                        </h2>
                        <p className="mt-1 text-xs text-ink-soft">{money(item.price)} each</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-deep hover:text-clay"
                        aria-label={`Remove ${item.name}`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
                      <div className="inline-flex items-center border border-line bg-surface">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="grid h-10 w-10 place-items-center text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink disabled:opacity-30"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="grid h-10 w-10 place-items-center text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink disabled:opacity-30"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="font-display text-xl tabular-nums">{money(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <Link to="/products" className="link-underline text-sm text-ink-soft hover:text-ink">
                Continue shopping
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="text-xs text-ink-soft underline-offset-4 hover:text-clay hover:underline"
              >
                Clear bag
              </button>
            </div>
          </div>

          <aside className="h-fit border border-line bg-surface p-6 lg:sticky lg:top-28">
            <p className="eyebrow">Order summary</p>

            <div className="mt-5 border-b border-line pb-5">
              {remaining > 0 ? (
                <p className="text-xs leading-relaxed text-ink-soft">
                  You are <span className="font-semibold text-ink">{money(remaining)}</span> away from
                  complimentary shipping.
                </p>
              ) : (
                <p className="text-xs font-semibold text-olive">Complimentary shipping unlocked.</p>
              )}
              <div className="mt-2.5 h-1 w-full overflow-hidden bg-paper-deep">
                <div
                  className={clsx('h-full transition-[width] duration-500', remaining > 0 ? 'bg-clay' : 'bg-olive')}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="tabular-nums">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Estimated tax (20%)</dt>
                <dd className="tabular-nums">{money(tax)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Shipping</dt>
                <dd className="tabular-nums">{shipping === 0 ? 'Free' : money(shipping)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <dt className="eyebrow text-ink">Total</dt>
                <dd className="font-display text-3xl tabular-nums">{money(total)}</dd>
              </div>
            </dl>

            <Link to="/checkout" className="btn btn-primary mt-6 w-full">
              Checkout
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="mt-4 text-center text-[0.68rem] leading-relaxed text-ink-soft">
              Taxes and shipping calculated at checkout. Secure, account-backed payment.
            </p>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
