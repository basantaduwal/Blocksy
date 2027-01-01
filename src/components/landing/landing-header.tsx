'use client';

import Link from 'next/link';
import { useAuth } from '@/src/components/auth/auth-provider';
import { BlocksyLogo, Button, ThemeToggle } from '@/src/components/ui';

export function LandingHeader() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-bs-border bg-bs-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center shrink-0 rounded-[4px]"
          aria-label="Blocksy home"
        >
          <BlocksyLogo size="md" />
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          <Link
            href="/#how-it-works"
            className="text-sm font-semibold text-bs-ink-muted transition-colors hover:text-bs-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            How It Works
          </Link>
          <Link
            href="/#examples"
            className="text-sm font-semibold text-bs-ink-muted transition-colors hover:text-bs-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Examples
          </Link>
          <Link
            href="/pricing"
            className="text-sm font-semibold text-bs-ink-muted transition-colors hover:text-bs-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Pricing
          </Link>
          <Link
            href={user ? '/dashboard' : '/login'}
            className="text-sm font-semibold text-bs-ink-muted transition-colors hover:text-bs-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            {user ? 'Dashboard' : 'Log In'}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          <Link href={user ? '/dashboard' : '/signup'} className="shrink-0">
            <Button variant="primary" size="sm">
              {user ? 'Open Studio' : 'Get Started'}
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
