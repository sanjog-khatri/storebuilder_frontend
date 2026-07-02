'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/lib/auth-context';
import { ApiRequestError, productsApi } from '@/lib/api';
import { centsToDollarsInput, dollarsToCents } from '@/lib/utils';
import type { Product } from '@/lib/types';

export function ProductForm({ product }: { product?: Product }) {
  const { token } = useAuth();
  const router = useRouter();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(product ? centsToDollarsInput(product.priceCents) : '');
  const [compareAt, setCompareAt] = useState(
    product?.compareAtCents ? centsToDollarsInput(product.compareAtCents) : '',
  );
  const [images, setImages] = useState((product?.images ?? []).join('\n'));
  const [category, setCategory] = useState(product?.category ?? '');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [stock, setStock] = useState(String(product?.stock ?? 0));
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      const payload = {
        name,
        description: description || undefined,
        priceCents: dollarsToCents(price),
        compareAtCents: compareAt ? dollarsToCents(compareAt) : undefined,
        images: images
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        category: category || undefined,
        sku: sku || undefined,
        stock: Number(stock) || 0,
        isActive,
      };

      if (isEdit && product) {
        await productsApi.update(token, product.id, payload);
        toast.success('Product updated');
      } else {
        await productsApi.create(token, payload);
        toast.success('Product added');
      }
      router.push('/dashboard/products');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiRequestError ? err.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!token || !product) return;
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await productsApi.remove(token, product.id);
      toast.success('Product deleted');
      router.push('/dashboard/products');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiRequestError ? err.message : 'Could not delete product');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? 'Edit product' : 'Add product'}</CardTitle>
          <CardDescription>
            {isEdit ? `/products/${product?.slug}` : 'The URL slug is generated from the name automatically.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Hand-thrown Terracotta Vase" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (USD)</Label>
              <Input
                id="price"
                required
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="45.00"
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="compareAt">Compare-at price</Label>
              <Input
                id="compareAt"
                inputMode="decimal"
                value={compareAt}
                onChange={(e) => setCompareAt(e.target.value)}
                placeholder="59.00 (optional)"
                className="font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="stock">Stock</Label>
              <Input
                id="stock"
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="optional" className="font-mono" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <Input id="category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Pottery" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="images">Image URLs (one per line)</Label>
            <Textarea
              id="images"
              value={images}
              onChange={(e) => setImages(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="font-mono text-xs"
            />
          </div>

          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
            <div>
              <p className="text-sm font-medium">Active</p>
              <p className="text-xs text-muted-foreground">Inactive products are hidden from your storefront</p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <Button type="submit" variant="accent" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? 'Save changes' : 'Add product'}
          </Button>
          {isEdit && (
            <Button type="button" variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          )}
        </CardFooter>
      </Card>
    </form>
  );
}
