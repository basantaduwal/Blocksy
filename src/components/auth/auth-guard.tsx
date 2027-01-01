'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutGrid, Lock } from 'lucide-react';
import { Alert, BlocksyLogo, Button, Card, ThemeToggle } from '@/src/components/ui';
import { DashboardWorkspace } from '@/src/components/dashboard/dashboard-workspace';
import { useAuth } from './auth-provider';

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, isLoading, isConfigured } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && isConfigured && !user) {
      const next = encodeURIComponent(pathname || '/dashboard');
      router.replace(`/login?next=${next}`);
    }
  }, [isLoading, isConfigured, user, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bs-canvas px-4">
        <Card className="w-full max-w-md text-center">
          <p className="font-display text-lg font-bold text-bs-ink">Checking your session…</p>
          <p className="mt-1 text-sm text-bs-ink-muted">Please wait a moment.</p>
        </Card>
      </div>
    );
  }

  if (!isConfigured) {
    if (previewOpen && pathname === '/dashboard') {
      return (
        <DashboardWorkspace
          mode="preview"
          onExitPreview={() => setPreviewOpen(false)}
        />
      );
    }

    return (
      <div className="min-h-screen bg-bs-canvas text-bs-ink flex flex-col">
        <header className="w-full border-b-2 border-bs-border bg-bs-surface">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="inline-flex items-center shrink-0 rounded-[4px]"
              aria-label="Blocksy home"
            >
              <BlocksyLogo size="md" />
            </Link>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/login"
                className="text-sm font-semibold text-bs-ink-muted hover:text-bs-ink whitespace-nowrap"
              >
                Sign in
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <Card className="w-full max-w-lg bs-border-thick bs-shadow-lg" padding="lg">
            <div className="flex h-12 w-12 items-center justify-center rounded-[4px] bs-border bg-bs-lavender">
              <Lock className="h-6 w-6 text-bs-ink" aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-bs-ink">
              Protected workspace
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-bs-ink-muted">
              This route requires a verified account session. Connect your Supabase project keys to
              enable sign-in and private project storage.
            </p>
            <div className="mt-5">
              <Alert variant="warning" title="Supabase keys not configured">
                Add <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in your
                environment settings to unlock live authentication.
              </Alert>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {pathname === '/dashboard' ? (
                <>
                  <Button variant="primary" onClick={() => setPreviewOpen(true)}>
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                    Preview dashboard UI
                  </Button>
                  <Link href="/login">
                    <Button variant="surface">Go to Log In</Button>
                  </Link>
                </>
              ) : (
                <Link href="/login">
                  <Button variant="primary">Go to Log In</Button>
                </Link>
              )}
              <Link href="/">
                <Button variant="outline">Back to Home</Button>
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
