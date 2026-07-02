import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { publicApi, ApiRequestError } from '@/lib/api';
import { formatMoney } from '@/lib/utils';

export const revalidate = 3600;

type Params = Promise<{ subdomain: string; slug: string }>;

export async function generateStaticParams() {
  try {
    const stores = await publicApi.listStores();
    const params: { subdomain: string; slug: string }[] = [];
    for (const s of stores) {
      const store = await publicApi.getStore(s.subdomain).catch(() => null);
      if (!store) continue;
      for (const product of store.products) {
        params.push({ subdomain: s.subdomain, slug: product.slug });
      }
    }
    return params;
  } catch {
    return [];
  }
}

async function getProductOr404(subdomain: string, slug: string) {
  try {
    return await publicApi.getProduct(subdomain, slug);
  } catch (err) {
    if (err instanceof ApiRequestError && err.statusCode === 404) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { subdomain, slug } = await params;
  const { seo } = await getProductOr404(subdomain, slug);
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonicalUrl },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: seo.canonicalUrl,
      type: 'website',
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { subdomain, slug } = await params;
  const { product, store, seo } = await getProductOr404(subdomain, slug);

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(seo.jsonLd) }}
      />

      <div className="container py-6">
        <Link
          href={`/store/${subdomain}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {store.name}
        </Link>
      </div>

      <main className="container grid gap-10 pb-16 sm:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-lg bg-secondary">
          {product.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
              no image
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {product.category && (
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {product.category}
            </span>
          )}
          <h1 className="font-display text-3xl font-semibold leading-tight">{product.name}</h1>

          <div className="flex items-center gap-3">
            <span className="price-tag text-base">{formatMoney(product.priceCents, product.currency)}</span>
            {product.compareAtCents && product.compareAtCents > product.priceCents && (
              <span className="font-mono text-sm text-muted-foreground line-through">
                {formatMoney(product.compareAtCents, product.currency)}
              </span>
            )}
          </div>

          <p className="font-mono text-xs text-muted-foreground">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            {product.sku ? ` · SKU ${product.sku}` : ''}
          </p>

          {product.description && (
            <p className="leading-relaxed text-muted-foreground">{product.description}</p>
          )}
        </div>
      </main>
    </div>
  );
}
