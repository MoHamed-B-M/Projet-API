import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Grid2X2, Rows3, Search, SlidersHorizontal, X } from 'lucide-react';
import { clsx } from 'clsx';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../lib/api';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

const sortOptions = [
  { value: 'latest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price, low to high' },
  { value: 'price_desc', label: 'Price, high to low' },
  { value: 'name', label: 'Alphabetical' },
];

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') ?? '';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(12);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchQuery), 280);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
      sort: sortBy,
    });
    if (selectedCategory) params.set('category', selectedCategory);
    if (debouncedSearch) params.set('search', debouncedSearch);

    const controller = new AbortController();
    fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        setProducts(data.data ?? []);
        setLastPage(data.meta?.last_page ?? 1);
        setTotal(data.meta?.total ?? (data.data?.length ?? 0));
      })
      .catch((error) => {
        if (error?.name !== 'AbortError') setProducts([]);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [page, selectedCategory, debouncedSearch, sortBy, perPage]);

  useEffect(() => {
    fetch('/api/categories')
      .then((response) => response.json())
      .then((data) => setCategories(data.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  const setCategory = (slug: string) => {
    setPage(1);
    if (slug) setSearchParams({ category: slug }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSortBy('latest');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = Boolean(selectedCategory) || Boolean(searchQuery) || sortBy !== 'latest';
  const activeCategory = categories.find((category) => category.slug === selectedCategory);

  const pages = Array.from({ length: lastPage }, (_, index) => index + 1).filter(
    (number) =>
      number === 1 || number === lastPage || Math.abs(number - page) <= 1,
  );

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main>
        <header className="border-b border-line">
          <div className="shell py-12 lg:py-16">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">The catalogue</p>
                <h1 className="display mt-3 text-[clamp(2.8rem,6vw,4.8rem)]">
                  {activeCategory ? activeCategory.name : 'All pieces'}
                </h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
                  {activeCategory?.description ||
                    'Every object in the current edit. Fewer things, chosen properly.'}
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <label htmlFor="product-search" className="sr-only">
                  Search products
                </label>
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                  aria-hidden="true"
                />
                <input
                  id="product-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search the shop…"
                  className="input rounded-full py-3 pl-11 pr-4"
                />
              </div>
            </div>
          </div>
        </header>

        <div className="shell py-8 lg:py-10">
          <div className="flex flex-col gap-5 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setCategory('')}
                className={clsx(
                  'shrink-0 rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.02em] transition-colors',
                  !selectedCategory
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line text-ink-soft hover:border-ink hover:text-ink',
                )}
              >
                All pieces
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setCategory(category.slug)}
                  className={clsx(
                    'shrink-0 rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.02em] transition-colors',
                    selectedCategory === category.slug
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line text-ink-soft hover:border-ink hover:text-ink',
                  )}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-ink-soft" aria-hidden="true" />
                <label htmlFor="sort" className="sr-only">
                  Sort products
                </label>
                <select
                  id="sort"
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value);
                    setPage(1);
                  }}
                  className="cursor-pointer border-0 border-b border-line bg-transparent py-2 pr-1 text-xs font-medium text-ink focus:border-ink focus:outline-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={clsx(
                    'grid h-9 w-9 place-items-center rounded-full transition-colors',
                    viewMode === 'grid' ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-paper-deep',
                  )}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                >
                  <Grid2X2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={clsx(
                    'grid h-9 w-9 place-items-center rounded-full transition-colors',
                    viewMode === 'list' ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-paper-deep',
                  )}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                >
                  <Rows3 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-ink-soft">
            <p>
              {loading
                ? 'Loading the edit…'
                : `${total} piece${total === 1 ? '' : 's'}${hasActiveFilters ? ' matching your filters' : ''}`}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-ink-soft transition-colors hover:text-clay"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div
              className={clsx(
                'grid gap-x-4 gap-y-10',
                viewMode === 'grid' ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1',
              )}
              aria-busy="true"
              aria-label="Loading products"
            >
              {[...Array(viewMode === 'grid' ? 8 : 4)].map((_, index) => (
                <div key={index}>
                  <div
                    className={clsx(
                      'animate-pulse bg-paper-deep',
                      viewMode === 'grid' ? 'aspect-[4/5]' : 'aspect-square w-40',
                    )}
                  />
                  <div className="mt-4 h-4 w-2/3 animate-pulse bg-paper-deep" />
                  <div className="mt-2 h-3 w-1/3 animate-pulse bg-paper-deep" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="border border-line bg-surface px-6 py-20 text-center">
              <p className="eyebrow">Nothing matched</p>
              <h2 className="mt-4 font-display text-3xl">Try a wider search</h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
                We couldn't find any pieces for those filters. Clear them and start again, or browse the
                full edit.
              </p>
              <button type="button" onClick={clearFilters} className="btn btn-primary mt-7">
                Clear filters
              </button>
            </div>
          ) : (
            <>
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
                  {products.map((product) => (
                    <div key={product.id} className="reveal">
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} layout="list" />
                  ))}
                </div>
              )}

              <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-line pt-6 sm:flex-row">
                <div className="flex items-center gap-2 text-xs text-ink-soft">
                  <label htmlFor="per-page">Show</label>
                  <select
                    id="per-page"
                    value={perPage}
                    onChange={(event) => {
                      setPerPage(Number(event.target.value));
                      setPage(1);
                    }}
                    className="cursor-pointer border-0 border-b border-line bg-transparent py-1 pr-1 text-xs font-medium text-ink focus:border-ink focus:outline-none"
                  >
                    <option value={12}>12</option>
                    <option value={24}>24</option>
                    <option value={48}>48</option>
                  </select>
                  <span>per page</span>
                </div>

                {lastPage > 1 && (
                  <nav className="flex items-center gap-1" aria-label="Pagination">
                    <button
                      type="button"
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={page === 1}
                      className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {pages.map((number, index) => {
                      const previous = pages[index - 1];
                      const gap = previous && number - previous > 1;
                      return (
                        <span key={number} className="flex items-center gap-1">
                          {gap && <span className="px-1 text-xs text-ink-soft">…</span>}
                          <button
                            type="button"
                            onClick={() => setPage(number)}
                            aria-current={number === page ? 'page' : undefined}
                            className={clsx(
                              'grid h-9 min-w-9 place-items-center rounded-full border px-2 text-xs font-semibold transition-colors',
                              number === page
                                ? 'border-ink bg-ink text-paper'
                                : 'border-line text-ink-soft hover:border-ink hover:text-ink',
                            )}
                          >
                            {number}
                          </button>
                        </span>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setPage((current) => Math.min(lastPage, current + 1))}
                      disabled={page === lastPage}
                      className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:opacity-30"
                      aria-label="Next page"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </nav>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
