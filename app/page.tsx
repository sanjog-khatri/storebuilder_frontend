import Link from 'next/link';
import { ArrowRight, Globe, PackageSearch, Search } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { ClaimSubdomainHero } from '@/components/marketing/claim-subdomain-hero';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const steps = [
  {
    n: '01',
    title: 'Claim your subdomain',
    body: 'Pick a name — that\u2019s your storefront address from day one. No domain to buy, no DNS to configure.',
  },
  {
    n: '02',
    title: 'Add your inventory',
    body: 'Name, price, stock, a photo or two. Each product gets a clean URL and a price tag your customers can trust.',
  },
  {
    n: '03',
    title: 'Go live, get found',
    body: 'Every storefront ships statically generated, with sitemaps, JSON-LD, and Open Graph tags — already done.',
  },
];

const features = [
  {
    icon: Globe,
    title: 'Your own subdomain',
    body: 'username.yourapp.com, live the moment you publish. Static pages, fast everywhere.',
  },
  {
    icon: Search,
    title: 'Built for search',
    body: 'Per-store sitemap.xml, robots.txt, product schema markup, and OG tags generated automatically.',
  },
  {
    icon: PackageSearch,
    title: 'Inventory that behaves',
    body: 'Prices, SKUs and stock are tracked precisely \u2014 no float rounding, no silent slug collisions.',
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="container flex flex-col items-center gap-10 py-20 text-center sm:py-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
            open for business
          </div>
          <h1 className="max-w-3xl text-balance font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
            Give your shop a home on the web —{' '}
            <span className="text-accent">before lunch.</span>
          </h1>
          <p className="max-w-xl text-balance text-lg text-muted-foreground">
            Sign up, get a storefront, add products. Every store is statically generated and
            SEO-ready from the first product you list.
          </p>
          <ClaimSubdomainHero />
        </section>

        <Separator />

        <section className="container py-20">
          <h2 className="mb-10 text-center font-display text-2xl font-semibold sm:text-3xl">
            Three steps. No code.
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {steps.map((step) => (
              <div key={step.n} className="paper-panel p-6">
                <span className="font-mono text-sm text-accent">{step.n}</span>
                <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        <section className="container py-20">
          <h2 className="mb-10 text-center font-display text-2xl font-semibold sm:text-3xl">
            Everything a real storefront needs
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-lg border border-border/70 p-6">
                <f.icon className="h-6 w-6 text-accent" strokeWidth={1.75} />
                <h3 className="mt-4 font-display text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container pb-24 text-center">
          <div className="paper-panel mx-auto max-w-2xl p-10">
            <h2 className="font-display text-2xl font-semibold">Ready to open shop?</h2>
            <p className="mt-2 text-muted-foreground">
              Free to start. Your storefront goes live the moment you publish it.
            </p>
            <Link href="/register" className={cn(buttonVariants({ variant: 'accent', size: 'lg' }), 'mt-6')}>
              Start selling <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        Built with Next.js, NestJS &amp; PostgreSQL.
      </footer>
    </div>
  );
}

function Separator() {
  return <div className="h-px w-full bg-border" />;
}
