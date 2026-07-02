import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-primary font-mono text-xs text-primary-foreground">
            SB
          </span>
          Store Builder
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/login" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
            Sign in
          </Link>
          <Link href="/register" className={cn(buttonVariants({ variant: 'accent', size: 'sm' }))}>
            Start selling
          </Link>
        </nav>
      </div>
    </header>
  );
}
