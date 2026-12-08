import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Minus, Plus, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ProductImage } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';
import { useCartStore, useUIStore } from '../lib/store';
import { productsApi, type Product } from '../lib/api';
import { productImage } from '../lib/images';
import { money } from '../lib/format';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCartStore();
  const { openCart } = useUIStore();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setQuantity(1);

    fetch(`/api/products/${id}`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Product not found');
        const data = await response.json();
        const loaded: Product = data.data ?? data;
        setProduct(loaded);
        if (loaded.category?.slug) {
          productsApi
            .list({ category: loaded.category.slug, per_page: 4 })
            .then((result) =>
              setRelated((result.data.data ?? []).filter((item) => item.id !== loaded.id).slice(0, 3)),
            )
            .catch(() => setRelated([]));
        }
      })
      .catch(() => setError('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <main className="shell grid gap-12 py-16 lg:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse bg-paper-deep" />
          <div className="space-y-5 pt-4">
            <div className="h-3 w-24 animate-pulse bg-paper-deep" />
            <div className="h-12 w-3/4 animate-pulse bg-paper-deep" />
            <div className="h-6 w-32 animate-pulse bg-paper-deep" />
            <div className="h-24 w-full animate-pulse bg-paper-deep" />
          </div>
        </main>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <main className="shell flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
          <p className="eyebrow">404 — Piece not found</p>
          <h1 className="display mt-4 text-5xl">This one got away.</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
            The piece you're looking for is no longer in the edit. The rest of the collection is still here.
          </p>
          <Link to="/products" className="btn btn-primary mt-8">
            Back to the shop
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </main>
      </div>
    );
  }

  const inStock = (product.stock ?? 0) > 0 && product.is_active !== false;
  const onSale = Boolean(product.compare_at_price) && Number(product.compare_at_price) > Number(product.price);

  const handleAddToCart = () => {
    addItem(product, quantity);
    openCart();
  };

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main>
        <div className="shell pt-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
              <li>
                <Link to="/" className="link-underline hover:text-ink">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3" />
              </li>
              <li>
                <Link to="/products" className="link-underline hover:text-ink">
                  Shop
                </Link>
              </li>
              {product.category?.name && (
                <>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3 w-3" />
                  </li>
                  <li>
                    <Link
                      to={`/products?category=${encodeURIComponent(product.category.slug)}`}
                      className="link-underline hover:text-ink"
                    >
                      {product.category.name}
                    </Link>
                  </li>
                </>
              )}
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3" />
              </li>
              <li className="max-w-[14rem] truncate text-ink" aria-current="page">
                {product.name}
              </li>
            </ol>
          </nav>
        </div>

        <section className="shell grid gap-10 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-12">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="media relative aspect-[4/5]">
              <ProductImage src={productImage(product)} alt={product.name} initial={product.name} eager />
              <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
                {onSale ? <span className="badge bg-clay text-white">On sale</span> : <span />}
                {!inStock && <span className="badge bg-ink text-paper">Sold out</span>}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-xs text-ink-soft">
              <div className="flex items-start gap-2.5 border border-line bg-surface p-3.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-clay" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Free over $100</p>
                  <p className="mt-0.5">Tracked, 2–4 days</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 border border-line bg-surface p-3.5">
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-clay" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">30-day returns</p>
                  <p className="mt-0.5">No questions asked</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3">
              {product.category?.name && (
                <Link
                  to={`/products?category=${encodeURIComponent(product.category.slug)}`}
                  className="eyebrow text-clay hover:underline"
                >
                  {product.category.name}
                </Link>
              )}
              <span className="h-1 w-1 rounded-full bg-line" aria-hidden="true" />
              <span className="eyebrow text-[0.68rem] text-ink-soft">No. {String(product.id).padStart(3, '0')}</span>
            </div>

            <h1 className="display mt-4 text-[clamp(2.5rem,4.6vw,4rem)]">{product.name}</h1>
            {product.vendor?.name && (
              <p className="mt-3 text-sm text-ink-soft">
                Sold by <span className="text-ink">{product.vendor.name}</span>
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl tabular-nums text-clay">{money(product.price)}</span>
              {onSale && (
                <span className="text-lg text-ink-soft line-through">{money(product.compare_at_price)}</span>
              )}
              {onSale && (
                <span className="badge bg-clay-soft text-clay-deep">
                  Save {money(Number(product.compare_at_price) - Number(product.price))}
                </span>
              )}
            </div>

            <p className="mt-6 max-w-lg text-[0.95rem] leading-relaxed text-ink-soft">
              {product.description || 'A considered piece from the current FORMA edit.'}
            </p>

            <div className="mt-6 flex items-center gap-2 text-xs">
              <span
                className={`h-1.5 w-1.5 rounded-full ${inStock ? 'bg-olive' : 'bg-clay'}`}
                aria-hidden="true"
              />
              {inStock ? (
                <span className="text-ink-soft">
                  In stock <span className="text-ink">— {product.stock} available</span>
                </span>
              ) : (
                <span className="text-clay">Currently unavailable</span>
              )}
            </div>

            <div className="mt-8 flex flex-col gap-3 border-y border-line py-6 sm:flex-row sm:items-center">
              <div className="inline-flex w-fit items-center border border-line bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity <= 1}
                  className="grid h-12 w-12 place-items-center text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.min(product.stock ?? 9999, current + 1))}
                  disabled={quantity >= (product.stock ?? 9999)}
                  className="grid h-12 w-12 place-items-center text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="btn btn-primary h-12 flex-1"
              >
                {inStock ? 'Add to bag' : 'Sold out'}
                {inStock && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>

            <div className="mt-8 divide-y divide-line border-t border-line">
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold">
                  Details &amp; materials
                  <Plus className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
                </summary>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
                  <p>
                    {product.description ||
                      'Made from materials chosen to age well, with a finish that improves with use.'}
                  </p>
                  {product.sku && (
                    <p>
                      SKU <span className="font-mono text-xs text-ink">{product.sku}</span>
                    </p>
                  )}
                </div>
              </details>

              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold">
                  Shipping &amp; returns
                  <Plus className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
                </summary>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
                  <p>Complimentary tracked shipping on orders over $100. Orders under $100 ship for $5.99.</p>
                  <p>Thirty days to return anything unused, in its original packaging. We cover the return label.</p>
                </div>
              </details>

              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold">
                  Care &amp; keeping
                  <Plus className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  Store away from direct sun. Clean with a soft, dry cloth. For textiles, wash cold and dry
                  flat to keep the shape and hand-feel.
                </p>
              </details>
            </div>

            <div className="mt-5 flex items-center gap-2.5 text-xs text-ink-soft">
              <ShieldCheck className="h-4 w-4 text-olive" aria-hidden="true" />
              Secure checkout, protected by your FORMA account.
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="shell border-t border-line py-16 lg:py-20">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow">Keep looking</p>
                <h2 className="display mt-3 text-[clamp(2rem,3.6vw,3rem)]">From the same collection</h2>
              </div>
              <Link
                to={`/products?category=${encodeURIComponent(product.category?.slug ?? '')}`}
                className="link-underline hidden text-sm text-ink-soft hover:text-ink sm:inline-block"
              >
                See all <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
