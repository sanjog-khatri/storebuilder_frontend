'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ProductForm } from '@/components/dashboard/product-form';
import { useAuth } from '@/lib/auth-context';
import { productsApi } from '@/lib/api';
import type { Product } from '@/lib/types';

export default function EditProductPage() {
  const { token } = useAuth();
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || !params.id) return;
    productsApi
      .get(token, params.id)
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [token, params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!product) {
    return <p className="text-sm text-muted-foreground">Product not found.</p>;
  }

  return <ProductForm product={product} />;
}
