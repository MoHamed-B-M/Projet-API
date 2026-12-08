import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ProductImage } from '../components/ProductImage';
import { useCategoriesStore } from '../lib/store';
import { categoryImage } from '../lib/images';

export function Categories() {
  const { categories, fetchCategories } = useCategoriesStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories().finally(() => setLoading(false));
  }, [fetchCategories]);

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main>
        <header className="border-b border-line">
          <div className="shell py-12 lg:py-16">
            <p className="eyebrow">Seven ways in</p>
            <div className="mt-3 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <h1 className="display text-[clamp(2.8rem,6vw,4.8rem)]">The collections</h1>
              <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
                Audio and objects, apparel and pieces for the home. Start wherever you are and let the edit
                do the rest.
              </p>
            </div>
          </div>
        </header>

        <div className="shell py-12 lg:py-16">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, index) => (
                <div key={index}>
                  <div className="aspect-[4/3] animate-pulse bg-paper-deep" />
                  <div className="mt-4 h-5 w-1/2 animate-pulse bg-paper-deep" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="border border-line bg-surface px-6 py-20 text-center">
              <p className="eyebrow">Nothing here yet</p>
              <h2 className="mt-4 font-display text-3xl">Collections are coming</h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
                In the meantime, the full shop is open.
              </p>
              <Link to="/products" className="btn btn-primary mt-7">
                Browse products
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => (
                <Link
                  key={category.id}
                  to={`/products?category=${encodeURIComponent(category.slug)}`}
                  className="group block border border-line bg-surface transition-colors hover:border-ink/40"
                >
                  <div className="media media-zoom relative aspect-[4/3]">
                    <ProductImage
                      src={categoryImage(category.slug, index)}
                      alt={category.name}
                      initial={category.name}
                    />
                    <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-paper/90 text-ink transition-colors group-hover:bg-clay group-hover:text-paper">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4 p-5">
                    <div>
                      <p className="eyebrow text-[0.68rem]">Collection {String(index + 1).padStart(2, '0')}</p>
                      <h2 className="mt-1.5 font-display text-2xl leading-tight transition-colors group-hover:text-clay">
                        {category.name}
                      </h2>
                      {category.description && (
                        <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-soft text-clamp-2">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 text-xs text-ink-soft">
                      {category.products_count ?? 0} piece{(category.products_count ?? 0) === 1 ? '' : 's'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-14 flex flex-col items-start justify-between gap-6 border border-line bg-paper-deep/50 p-8 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow">Can't decide?</p>
              <p className="mt-2 font-display text-2xl leading-tight">The whole edit, in one place.</p>
            </div>
            <Link to="/products" className="btn btn-primary">
              Browse all pieces
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
