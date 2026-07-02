'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/lib/auth-context';
import { ApiRequestError, storesApi } from '@/lib/api';
import type { Store } from '@/lib/types';

const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'yourapp.com').replace(/:\d+$/, '');

type SubdomainStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

function StoreForm() {
  const { token, refreshUser, user } = useAuth();
  const searchParams = useSearchParams();
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [subdomain, setSubdomain] = useState(searchParams.get('subdomain') ?? '');
  const [description, setDescription] = useState('');
  const [themeColor, setThemeColor] = useState('#14213D');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [subStatus, setSubStatus] = useState<SubdomainStatus>('idle');

  const isNewStore = !store;

  useEffect(() => {
    if (!token) return;
    storesApi
      .getMine(token)
      .then((s) => {
        setStore(s);
        setName(s.name);
        setSubdomain(s.subdomain);
        setDescription(s.description ?? '');
        setThemeColor(s.themeColor);
        setMetaTitle(s.metaTitle ?? '');
        setMetaDescription(s.metaDescription ?? '');
        setIsPublished(s.isPublished);
      })
      .catch(() => setStore(null))
      .finally(() => setLoading(false));
  }, [token]);

  // Live subdomain availability check, only relevant before the store exists.
  useEffect(() => {
    if (!isNewStore || !subdomain) {
      setSubStatus('idle');
      return;
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(subdomain)) {
      setSubStatus('invalid');
      return;
    }
    setSubStatus('checking');
    const t = setTimeout(async () => {
      try {
        const res = await storesApi.checkSubdomain(subdomain);
        setSubStatus(res.available ? 'available' : 'taken');
      } catch {
        setSubStatus('idle');
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subdomain, isNewStore]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      if (isNewStore) {
        const created = await storesApi.create(token, {
          name,
          subdomain,
          description,
          themeColor,
          metaTitle: metaTitle || undefined,
          metaDescription: metaDescription || undefined,
        });
        setStore(created);
        toast.success('Store created — add your first product next.');
      } else {
        const updated = await storesApi.update(token, {
          name,
          description,
          themeColor,
          metaTitle,
          metaDescription,
          isPublished,
        });
        setStore(updated);
        toast.success('Store updated');
      }
      await refreshUser();
    } catch (err) {
      toast.error(err instanceof ApiRequestError ? err.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!token || !store) return;
    if (!confirm('Delete your store and all its products? This cannot be undone.')) return;
    try {
      await storesApi.remove(token);
      toast.success('Store deleted');
      setStore(null);
      setName('');
      setSubdomain('');
      await refreshUser();
    } catch (err) {
      toast.error(err instanceof ApiRequestError ? err.message : 'Could not delete store');
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isNewStore ? 'Create your store' : 'Store settings'}</CardTitle>
          <CardDescription>
            {isNewStore
              ? 'Your subdomain is permanent once claimed — choose carefully.'
              : `Live at ${store?.subdomain}.${ROOT_DOMAIN}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Store name</Label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Kathmandu Craft Co." />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="subdomain">Subdomain</Label>
            <div className="flex items-center rounded-md border border-input bg-background pl-3 focus-within:ring-2 focus-within:ring-ring">
              <Input
                id="subdomain"
                required
                disabled={!isNewStore}
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value.toLowerCase().trim())}
                className="border-0 px-0 font-mono focus-visible:ring-0 disabled:opacity-100"
                placeholder="kathmandu-craft"
              />
              <span className="whitespace-nowrap pr-3 font-mono text-sm text-muted-foreground">
                .{ROOT_DOMAIN}
              </span>
            </div>
            {isNewStore && (
              <p className="font-mono text-xs">
                {subStatus === 'checking' && <span className="text-muted-foreground">checking…</span>}
                {subStatus === 'available' && <span className="text-green-700">available</span>}
                {subStatus === 'taken' && <span className="text-destructive">already taken</span>}
                {subStatus === 'invalid' && (
                  <span className="text-destructive">lowercase letters, numbers, hyphens only</span>
                )}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What do you sell?"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="themeColor">Theme color</Label>
            <div className="flex items-center gap-3">
              <input
                id="themeColor"
                type="color"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-md border border-input bg-background p-1"
              />
              <span className="font-mono text-sm text-muted-foreground">{themeColor}</span>
            </div>
          </div>

          {!isNewStore && (
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">Published</p>
                <p className="text-xs text-muted-foreground">Unpublish to take your storefront offline</p>
              </div>
              <Switch checked={isPublished} onCheckedChange={setIsPublished} />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">SEO</CardTitle>
          <CardDescription>Shown in search results and social previews.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="metaTitle">Meta title</Label>
            <Input
              id="metaTitle"
              maxLength={70}
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder={name || 'Store name'}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="metaDescription">Meta description</Label>
            <Textarea
              id="metaDescription"
              maxLength={160}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder="One or two sentences describing your store, for search engines."
            />
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <Button type="submit" variant="accent" disabled={saving || (isNewStore && subStatus !== 'available')}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isNewStore ? 'Create store' : 'Save changes'}
          </Button>
          {!isNewStore && (
            <Button type="button" variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" /> Delete store
            </Button>
          )}
        </CardFooter>
      </Card>
    </form>
  );
}

export default function StoreSettingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <StoreForm />
    </Suspense>
  );
}
