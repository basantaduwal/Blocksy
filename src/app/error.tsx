'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { BlocksyLogo, Button, Card } from '@/src/components/ui';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app/error]', error.digest ?? error.message);
  }, [error]);

  return (
    <div className="min-h-screen bg-sf-canvas text-sf-ink flex flex-col">
      <header className="w-full border-b-2 border-sf-border bg-sf-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center rounded-[4px]" aria-label="Blocksy home">
            <BlocksyLogo size="md" />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md sf-border-thick sf-shadow-lg text-center" padding="lg">
          <p className="font-mono text-sm font-bold text-sf-ink-muted">Error</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-sf-ink">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-sf-ink-muted">
            An unexpected error interrupted this page. Try reloading the view or return home.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" onClick={reset}>
              Try again
            </Button>
            <Link href="/">
              <Button variant="surface">Back to Home</Button>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
