import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="font-mono text-sm text-muted-foreground">404</span>
      <h1 className="font-display text-2xl font-semibold">We couldn&rsquo;t find that page</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        The store or product you&rsquo;re looking for doesn&rsquo;t exist, or is no longer published.
      </p>
      <Link href="/" className={cn(buttonVariants({ variant: 'accent' }), 'mt-2')}>
        Go home
      </Link>
    </div>
  );
}
