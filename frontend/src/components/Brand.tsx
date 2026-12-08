import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

export function Wordmark({
  className,
  asLink = true,
  tone = 'ink',
}: {
  className?: string;
  asLink?: boolean;
  tone?: 'ink' | 'paper';
}) {
  const content = (
    <>
      <span className="font-display text-[1.55rem] font-semibold leading-none tracking-[-0.055em]">FORMA</span>
      <span className="mb-0.5 inline-block h-1.5 w-1.5 rounded-full bg-clay" aria-hidden="true" />
    </>
  );

  if (!asLink) {
    return (
      <span
        className={clsx(
          'inline-flex items-baseline gap-1.5',
          tone === 'paper' ? 'text-paper' : 'text-ink',
          className,
        )}
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      to="/"
      aria-label="FORMA home"
      className={clsx(
        'inline-flex items-baseline gap-1.5 transition-opacity hover:opacity-70',
        tone === 'paper' ? 'text-paper' : 'text-ink',
        className,
      )}
    >
      {content}
    </Link>
  );
}
