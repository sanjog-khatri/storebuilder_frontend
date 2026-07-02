import Link from 'next/link';
import { formatMoney } from '@/lib/utils';
import type { Product } from '@/lib/types';

export function ProductCard({ product, subdomain }: { product: Product; subdomain: string }) {
  const image = product.images[0];
  return (
    <Link
      href={`/store/${subdomain}/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
    >
      <div className="aspect-square w-full overflow-hidden bg-secondary">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
            no image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-medium leading-snug">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between">
          <span className="price-tag">{formatMoney(product.priceCents, product.currency)}</span>
          {product.stock === 0 && (
            <span className="font-mono text-xs uppercase text-destructive">sold out</span>
          )}
        </div>
      </div>
    </Link>
  );
}
