import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useCartStore, useUIStore, type CartItem } from '../lib/store';
import { ProductImage } from './ProductImage';
import { money } from '../lib/format';

const FREE_SHIPPING = 100;

export function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore();
  const { items, removeItem, updateQuantity, getSubtotal, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(isCartOpen);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isCartOpen) {
      setMounted(true);
    } else {
      const timer = window.setTimeout(() => setMounted(false), 440);
      return () => window.clearTimeout(timer);
    }
  }, [isCartOpen]);

  useEffect(() => {
    if (!isCartOpen) return;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isCartOpen, closeCart]);

  const subtotal = getSubtotal();
  const tax = subtotal * 0.2;
  const shipping = subtotal > FREE_SHIPPING ? 0 : 5.99;
  const total = subtotal + tax + shipping;
  const remaining = Math.max(0, FREE_SHIPPING - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);

  if (!mounted) return null;

  return (
    <>
      <div
        className="drawer-backdrop fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px]"
        data-open={isCartOpen}
        onClick={closeCart}
        aria-hidden="true"
      />

      <aside
        className="drawer-panel fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-paper shadow-2xl"
        data-open={isCartOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!isCartOpen}
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="eyebrow">Your bag</p>
            <h2 className="mt-1 font-display text-2xl leading-none">
              {items.length === 0 ? 'Empty' : `${items.reduce((sum, item) => sum + item.quantity, 0)} item${items.length === 1 ? '' : 's'}`}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            className="grid h-11 w-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full border border-line bg-surface text-ink-soft">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-6 font-display text-3xl leading-none">Nothing here yet</h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
              Your bag is waiting. Start with the new edit — pieces chosen to last longer than a season.
            </p>
            <Link to="/products" onClick={closeCart} className="btn btn-primary mt-7">
              Browse the shop
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line bg-surface px-5 py-3">
              <p className="text-xs text-ink-soft">
                {remaining > 0 ? (
                  <>
                    You are <span className="font-semibold text-ink">{money(remaining)}</span> away from
                    complimentary shipping.
                  </>
                ) : (
                  <span className="font-semibold text-olive">Complimentary shipping unlocked.</span>
                )}
              </p>
              <div className="mt-2 h-1 w-full overflow-hidden bg-paper-deep">
                <div
                  className={clsx('h-full transition-[width] duration-500', remaining > 0 ? 'bg-clay' : 'bg-olive')}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5" role="list" aria-label="Cart items">
              {items.map((item) => (
                <CartRow
                  key={item.productId}
                  item={item}
                  onRemove={removeItem}
                  onQty={updateQuantity}
                  onNavigate={closeCart}
                />
              ))}
            </ul>

            <div className="border-t border-line bg-surface p-5">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="tabular-nums">{money(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Estimated tax</dt>
                  <dd className="tabular-nums">{money(tax)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Shipping</dt>
                  <dd className="tabular-nums">{shipping === 0 ? 'Free' : money(shipping)}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-line pt-3">
                  <dt className="eyebrow text-ink">Total</dt>
                  <dd className="font-display text-2xl tabular-nums">{money(total)}</dd>
                </div>
              </dl>

              <div className="mt-4 space-y-2">
                <Link to="/checkout" onClick={closeCart} className="btn btn-primary w-full">
                  Checkout
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to="/cart"
                    onClick={closeCart}
                    className="link-underline text-xs text-ink-soft hover:text-ink"
                  >
                    View full bag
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
            </div>
          </>
        )}
      </aside>
    </>
  );
}

function CartRow({
  item,
  onRemove,
  onQty,
  onNavigate,
}: {
  item: CartItem;
  onRemove: (id: number) => void;
  onQty: (id: number, quantity: number) => void;
  onNavigate: () => void;
}) {
  return (
    <li className="flex gap-4 py-4">
      <Link
        to={`/products/${item.productId}`}
        onClick={onNavigate}
        className="media block h-24 w-20 shrink-0"
        aria-label={`View ${item.name}`}
      >
        <ProductImage src={item.image} alt={item.name} initial={item.name} />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base leading-tight">
              <Link to={`/products/${item.productId}`} onClick={onNavigate} className="hover:text-clay">
                {item.name}
              </Link>
            </h3>
            <p className="mt-1 text-xs text-ink-soft">{money(item.price)} each</p>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.productId)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-deep hover:text-clay"
            aria-label={`Remove ${item.name} from cart`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="inline-flex items-center border border-line bg-paper">
            <button
              type="button"
              onClick={() => onQty(item.productId, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="grid h-8 w-8 place-items-center text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink disabled:opacity-35"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-8 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
            <button
              type="button"
              onClick={() => onQty(item.productId, item.quantity + 1)}
              disabled={item.quantity >= item.stock}
              className="grid h-8 w-8 place-items-center text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink disabled:opacity-35"
              aria-label="Increase quantity"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <p className="text-sm font-semibold tabular-nums">{money(item.price * item.quantity)}</p>
        </div>
      </div>
    </li>
  );
}
