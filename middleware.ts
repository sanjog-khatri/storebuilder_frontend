import { NextRequest, NextResponse } from 'next/server';

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'localhost:3000';

function hostnameOnly(host: string) {
  return host.split(':')[0];
}

/**
 * Resolves the tenant subdomain for a request, or null if this request
 * should be served by the main app (marketing/dashboard).
 *
 * Supports:
 *  - production: acme.yourapp.com          -> "acme"
 *  - local dev:  acme.localhost:3000        -> "acme"
 *  - Vercel previews: acme---branch.vercel.app (not enabled by default;
 *    extend here if you deploy tenant preview URLs on Vercel)
 */
function extractSubdomain(requestHost: string): string | null {
  const host = hostnameOnly(requestHost);
  const rootHost = hostnameOnly(ROOT_DOMAIN);

  if (host === rootHost || host === `www.${rootHost}`) return null;
  if (!host.endsWith(`.${rootHost}`)) return null;

  const subdomain = host.slice(0, -1 * (`.${rootHost}`.length));
  if (!subdomain || subdomain === 'www') return null;

  return subdomain;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') ?? '';
  const subdomain = extractSubdomain(host);

  if (!subdomain) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  const suffix = url.pathname === '/' ? '' : url.pathname;
  url.pathname = `/store/${subdomain}${suffix}`;

  return NextResponse.rewrite(url);
}

export const config = {
  // Run on everything except Next internals and static files with an
  // extension (images, etc) — but NOT sitemap.xml/robots.txt, which are
  // real routes we want rewritten per-tenant too.
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|svg|webp|gif|ico)$).*)'],
};
