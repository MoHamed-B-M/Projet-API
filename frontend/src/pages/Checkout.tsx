import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, LockKeyhole, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartStore, useAuthStore } from '../lib/store';
import { ordersApi } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ProductImage } from '../components/ProductImage';
import { money } from '../lib/format';

type CheckoutFormData = {
  full_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
};

const FREE_SHIPPING = 100;

export function Checkout() {
  const navigate = useNavigate();
  const { items, clearCart, getSubtotal } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const [processing, setProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [form, setForm] = useState<CheckoutFormData>({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
    country: 'US',
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      setForm((current) => ({
        ...current,
        full_name: user.name || current.full_name,
        email: user.email || current.email,
      }));
    }
  }, [isAuthenticated, user]);

  const subtotal = getSubtotal();
  const tax = subtotal * 0.2;
  const shipping = subtotal > FREE_SHIPPING ? 0 : 5.99;
  const total = subtotal + tax + shipping;

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isAuthenticated) {
      toast.error('Sign in to place your order.');
      navigate('/login');
      return;
    }

    setProcessing(true);
    try {
      const response = await ordersApi.create({
        items: items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
        shipping_address: {
          name: form.full_name,
          street: form.address,
          city: form.city,
          postal_code: form.postal_code,
          country: form.country,
        },
        notes: '',
      });
      const payload: any = response.data;
      const created = payload?.data ?? payload;
      setOrderId(created?.number ?? String(created?.id ?? ''));
      setOrderSuccess(true);
      clearCart();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Order failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (items.length === 0 && !orderSuccess) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <main className="shell flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full border border-line bg-surface text-ink-soft">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="eyebrow mt-8">Checkout</p>
          <h1 className="display mt-3 text-5xl">Your bag is empty.</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
            Add a piece or two before checking out. The edit is right this way.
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

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <main className="shell flex min-h-[65vh] items-center justify-center py-16">
          <div className="w-full max-w-lg border border-line bg-surface p-10 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-olive/10 text-olive">
              <Check className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="eyebrow mt-7">Order confirmed</p>
            <h1 className="display mt-3 text-5xl">Thank you.</h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Your order{' '}
              <span className="font-semibold text-ink">{orderId ? `#${orderId}` : ''}</span> is in. We'll
              send a confirmation to your inbox and pack it by hand.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/orders" className="btn btn-primary">
                View your orders
              </Link>
              <Link to="/products" className="btn btn-secondary">
                Keep shopping
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const set = (key: keyof CheckoutFormData) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="shell py-10 lg:py-14">
        <div className="border-b border-line pb-6">
          <p className="eyebrow">Almost there</p>
          <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h1 className="display text-[clamp(2.4rem,5vw,3.8rem)]">Checkout</h1>
            <Link to="/cart" className="link-underline text-sm text-ink-soft hover:text-ink">
              Back to bag
            </Link>
          </div>
        </div>

        {!isAuthenticated && (
          <div className="mt-6 flex flex-col items-start justify-between gap-4 border border-clay/30 bg-clay-soft/40 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-ink">Sign in to place your order</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                Orders are tied to your account so you can track and return them later.
              </p>
            </div>
            <Link to="/login" className="btn btn-primary btn-sm shrink-0">
              Sign in
            </Link>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          <form onSubmit={onSubmit} className="min-w-0 border border-line bg-surface p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-semibold text-paper">
                1
              </span>
              <h2 className="font-display text-2xl leading-none">Shipping details</h2>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <Label htmlFor="full_name" required>
                  Full name
                </Label>
                <Input id="full_name" value={form.full_name} onChange={set('full_name')} required autoComplete="name" />
              </div>
              <div>
                <Label htmlFor="email" required>
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <Label htmlFor="phone" required>
                  Phone
                </Label>
                <Input id="phone" value={form.phone} onChange={set('phone')} required autoComplete="tel" />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="address" required>
                  Street address
                </Label>
                <Input
                  id="address"
                  value={form.address}
                  onChange={set('address')}
                  required
                  autoComplete="street-address"
                />
              </div>
              <div>
                <Label htmlFor="city" required>
                  City
                </Label>
                <Input id="city" value={form.city} onChange={set('city')} required autoComplete="address-level2" />
              </div>
              <div>
                <Label htmlFor="postal_code" required>
                  Postal code
                </Label>
                <Input
                  id="postal_code"
                  value={form.postal_code}
                  onChange={set('postal_code')}
                  required
                  autoComplete="postal-code"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="country" required>
                  Country
                </Label>
                <select id="country" value={form.country} onChange={set('country')} className="input">
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="UK">United Kingdom</option>
                  <option value="FR">France</option>
                  <option value="DE">Germany</option>
                </select>
              </div>
            </div>

            <div className="mt-8 border-t border-line pt-6">
              <Button type="submit" size="lg" className="w-full whitespace-normal" disabled={processing}>
                {processing ? 'Placing order…' : `Place order · ${money(total)}`}
              </Button>
              <p className="mt-4 flex items-center justify-center gap-2 text-center text-[0.68rem] text-ink-soft">
                <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                Secure, token-protected checkout
              </p>
            </div>
          </form>

          <aside className="h-fit min-w-0 border border-line bg-surface p-6 lg:sticky lg:top-28">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-semibold text-paper">
                2
              </span>
              <h2 className="font-display text-2xl leading-none">Your order</h2>
            </div>

            <ul className="mt-6 divide-y divide-line border-y border-line">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-3 py-4">
                  <div className="media aspect-[4/5] w-14 shrink-0">
                    <ProductImage src={item.image} alt={item.name} initial={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base leading-tight">{item.name}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm tabular-nums">{money(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="tabular-nums">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Tax (20%)</dt>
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
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
