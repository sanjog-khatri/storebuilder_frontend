import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { publicApi, ApiRequestError } from '@/lib/api';
import { StoreHeader } from '@/components/storefront/store-header';
import { ProductCard } from '@/components/storefront/product-card';

export const revalidate = 3600;

type Params = Promise<{ subdomain: string }>;

export async function generateStaticParams() {
  try {
    const stores = await publicApi.listStores();
    return stores.map((s) => ({ subdomain: s.subdomain }));
  } catch {
    // Backend unreachable at build time — fall back to on-demand rendering
    // for every subdomain instead of failing the whole build.
    return [];
  }
}

async function getStoreOr404(subdomain: string) {
  try {
    return await publicApi.getStore(subdomain);
  } catch (err) {
    if (err instanceof ApiRequestError && err.statusCode === 404) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { subdomain } = await params;
  const store = await getStoreOr404(subdomain);
  return {
    title: store.seo.title,
    description: store.seo.description,
    alternates: { canonical: store.seo.canonicalUrl },
    openGraph: {
      title: store.seo.title,
      description: store.seo.description,
      url: store.seo.canonicalUrl,
      type: 'website',
      images: store.seo.ogImage ? [{ url: store.seo.ogImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: store.seo.title,
      description: store.seo.description,
    },
  };
}

export default async function StorefrontPage({ params }: { params: Params }) {
  const { subdomain } = await params;
  const store = await getStoreOr404(subdomain);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    name: store.name,
    url: store.seo.canonicalUrl,
    description: store.seo.description,
  };

  return (
    <div className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StoreHeader store={store} subdomain={subdomain} />
      <main className="container py-10">
        {store.products.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">This store hasn&rsquo;t added any products yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {store.products.map((product) => (
              <ProductCard key={product.id} product={product} subdomain={subdomain} />
            ))}
          </div>
        )}
      </main>
      <footer className="border-t border-border py-6 text-center font-mono text-xs text-muted-foreground">
        Powered by Store Builder
      </footer>
    </div>
  );
}
