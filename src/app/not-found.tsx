import Link from 'next/link';
import { BlocksyLogo, Button, Card } from '@/src/components/ui';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bs-canvas text-bs-ink flex flex-col">
      <header className="w-full border-b-2 border-bs-border bg-bs-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center rounded-[4px]" aria-label="Blocksy home">
            <BlocksyLogo size="md" />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md bs-border-thick bs-shadow-lg text-center" padding="lg">
          <p className="font-mono text-sm font-bold text-bs-ink-muted">404</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-bs-ink">
            Page not found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-bs-ink-muted">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/">
              <Button variant="primary">Back to Home</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="surface">Open Dashboard</Button>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
