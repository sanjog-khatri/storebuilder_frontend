# Store Builder — Frontend

Next.js 15 (App Router) storefront + seller dashboard for the multi-tenant
Store Builder API. Every storefront is statically generated per subdomain,
with ISR, JSON-LD, sitemaps and OG tags handled automatically.

Stack: **Next.js 15 · React 19 · Tailwind · shadcn-style primitives**

Pairs with the companion NestJS + Prisma backend — set `NEXT_PUBLIC_API_URL`
to point at it.

## Design

Rather than the generic cream/serif/terracotta SaaS look, the visual
language leans into what this product actually is — an inventory tool:
prices, SKUs, stock counts and the subdomain itself are set in monospace,
styled like a punch-tag or receipt (see `.price-tag` in `globals.css`, and
the tilted "claim your subdomain" card on the homepage). Ink-navy + brass
palette, Space Grotesk for display type, Inter for body copy.

## How the multi-tenancy works

`middleware.ts` reads the `Host` header on every request. If the host is a
subdomain of `NEXT_PUBLIC_ROOT_DOMAIN` (e.g. `acme.yourapp.com`, or
`acme.localhost:3000` in dev), the request is rewritten to
`/store/acme/...` — otherwise it's served as the main app (marketing site,
auth, dashboard) untouched.

```
acme.yourapp.com/               -> /store/acme
acme.yourapp.com/products/mug   -> /store/acme/products/mug
acme.yourapp.com/sitemap.xml    -> /store/acme/sitemap.xml
yourapp.com/                    -> / (marketing homepage)
yourapp.com/dashboard           -> / dashboard (unaffected, no rewrite)
```

### Local development with real subdomains

Most browsers resolve `*.localhost` to `127.0.0.1` automatically, so with
`NEXT_PUBLIC_ROOT_DOMAIN=localhost:3000` you can visit
`http://kathmandu-craft.localhost:3000` directly against `next dev`. If your
browser doesn't cooperate, add entries to `/etc/hosts` or use a service like
`lvh.me` (which resolves `*.lvh.me` to `127.0.0.1`) as your root domain.

## SSG + ISR

- `app/store/[subdomain]/page.tsx` and `.../products/[slug]/page.tsx` call
  `generateStaticParams()` against `GET /public/stores` (and each store's
  product list) at build time, so every existing store and product is
  pre-rendered to static HTML.
- `dynamicParams` defaults to `true`, so a store created **after** the last
  build still resolves — Next renders it on first request and caches the
  result (`revalidate = 3600`), giving fallback-blocking behaviour without
  extra config.
- Product/store pages embed JSON-LD (`Product` / `OnlineStore` schema)
  straight from the backend's precomputed `seo.jsonLd`, plus full
  `generateMetadata()` (title, description, canonical, Open Graph, Twitter
  card).
- `/sitemap.xml` and `/robots.txt` exist both at the tenant level (proxying
  the backend's per-store sitemap) and at the root domain (a sitemap index
  linking out to every published store).

## Getting started

```bash
cp .env.example .env.local     # point NEXT_PUBLIC_API_URL at your backend
npm install
npm run dev
```

Visit `http://localhost:3000` for the marketing site, `/register` to create
an account, and `http://<your-subdomain>.localhost:3000` for the storefront
once you've published one.

### Production build

```bash
npm run build
npm run start
```

`generateStaticParams` calls the backend at build time — if it's briefly
unreachable, store/product pages simply fall back to on-demand rendering
(logged, not fatal) so the build doesn't fail on a flaky API.

## Project structure

```
app/
  page.tsx                          marketing homepage
  (auth)/login, /register           auth forms (JWT via AuthProvider)
  dashboard/                        authenticated seller dashboard
    store/                          create/edit store, SEO fields, publish toggle
    products/                       list, create, edit, delete products
  store/[subdomain]/                SSG storefront (rewritten to by middleware)
    page.tsx                        store homepage + product grid
    products/[slug]/page.tsx        product detail + JSON-LD
    sitemap.xml, robots.txt         per-tenant, proxied from the backend
  sitemap.xml, robots.txt           root-domain versions
middleware.ts                       subdomain -> /store/[subdomain] rewrite
components/ui/                      button, input, card, badge, switch, etc.
components/storefront/              store header, product card
components/dashboard/               sidebar, product form
lib/api.ts                          typed fetch client (public + authenticated)
lib/auth-context.tsx                JWT auth state (localStorage-backed)
```

## What's intentionally out of scope

Payments/checkout, cart, multi-image galleries, and drag-and-drop image
upload (products take image URLs — swap in an upload widget backed by
S3/Cloudinary/UploadThing next). The API client and component boundaries
are structured so each is additive.
