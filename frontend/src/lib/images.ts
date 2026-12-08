import type { Product } from './api';

/**
 * Editorial imagery used for category tiles. Product photography comes from
 * the API; these are only used for category surfaces and as a graceful
 * fallback when a product has no image of its own.
 */
export const categoryImages: Record<string, string> = {
  electronique:
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80',
  vetements:
    'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1200&q=80',
  'maison-jardin':
    'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
  smartphones:
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
  ordinateurs:
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80',
  hommes:
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80',
  femmes:
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80',
};

const fallbackImages = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80',
];

export function categoryImage(slug?: string | null, seed = 0): string | null {
  if (slug && categoryImages[slug]) return categoryImages[slug];
  return fallbackImages[seed % fallbackImages.length] ?? null;
}

export function productImage(product?: Pick<Product, 'image' | 'category' | 'id'> | null): string | null {
  if (!product) return null;
  if (product.image) return product.image;
  return categoryImage(product.category?.slug, product.id ?? 0);
}
