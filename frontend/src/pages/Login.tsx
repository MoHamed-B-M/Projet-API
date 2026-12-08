import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { authApi, meApi } from '../lib/api';
import { useAuthStore } from '../lib/store';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { AuthShell } from '../components/AuthShell';

type LoginForm = { email: string; password: string };

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginForm) => {
    setError(null);
    try {
      const response = await authApi.login(data);
      localStorage.setItem('token', response.data.token);
      const me = await meApi.get();
      login(response.data.token, me.data as any);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    }
  };

  const fillDemo = (email: string) => {
    setValue('email', email);
    setValue('password', 'password');
    setError(null);
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to FORMA."
      subtitle="Your bag, your orders and your details — all in one quiet place."
      image="https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1400&q=80"
      quote="The pieces we keep are the ones that quietly do their job."
      quoteAttribution="The FORMA point of view"
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-semibold text-ink underline underline-offset-4 hover:text-clay">
            Create an account
          </Link>
        </>
      }
    >
      <div className="border border-line bg-surface p-6 sm:p-8">
        {error && (
          <div
            className="mb-6 flex items-start gap-3 border border-clay/30 bg-clay-soft/50 p-4 text-sm text-clay-deep"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <Label htmlFor="email" required>
              Email address
            </Label>
            <Input
              type="email"
              id="email"
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
            />
          </div>

          <div>
            <Label htmlFor="password" required>
              Password
            </Label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                className="pr-12"
                error={errors.password?.message}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition-colors hover:text-ink"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            Sign in
          </Button>
        </form>

        <div className="mt-5 border border-dashed border-line">
          <p className="border-b border-line px-4 py-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink-soft">
            Demo access
          </p>
          <div className="grid grid-cols-2 divide-x divide-line">
            <button
              type="button"
              onClick={() => fillDemo('customer@forma.shop')}
              className="px-4 py-3 text-left transition-colors hover:bg-paper"
            >
              <span className="block text-xs font-semibold text-ink">Shop as customer</span>
              <span className="mt-0.5 block text-[0.68rem] text-ink-soft">customer@forma.shop</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@admin.com')}
              className="px-4 py-3 text-left transition-colors hover:bg-paper"
            >
              <span className="block text-xs font-semibold text-ink">Admin dashboard</span>
              <span className="mt-0.5 block text-[0.68rem] text-ink-soft">admin@admin.com</span>
            </button>
          </div>
          <p className="border-t border-line px-4 py-2 text-[0.68rem] text-ink-soft">
            Click to fill — every demo account uses the password{' '}
            <span className="font-semibold text-ink">password</span>.
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
