import { NextResponse } from 'next/server';

const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'yourapp.com').replace(/:\d+$/, '');
const PROTOCOL = ROOT_DOMAIN.startsWith('localhost') ? 'http' : 'https';

export async function GET() {
  const text = `User-agent: *\nAllow: /\nDisallow: /dashboard\nSitemap: ${PROTOCOL}://${ROOT_DOMAIN}/sitemap.xml\n`;
  return new NextResponse(text, { headers: { 'Content-Type': 'text/plain' } });
}
