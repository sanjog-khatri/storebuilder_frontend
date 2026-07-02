'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Store as StoreIcon, ExternalLink, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { productsApi, storesApi } from '@/lib/api';
import type { Product, Store } from '@/lib/types';

const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'yourapp.com').replace(/:\d+$/, '');
const PROTOCOL = ROOT_DOMAIN.startsWith('localhost') ? 'http' : 'https';

export default function DashboardOverviewPage() {
  const { token, user } = useAuth();
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    if (!user?.store) {
      setLoading(false);
      return;
    }
    Promise.all([storesApi.getMine(token), productsApi.list(token)])
      .then(([s, p]) => {
        setStore(s);
        setProducts(p);
      })
      .finally(() => setLoading(false));
  }, [token, user]);

  if (!user?.store) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
        <StoreIcon className="mb-4 h-8 w-8 text-muted-foreground" />
        <h1 className="font-display text-xl font-semibold">You haven&rsquo;t created a store yet</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Pick a name and a subdomain to open your storefront. It takes about a minute.
        </p>
        <Link href="/dashboard/store" className={cn(buttonVariants({ variant: 'accent' }), 'mt-6')}>
          <Plus className="h-4 w-4" /> Create your store
        </Link>
      </div>
    );
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  const activeCount = products.filter((p) => p.isActive).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">{store?.name}</h1>
          <a
            href={`${PROTOCOL}://${store?.subdomain}.${ROOT_DOMAIN}`}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 font-mono text-sm text-accent hover:underline"
          >
            {store?.subdomain}.{ROOT_DOMAIN} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <Badge variant={store?.isPublished ? 'accent' : 'secondary'}>
          {store?.isPublished ? 'Live' : 'Unpublished'}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Products</CardDescription>
            <CardTitle className="font-mono text-3xl">{products.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">{activeCount} active</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Out of stock</CardDescription>
            <CardTitle className="font-mono text-3xl">{outOfStock}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">across all products</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Status</CardDescription>
            <CardTitle className="font-display text-xl">{store?.isPublished ? 'Published' : 'Draft'}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            <Link href="/dashboard/store" className="hover:text-accent hover:underline">
              Manage in store settings
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Package className="h-4 w-4" /> Recent products
            </CardTitle>
            <Link href="/dashboard/products" className="text-sm text-accent hover:underline">
              View all
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No products yet.{' '}
              <Link href="/dashboard/products/new" className="text-accent hover:underline">
                Add your first one
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {products.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                  <span>{p.name}</span>
                  <span className="price-tag">${(p.priceCents / 100).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
