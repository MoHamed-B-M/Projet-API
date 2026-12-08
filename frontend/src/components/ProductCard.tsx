import { Link } from 'react-router-dom';
import type { Product } from '../lib/api';
import { useCartStore } from '../lib/store';
import { Plus } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { ProductImage } from './ProductImage';
import { productImage } from '../lib/images';
import { money } from '../lib/format';

interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
}

export function ProductCard({ product, layout = 'grid' }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const image = productImage(product);
  const inStock = (product.stock ?? 0) > 0 && product.is_active !== false;
  const onSale = Boolean(product.compare_at_price) && Number(product.compare_at_price) > Number(product.price);

  const add = () => {
    addItem(product, 1);
    toast.success(`${product.name} added to your bag`);
  };

  const addButton = (
    <button
      type="button"
      onClick={add}
      disabled={!inStock}
      aria-label={`Add ${product.name} to cart`}
      className={clsx(
        'grid h-11 w-11 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-clay disabled:cursor-not-allowed disabled:bg-paper-deep disabled:text-ink-soft',
        layout === 'grid' && 'quick-add absolute bottom-3 right-3 z-10',
      )}
    >
      <Plus className="h-4 w-4" aria-hidden="true" />
    </button>
  );

  if (layout === 'list') {
    return (
      <article className="group flex gap-5 border-b border-line py-6 sm:gap-7">
        <Link
          to={`/products/${product.id}`}
          className="media media-zoom block aspect-square w-28 shrink-0 sm:w-40"
          aria-label={`View ${product.name}`}
        >
          <ProductImage src={image} alt={product.name} initial={product.name} />
          {!inStock && (
            <span className="badge absolute left-2 top-2 bg-paper/90 text-ink">Sold out</span>
          )}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {product.category?.name && <p className="eyebrow text-[0.68rem]">{product.category.name}</p>}
              <h3 className="mt-1.5 font-display text-xl leading-tight sm:text-2xl">
                <Link to={`/products/${product.id}`} className="hover:text-clay">
                  {product.name}
                </Link>
              </h3>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold tabular-nums text-clay">{money(product.price)}</p>
              {onSale && (
                <p className="text-xs text-ink-soft line-through">{money(product.compare_at_price)}</p>
              )}
            </div>
          </div>

          <p className="mt-2 hidden max-w-xl text-sm leading-relaxed text-ink-soft text-clamp-2 sm:block">
            {product.description || 'A considered piece from the FORMA edit.'}
          </p>

          <div className="mt-auto flex items-center justify-between gap-4 pt-3">
            <p className="text-[0.7rem] text-ink-soft">
              {inStock ? `${product.stock} in stock` : 'Currently unavailable'}
            </p>
            {addButton}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative">
      <div className="media media-zoom relative aspect-[4/5]">
        <Link to={`/products/${product.id}`} className="block h-full w-full" aria-label={`View ${product.name}`}>
          <ProductImage src={image} alt={product.name} initial={product.name} />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
          {onSale ? (
            <span className="badge bg-clay text-white">Sale</span>
          ) : (
            <span className="badge bg-paper/90 text-ink-soft backdrop-blur">New</span>
          )}
          {!inStock && <span className="badge bg-ink text-paper">Sold out</span>}
        </div>

        {inStock && addButton}
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {product.category?.name && (
            <p className="eyebrow text-[0.68rem]">{product.category.name}</p>
          )}
          <h3 className="mt-1.5 font-display text-lg leading-tight sm:text-xl">
            <Link to={`/products/${product.id}`} className="transition-colors hover:text-clay">
              {product.name}
            </Link>
          </h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold tabular-nums text-clay">{money(product.price)}</p>
          {onSale && <p className="text-xs text-ink-soft line-through">{money(product.compare_at_price)}</p>}
        </div>
      </div>
    </article>
  );
}
