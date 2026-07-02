import type {
  ApiEnvelope,
  PublicProductPayload,
  PublicStorePayload,
  PublicStoreSummary,
  Product,
  Store,
  User,
} from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
export const TOKEN_KEY = 'sb_token';

export class ApiRequestError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

interface RequestOptions extends RequestInit {
  /** Passed straight through to fetch's Next.js extension for ISR. */
  next?: { revalidate?: number | false; tags?: string[] };
  token?: string | null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok) {
    const message = json && 'message' in json ? (json as any).message : res.statusText;
    throw new ApiRequestError(Array.isArray(message) ? message.join(', ') : message, res.status);
  }

  return (json as ApiEnvelope<T>).data;
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

// ---- Public, unauthenticated (used in server components for SSG/ISR) ----

export const publicApi = {
  listStores: () =>
    request<PublicStoreSummary[]>('/public/stores', { next: { revalidate: 3600 } }),

  getStore: (subdomain: string) =>
    request<PublicStorePayload>(`/public/stores/${subdomain}`, { next: { revalidate: 3600 } }),

  getProduct: (subdomain: string, slug: string) =>
    request<PublicProductPayload>(`/public/stores/${subdomain}/products/${slug}`, {
      next: { revalidate: 3600 },
    }),
};

// ---- Auth ----

export const authApi = {
  register: (body: { email: string; password: string; name?: string }) =>
    request<{ accessToken: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ accessToken: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  me: (token: string) => request<User>('/auth/me', { token }),
};

// ---- Seller dashboard (authenticated) ----

export const storesApi = {
  checkSubdomain: (subdomain: string) =>
    request<{ subdomain: string; available: boolean }>(
      `/stores/check-subdomain/${encodeURIComponent(subdomain)}`,
    ),

  create: (token: string, body: Partial<Store>) =>
    request<Store>('/stores', { method: 'POST', token, body: JSON.stringify(body) }),

  getMine: (token: string) => request<Store>('/stores/me', { token }),

  update: (token: string, body: Partial<Store>) =>
    request<Store>('/stores/me', { method: 'PATCH', token, body: JSON.stringify(body) }),

  remove: (token: string) => request<{ deleted: true }>('/stores/me', { method: 'DELETE', token }),
};

export const productsApi = {
  list: (token: string) => request<Product[]>('/stores/me/products', { token }),

  get: (token: string, id: string) => request<Product>(`/stores/me/products/${id}`, { token }),

  create: (token: string, body: Partial<Product>) =>
    request<Product>('/stores/me/products', { method: 'POST', token, body: JSON.stringify(body) }),

  update: (token: string, id: string, body: Partial<Product>) =>
    request<Product>(`/stores/me/products/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(body),
    }),

  remove: (token: string, id: string) =>
    request<{ deleted: true }>(`/stores/me/products/${id}`, { method: 'DELETE', token }),
};
