import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, Check, Eye, EyeOff } from 'lucide-react';
import { clsx } from 'clsx';
import { authApi, meApi } from '../lib/api';
import { useAuthStore } from '../lib/store';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { AuthShell } from '../components/AuthShell';

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  terms: boolean;
};

export function Register() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    defaultValues: { name: '', email: '', password: '', password_confirmation: '', terms: false },
  });

  const password = watch('password') || '';
  const passwordRequirements = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number', met: /\d/.test(password) },
  ];
  const strength = passwordRequirements.filter((requirement) => requirement.met).length;

  const onSubmit = async (data: RegisterForm) => {
    setError(null);
    try {
      const response = await authApi.register({
        name: data.name,
        email: data.email,
        password: data.password,
        password_confirmation: data.password_confirmation,
      });
      localStorage.setItem('token', response.data.token);
      const me = await meApi.get();
      login(response.data.token, me.data as any);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <AuthShell
      eyebrow="New account"
      title="Join the shop."
      subtitle="One account for the bag, your order history and the occasional letter. No noise."
      image="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1400&q=80"
      quote="A small edit, chosen properly, outlives any season."
      quoteAttribution="Notes from the studio"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-ink underline underline-offset-4 hover:text-clay">
            Sign in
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
            <Label htmlFor="name" required>
              Full name
            </Label>
            <Input
              id="name"
              placeholder="Your name"
              autoComplete="name"
              error={errors.name?.message}
              {...register('name', {
                required: 'Full name is required',
                minLength: { value: 2, message: 'Name must be at least 2 characters' },
              })}
            />
          </div>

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
                placeholder="Create a password"
                autoComplete="new-password"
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

            {password && (
              <div className="mt-3 space-y-2">
                <div className="h-1 overflow-hidden bg-paper-deep">
                  <div
                    className={clsx(
                      'h-full transition-all duration-300',
                      strength <= 1 ? 'bg-clay' : strength <= 2 ? 'bg-sand' : strength === 3 ? 'bg-moss' : 'bg-olive',
                    )}
                    style={{ width: `${(strength / 4) * 100}%` }}
                  />
                </div>
                <ul className="grid gap-1 sm:grid-cols-2">
                  {passwordRequirements.map((requirement) => (
                    <li
                      key={requirement.label}
                      className={clsx(
                        'flex items-center gap-1.5 text-[0.68rem]',
                        requirement.met ? 'text-olive' : 'text-ink-soft',
                      )}
                    >
                      <Check
                        className={clsx('h-3 w-3', requirement.met ? 'opacity-100' : 'opacity-30')}
                        aria-hidden="true"
                      />
                      {requirement.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="password_confirmation" required>
              Confirm password
            </Label>
            <Input
              type="password"
              id="password_confirmation"
              placeholder="Repeat your password"
              autoComplete="new-password"
              error={errors.password_confirmation?.message}
              {...register('password_confirmation', {
                required: 'Please confirm your password',
                validate: (value) => value === password || 'Passwords do not match',
              })}
            />
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-ink-soft">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[#b4471f]"
                {...register('terms', { required: 'You must accept the terms and conditions' })}
              />
              <span>
                I agree to the <span className="text-ink underline underline-offset-2">Terms of Service</span>{' '}
                and <span className="text-ink underline underline-offset-2">Privacy Policy</span>.
              </span>
            </label>
            {errors.terms && <p className="error-message">{errors.terms.message}</p>}
          </div>

          <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
            Create account
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
