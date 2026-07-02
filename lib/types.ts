export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt?: string;
  store?: { id: string; subdomain: string; name: string; isPublished: boolean } | null;
}

export interface Store {
  id: string;
  name: string;
  subdomain: string;
  description: string | null;
  logoUrl: string | null;
  themeColor: string;
  metaTitle: string | null;
  metaDescription: string | null;
  isPublished: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
  products?: Product[];
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  slug: string;
  description: string | null;
  priceCents: number;
  compareAtCents: number | null;
  currency: string;
  images: string[];
  category: string | null;
  sku: string | null;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicStoreSummary {
  subdomain: string;
  updatedAt: string;
}

export interface PublicStorePayload extends Store {
  products: Product[];
  seo: {
    title: string;
    description: string;
    canonicalUrl: string;
    ogImage: string | null;
  };
}

export interface PublicProductPayload {
  product: Product;
  store: { name: string; subdomain: string; logoUrl: string | null };
  seo: {
    title: string;
    description: string;
    canonicalUrl: string;
    ogImage: string | null;
    jsonLd: Record<string, unknown>;
  };
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

export interface ApiError {
  success: false;
  statusCode: number;
  message: string | string[];
}
