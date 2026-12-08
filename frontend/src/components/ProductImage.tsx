import { clsx } from 'clsx';

interface ProductImageProps {
  src?: string | null;
  alt: string;
  initial?: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
}

export function ProductImage({ src, alt, initial, className, eager = false, sizes }: ProductImageProps) {
  if (!src) {
    return (
      <div className={clsx('media-fallback', className)} role="img" aria-label={alt}>
        <span aria-hidden="true">{(initial || alt || 'F').charAt(0).toUpperCase()}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      sizes={sizes}
      className={clsx('img-cover', className)}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}
