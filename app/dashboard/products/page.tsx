'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Package } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { cn, formatMoney } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { productsApi } from '@/lib/api';
import type { Product } from '@/lib/types';

export default function ProductsPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    if (!token) return;
    productsApi.list(token).then(setProducts);
  }, [token]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Products</h1>
        <Link href="/dashboard/products/new" className={cn(buttonVariants({ variant: 'accent' }))}>
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Package className="h-4 w-4" /> {products?.length ?? '…'} product{products?.length === 1 ? '' : 's'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {products === null ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : products.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No products yet.{' '}
              <Link href="/dashboard/products/new" className="text-accent hover:underline">
                Add your first one
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {products.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/dashboard/products/${p.id}`}
                    className="flex items-center justify-between gap-4 py-3 text-sm hover:bg-secondary/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="truncate font-mono text-xs text-muted-foreground">/products/{p.slug}</p>
                    </div>
                    <Badge variant={p.stock > 0 ? 'secondary' : 'destructive'}>
                      {p.stock > 0 ? `${p.stock} in stock` : 'out of stock'}
                    </Badge>
                    {!p.isActive && <Badge variant="outline">hidden</Badge>}
                    <span className="price-tag">{formatMoney(p.priceCents, p.currency)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
