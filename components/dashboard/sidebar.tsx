'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Store, Package, LogOut, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';

const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'yourapp.com').replace(/:\d+$/, '');
const PROTOCOL = ROOT_DOMAIN.startsWith('localhost') ? 'http' : 'https';

const links = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/store', label: 'Store settings', icon: Store },
  { href: '/dashboard/products', label: 'Products', icon: Package },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const subdomain = user?.store?.subdomain;

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center gap-2 border-b border-border px-5 font-display text-lg font-semibold">
        <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-primary font-mono text-xs text-primary-foreground">
          SB
        </span>
        Store Builder
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                active ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary',
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-border p-3">
        {subdomain && (
          <a
            href={`${PROTOCOL}://${subdomain}.${ROOT_DOMAIN}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-md px-3 py-2 font-mono text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {subdomain}.{ROOT_DOMAIN}
          </a>
        )}
        <div className="flex items-center justify-between rounded-md px-3 py-2">
          <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
          <button
            onClick={logout}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
