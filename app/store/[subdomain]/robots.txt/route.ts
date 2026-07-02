import { NextResponse } from 'next/server';
import { API_URL } from '@/lib/api';

export const revalidate = 3600;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ subdomain: string }> },
) {
  const { subdomain } = await params;
  try {
    const res = await fetch(`${API_URL}/public/stores/${subdomain}/robots.txt`, {
      next: { revalidate: 3600 },
    });
    const text = res.ok ? await res.text() : 'User-agent: *\nDisallow: /\n';
    return new NextResponse(text, { headers: { 'Content-Type': 'text/plain' } });
  } catch {
    return new NextResponse('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
  }
}
