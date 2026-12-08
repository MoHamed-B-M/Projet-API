import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  Search,
  User,
  LogOut,
  ShoppingBag,
  Menu,
  X,
  Package,
  ArrowRight,
  LayoutDashboard,
} from 'lucide-react';
import { useAuthStore, useUIStore, useCartStore } from '../lib/store';
import { CartDrawer } from './CartDrawer';
import { Wordmark } from './Brand';

const announcements = [
  'Complimentary shipping over $100',
  '30-day returns, no questions',
  'New season, now in the shop',
  'Secure checkout',
];

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { toggleCart, isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();
  const cartCount = useCartStore((s) => s.items.reduce((sum, item) => sum + item.quantity, 0));
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setUserMenuOpen(false);
    closeMobileMenu();
  }, [location.pathname, closeMobileMenu]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!userMenuRef.current?.contains(event.target as Node)) setUserMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [userMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { href: '/products', label: 'Shop' },
    { href: '/categories', label: 'Collections' },
    { href: '/orders', label: 'Orders' },
  ];

  const isActive = (href: string) =>
    href === '/' ? location.pathname === '/' : location.pathname.startsWith(href);

  const accountLinks = [
    ...(user?.role === 'admin'
      ? [{ href: '/admin', label: 'Admin dashboard', icon: LayoutDashboard }]
      : []),
    ...(user?.role === 'vendor'
      ? [{ href: '/vendor', label: 'Vendor dashboard', icon: LayoutDashboard }]
      : []),
    { href: '/account', label: 'Account', icon: User },
    { href: '/orders', label: 'Orders', icon: Package },
  ];

  return (
    <>
      <div className="marquee bg-clay text-paper" aria-hidden="true">
        <div className="marquee-track py-2">
          {[...announcements, ...announcements].map((message, index) => (
            <span
              key={`${message}-${index}`}
              className="flex items-center whitespace-nowrap px-6 text-[0.68rem] font-semibold uppercase tracking-[0.22em]"
            >
              {message}
              <span className="ml-12 inline-block h-1 w-1 rounded-full bg-paper/50" />
            </span>
          ))}
        </div>
      </div>

      <header
        className={clsx(
          'sticky top-0 z-40 border-b bg-paper/85 backdrop-blur-xl transition-[border-color,box-shadow] duration-300',
          scrolled ? 'border-line shadow-[0_18px_40px_-38px_rgba(24,21,16,0.55)]' : 'border-transparent',
        )}
      >
        <div className="shell flex h-[4.6rem] items-center justify-between gap-6">
          <div className="flex items-center gap-10">
            <Wordmark />
            <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={clsx(
                    'link-underline text-[0.8rem] font-medium tracking-[0.04em] transition-colors',
                    isActive(link.href) ? 'text-ink' : 'text-ink-soft hover:text-ink',
                  )}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/products"
              aria-label="Search products"
              className="grid h-11 w-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink"
            >
              <Search className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
            </Link>

            <div className="relative hidden md:block" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((open) => !open)}
                aria-label="Account menu"
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
                className={clsx(
                  'grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-paper-deep hover:text-ink',
                  userMenuOpen ? 'bg-paper-deep text-ink' : 'text-ink-soft',
                )}
              >
                <User className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
              </button>

              <div
                className={clsx(
                  'absolute right-0 top-[calc(100%+0.65rem)] w-64 origin-top-right border border-line bg-surface p-2 shadow-[0_30px_60px_-40px_rgba(24,21,16,0.6)] transition duration-200',
                  userMenuOpen
                    ? 'pointer-events-auto translate-y-0 opacity-100'
                    : 'pointer-events-none -translate-y-1 opacity-0',
                )}
              >
                {isAuthenticated ? (
                  <>
                    <div className="border-b border-line px-3 pb-3 pt-2">
                      <p className="truncate font-display text-lg leading-tight">{user?.name}</p>
                      <p className="mt-0.5 truncate text-xs text-ink-soft">{user?.email}</p>
                      <p className="eyebrow mt-2 text-[0.68rem]">{user?.role}</p>
                    </div>
                    <nav className="py-1" aria-label="Account navigation">
                      {accountLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                          <Link
                            key={link.href}
                            to={link.href}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-paper hover:text-ink"
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                            {link.label}
                          </Link>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-sm text-clay transition-colors hover:bg-paper"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Sign out
                      </button>
                    </nav>
                  </>
                ) : (
                  <div className="p-3">
                    <p className="font-display text-lg leading-tight">Welcome to FORMA</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                      Sign in to check out and follow your orders.
                    </p>
                    <div className="mt-4 space-y-2">
                      <Link
                        to="/login"
                        onClick={() => setUserMenuOpen(false)}
                        className="btn btn-primary w-full"
                      >
                        Sign in
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setUserMenuOpen(false)}
                        className="btn btn-secondary w-full"
                      >
                        Create account
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={toggleCart}
              className="group ml-1 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-paper transition-colors hover:bg-clay"
              aria-label={`Open cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            >
              <ShoppingBag className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
              <span className="text-xs font-semibold tabular-nums">{cartCount}</span>
            </button>

            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink md:hidden"
              onClick={toggleMobileMenu}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={clsx(
          'fixed inset-0 z-50 md:hidden',
          isMobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!isMobileMenuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile menu"
      >
        <div
          className={clsx(
            'absolute inset-0 bg-ink/40 transition-opacity duration-300',
            isMobileMenuOpen ? 'opacity-100' : 'opacity-0',
          )}
          onClick={closeMobileMenu}
        />
        <div
          className={clsx(
            'absolute inset-y-0 right-0 flex w-[min(88vw,23rem)] flex-col bg-paper shadow-2xl transition-transform duration-400 ease-[var(--ease-out-soft)]',
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full',
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <Wordmark />
            <button
              type="button"
              onClick={closeMobileMenu}
              className="grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-paper-deep hover:text-ink"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-5 py-6" aria-label="Mobile navigation">
            <p className="eyebrow">Browse</p>
            <div className="mt-4 flex flex-col">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-between border-b border-line py-4 font-display text-3xl leading-none text-ink"
                >
                  {link.label}
                  <ArrowRight className="h-5 w-5 text-ink-soft" aria-hidden="true" />
                </Link>
              ))}
            </div>

            <p className="eyebrow mt-10">Account</p>
            <div className="mt-4 space-y-1">
              {isAuthenticated ? (
                <>
                  {accountLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        to={link.href}
                        onClick={closeMobileMenu}
                        className="flex items-center gap-3 py-2.5 text-sm text-ink-soft hover:text-ink"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {link.label}
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      closeMobileMenu();
                    }}
                    className="flex items-center gap-3 py-2.5 text-sm text-clay"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMobileMenu} className="btn btn-primary mt-2 w-full">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={closeMobileMenu} className="btn btn-secondary mt-2 w-full">
                    Create account
                  </Link>
                </>
              )}
            </div>
          </nav>

          <div className="border-t border-line p-5">
            <button
              type="button"
              onClick={() => {
                toggleCart();
                closeMobileMenu();
              }}
              className="btn btn-clay w-full"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              View cart ({cartCount})
            </button>
          </div>
        </div>
      </div>

      <CartDrawer />
    </>
  );
}
