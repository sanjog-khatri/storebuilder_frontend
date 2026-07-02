import Link from 'next/link';
import type { Store } from '@/lib/types';

export function StoreHeader({ store, subdomain }: { store: Store; subdomain: string }) {
  return (
    <header className="border-b border-border bg-card">
      <div className="container flex flex-col items-center gap-3 py-10 text-center">
        {store.logoUrl && (
          // Product/store images come from arbitrary seller-provided URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={store.logoUrl}
            alt={store.name}
            className="h-16 w-16 rounded-full border border-border object-cover"
          />
        )}
        <Link href={`/store/${subdomain}`} className="font-display text-2xl font-semibold tracking-tight">
          {store.name}
        </Link>
        {store.description && (
          <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">{store.description}</p>
        )}
      </div>
    </header>
  );
}
