import { NextResponse } from 'next/server';
import { API_URL } from '@/lib/api';

export const revalidate = 3600;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ subdomain: string }> },
) {
  const { subdomain } = await params;
  try {
    const res = await fetch(`${API_URL}/public/stores/${subdomain}/sitemap.xml`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return new NextResponse('Not found', { status: 404 });
    const xml = await res.text();
    return new NextResponse(xml, { headers: { 'Content-Type': 'application/xml' } });
  } catch {
    return new NextResponse('Backend unavailable', { status: 503 });
  }
}
