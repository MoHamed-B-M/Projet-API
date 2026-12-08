import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Wordmark } from './Brand';

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  quote: string;
  quoteAttribution: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  image,
  quote,
  quoteAttribution,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden lg:block">
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-ink/20" />
        <div className="relative z-10 flex h-full flex-col justify-between p-10 text-paper xl:p-14">
          <Wordmark tone="paper" />
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.24em] text-paper/60">From the shop</p>
            <blockquote className="mt-4 max-w-md font-display text-[clamp(1.8rem,2.6vw,2.6rem)] leading-[1.05]">
              “{quote}”
            </blockquote>
            <p className="mt-5 text-xs uppercase tracking-[0.18em] text-paper/55">{quoteAttribution}</p>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between">
          <Wordmark className="lg:hidden" />
          <Link
            to="/"
            className="link-underline ml-auto text-sm text-ink-soft transition-colors hover:text-ink"
          >
            Back to shop
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display mt-3 text-[clamp(2.4rem,4.5vw,3.6rem)]">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 text-sm text-ink-soft">{footer}</div>
        </div>
      </main>
    </div>
  );
}
