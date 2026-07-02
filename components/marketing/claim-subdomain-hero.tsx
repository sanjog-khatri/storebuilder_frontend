'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { storesApi } from '@/lib/api';

const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'yourapp.com').replace(/:\d+$/, '');

type Status = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

export function ClaimSubdomainHero() {
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    if (!value) {
      setStatus('idle');
      return;
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
      setStatus('invalid');
      return;
    }
    setStatus('checking');
    const timeout = setTimeout(async () => {
      try {
        const result = await storesApi.checkSubdomain(value);
        setStatus(result.available ? 'available' : 'taken');
      } catch {
        setStatus('idle');
      }
    }, 400);
    return () => clearTimeout(timeout);
  }, [value]);

  return (
    <div className="paper-panel relative mx-auto w-full max-w-xl -rotate-1 animate-tag-swing p-1 shadow-lg">
      <div className="rounded-md border border-dashed border-accent/50 bg-card p-5 sm:p-6">
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Claim your storefront
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center rounded-md border border-input bg-background pl-3 focus-within:ring-2 focus-within:ring-ring">
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value.toLowerCase().trim())}
              placeholder="your-store-name"
              className="border-0 px-0 font-mono focus-visible:ring-0"
              aria-label="Subdomain"
            />
            <span className="whitespace-nowrap pr-3 font-mono text-sm text-muted-foreground">
              .{ROOT_DOMAIN}
            </span>
          </div>
          <Link
            href={value ? `/register?subdomain=${encodeURIComponent(value)}` : '/register'}
            className={cn(buttonVariants({ variant: 'accent' }), 'shrink-0')}
          >
            Claim it <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-2 h-5 font-mono text-xs">
          {status === 'checking' && <span className="text-muted-foreground">checking…</span>}
          {status === 'available' && (
            <span className="flex items-center gap-1 text-green-700">
              <Check className="h-3.5 w-3.5" /> {value}.{ROOT_DOMAIN} is available
            </span>
          )}
          {status === 'taken' && (
            <span className="flex items-center gap-1 text-destructive">
              <X className="h-3.5 w-3.5" /> already taken — try another
            </span>
          )}
          {status === 'invalid' && (
            <span className="text-destructive">lowercase letters, numbers and hyphens only</span>
          )}
        </div>
      </div>
    </div>
  );
}
