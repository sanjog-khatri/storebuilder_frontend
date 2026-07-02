import { NextResponse } from 'next/server';
import { API_URL } from '@/lib/api';

export const revalidate = 3600;

// Root-domain sitemap index, linking out to every published store's own
// sitemap.xml on its subdomain.
export async function GET() {
  const empty =
    '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></sitemapindex>';
  try {
    const res = await fetch(`${API_URL}/public/sitemap-index.xml`, { next: { revalidate: 3600 } });
    const xml = res.ok ? await res.text() : empty;
    return new NextResponse(xml, { headers: { 'Content-Type': 'application/xml' } });
  } catch {
    // Backend unreachable (e.g. during a build with no live API) — serve an
    // empty index rather than failing the whole site build.
    return new NextResponse(empty, { headers: { 'Content-Type': 'application/xml' } });
  }
}
