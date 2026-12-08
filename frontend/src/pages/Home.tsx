import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { useCategoriesStore } from '../lib/store';
import { productsApi, type Product } from '../lib/api';
import { categoryImage, productImage } from '../lib/images';
import { money } from '../lib/format';

const promises = [
  { icon: Truck, title: 'Complimentary shipping', copy: 'On every order over $100' },
  { icon: RotateCcw, title: 'Thirty-day returns', copy: 'No questions, no restocking' },
  { icon: ShieldCheck, title: 'Secure checkout', copy: 'Account-backed, token protected' },
];

export function Home() {
  const { categories, fetchCategories } = useCategoriesStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    productsApi
      .list({ per_page: 8, sort: 'latest' })
      .then((response) => setProducts(response.data.data ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [fetchCategories]);

  const heroProducts = products.slice(0, 3);
  const heroImages = [
    productImage(heroProducts[0]) ?? categoryImage('maison-jardin', 0),
    productImage(heroProducts[1]) ?? categoryImage('electronique', 1),
    productImage(heroProducts[2]) ?? categoryImage('vetements', 2),
  ];
  const collections = categories.slice(0, 6);

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main>
        {/* ---------------------------------------------------------- Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 -top-56 h-[34rem] w-[34rem] rounded-full bg-clay-soft/60 blur-3xl"
          />
          <div className="shell relative grid gap-14 pb-16 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-16">
            <div>
              <p className="hero-in eyebrow flex items-center gap-3">
                <span className="inline-block h-px w-10 bg-clay" aria-hidden="true" />
                Spring—Summer 2026 · The considered edit
              </p>

              <h1 className="hero-in hero-in-1 display mt-6 text-[clamp(3rem,7.4vw,6.4rem)]">
                Objects for
                <br />
                the way you
                <br />
                <span className="display-italic text-clay">live.</span>
              </h1>

              <p className="hero-in hero-in-2 mt-7 max-w-md text-base leading-relaxed text-ink-soft sm:text-lg">
                A small, deliberate collection of audio, apparel and objects for the home. Chosen for how
                they are made — and kept for how they feel.
              </p>

              <div className="hero-in hero-in-3 mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link to="/products" className="btn btn-primary btn-lg">
                  Shop the edit
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/categories" className="btn btn-secondary btn-lg">
                  Browse collections
                </Link>
              </div>

              <dl className="hero-in hero-in-4 mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
                {[
                  ['15', 'considered pieces'],
                  ['7', 'collections'],
                  ['30', 'day returns'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="font-display text-3xl leading-none">{value}</dt>
                    <dd className="mt-1.5 text-[0.68rem] uppercase tracking-[0.14em] text-ink-soft">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="hero-in hero-in-2 relative">
              <div className="grid grid-cols-5 gap-3 sm:gap-4">
                <Link
                  to={heroProducts[0] ? `/products/${heroProducts[0].id}` : '/products'}
                  className="media media-zoom group col-span-3 aspect-[3/4]"
                >
                  <ProductImage
                    src={heroImages[0]}
                    alt={heroProducts[0]?.name ?? 'The FORMA edit'}
                    initial="F"
                    eager
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 to-transparent p-4 pt-14 text-paper">
                    <p className="text-[0.68rem] uppercase tracking-[0.2em] text-paper/70">Featured</p>
                    <p className="mt-1 font-display text-xl leading-tight">
                      {heroProducts[0]?.name ?? 'The considered edit'}
                    </p>
                    {heroProducts[0] && (
                      <p className="mt-1 text-sm tabular-nums text-paper/80">{money(heroProducts[0].price)}</p>
                    )}
                  </div>
                </Link>

                <div className="col-span-2 flex flex-col gap-3 pt-10 sm:gap-4 sm:pt-16">
                  <Link
                    to={heroProducts[1] ? `/products/${heroProducts[1].id}` : '/products'}
                    className="media media-zoom block aspect-square"
                  >
                    <ProductImage
                      src={heroImages[1]}
                      alt={heroProducts[1]?.name ?? 'Homeware'}
                      initial="F"
                      eager
                    />
                  </Link>
                  <Link
                    to={heroProducts[2] ? `/products/${heroProducts[2].id}` : '/products'}
                    className="media media-zoom group relative block aspect-[4/5]"
                  >
                    <ProductImage
                      src={heroImages[2]}
                      alt={heroProducts[2]?.name ?? 'Apparel'}
                      initial="F"
                      eager
                    />
                    <span className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-paper text-ink transition-colors group-hover:bg-clay group-hover:text-paper">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                </div>
              </div>

              <div className="absolute -left-3 bottom-24 hidden w-44 -rotate-3 border border-line bg-surface p-4 shadow-[0_24px_50px_-40px_rgba(24,21,16,0.6)] sm:block lg:-left-8">
                <p className="eyebrow text-[0.68rem]">The promise</p>
                <p className="mt-2 font-display text-lg leading-tight">Free shipping over $100</p>
                <p className="mt-1.5 text-[0.68rem] leading-relaxed text-ink-soft">
                  Packed by hand, sent with care.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Promises */}
        <section className="border-y border-line bg-surface">
          <div className="shell grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {promises.map((promise) => {
              const Icon = promise.icon;
              return (
                <div key={promise.title} className="flex items-start gap-4 py-6 sm:px-7 sm:first:pl-0 sm:last:pr-0">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-clay" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">{promise.title}</p>
                    <p className="mt-1 text-xs text-ink-soft">{promise.copy}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* --------------------------------------------------- Collections */}
        <section className="shell py-20 lg:py-28">
          <div className="reveal flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Browse by room and ritual</p>
              <h2 className="display mt-3 text-[clamp(2.4rem,4.5vw,3.9rem)]">The collections</h2>
            </div>
            <Link
              to="/categories"
              className="link-underline shrink-0 text-sm font-medium text-ink-soft hover:text-ink"
            >
              All collections <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections.length > 0
              ? collections.map((category, index) => (
                  <Link
                    key={category.id}
                    to={`/products?category=${encodeURIComponent(category.slug)}`}
                    className="reveal media media-zoom group relative aspect-[4/3]"
                  >
                    <ProductImage
                      src={categoryImage(category.slug, index)}
                      alt={category.name}
                      initial={category.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-paper">
                      <div>
                        <p className="text-[0.68rem] uppercase tracking-[0.2em] text-paper/65">
                          {String(index + 1).padStart(2, '0')}
                        </p>
                        <h3 className="mt-1 font-display text-2xl leading-tight">{category.name}</h3>
                        <p className="mt-1 text-xs text-paper/70">
                          {category.products_count ?? 0} piece{(category.products_count ?? 0) === 1 ? '' : 's'}
                        </p>
                      </div>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-paper/40 transition-colors group-hover:border-paper group-hover:bg-paper group-hover:text-ink">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                ))
              : [...Array(6)].map((_, index) => (
                  <div key={index} className="aspect-[4/3] animate-pulse bg-paper-deep" />
                ))}
          </div>
        </section>

        {/* ------------------------------------------------------ New in */}
        <section className="border-t border-line bg-paper-deep/40 py-20 lg:py-28">
          <div className="shell">
            <div className="reveal flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Just landed</p>
                <h2 className="display mt-3 text-[clamp(2.4rem,4.5vw,3.9rem)]">New in the shop</h2>
              </div>
              <Link to="/products" className="btn btn-secondary shrink-0">
                View all products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
                {[...Array(4)].map((_, index) => (
                  <div key={index}>
                    <div className="aspect-[4/5] animate-pulse bg-paper-deep" />
                    <div className="mt-4 h-4 w-2/3 animate-pulse bg-paper-deep" />
                    <div className="mt-2 h-3 w-1/3 animate-pulse bg-paper-deep" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
                {products.slice(0, 4).map((product) => (
                  <div key={product.id} className="reveal">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* --------------------------------------------------- Editorial */}
        <section className="bg-ink py-20 text-paper lg:py-28">
          <div className="shell">
            <div className="reveal grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
              <div>
                <p className="eyebrow text-paper/50">The FORMA point of view</p>
                <h2 className="display mt-4 text-[clamp(2.6rem,5.4vw,4.8rem)]">
                  Buy less.
                  <br />
                  <span className="display-italic text-sand">Choose well.</span>
                </h2>
              </div>
              <div className="flex flex-col justify-end">
                <p className="max-w-lg text-base leading-relaxed text-paper/70">
                  We keep the edit small on purpose. Every piece earns its place: honest materials,
                  repairable construction, and a shape that still feels right years from now.
                </p>
                <div className="mt-10 grid gap-8 border-t border-paper/15 pt-8 sm:grid-cols-3">
                  {[
                    ['01', 'Small edit', 'Fifteen pieces, not fifteen hundred.'],
                    ['02', 'Made to keep', 'Materials chosen to age, not expire.'],
                    ['03', 'Sent with care', 'Packed by hand, tracked door to door.'],
                  ].map(([number, title, copy]) => (
                    <div key={number}>
                      <p className="font-display text-sm text-clay-soft">{number}</p>
                      <p className="mt-2 font-display text-lg leading-tight">{title}</p>
                      <p className="mt-2 text-xs leading-relaxed text-paper/55">{copy}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- Split feature */}
        <section className="shell grid items-center gap-10 py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
          <div className="reveal media media-zoom aspect-[5/4]">
            <ProductImage
              src={categoryImage('maison-jardin', 0)}
              alt="A quiet corner of the home"
              initial="F"
            />
          </div>
          <div className="reveal">
            <p className="eyebrow">For the everyday</p>
            <h2 className="display mt-3 text-[clamp(2.2rem,4vw,3.4rem)]">
              A home that feels
              <br />
              <span className="display-italic text-clay">finished.</span>
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink-soft">
              Lamps that warm a corner. Ceramics with a little weight in the hand. Linen that gets better
              with every wash. Small things, chosen properly.
            </p>
            <ul className="mt-7 space-y-3 border-t border-line pt-6 text-sm text-ink-soft">
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 rounded-full bg-clay" aria-hidden="true" />
                Free shipping and 30-day returns on everything
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 rounded-full bg-clay" aria-hidden="true" />
                Real photography, real stock, no surprises
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 rounded-full bg-clay" aria-hidden="true" />
                One account for orders, tracking and returns
              </li>
            </ul>
            <Link to="/products?category=maison-jardin" className="btn btn-primary mt-8">
              Shop home &amp; garden
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
