import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import './globals.css';

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(`https://${rootDomain.replace(/:\d+$/, '')}`),
  title: {
    default: 'Store Builder — Launch a storefront in minutes',
    template: '%s | Store Builder',
  },
  description:
    'Give your shop a home on the web. Claim a subdomain, add products, and go live with an SEO-ready storefront — no code required.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Loaded via <link> rather than next/font so the build has no
            network dependency on Google Fonts; swap for next/font/google
            if you want self-hosted fonts in production. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
