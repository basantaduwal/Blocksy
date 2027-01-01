'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/src/components/auth/auth-provider';
import { BlocksyLogo, Button, ThemeToggle } from '@/src/components/ui';
import { cn } from '@/src/lib/utils/cn';

export function LandingHeader() {
  const { user } = useAuth();
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY <= 80) {
        setHidden(false);
      } else if (currentY > lastScrollY.current + 6) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 6) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b-2 border-bs-border bg-bs-surface transition-transform duration-200 ease-out will-change-transform',
        hidden ? '-translate-y-full' : 'translate-y-0'
      )}
    >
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
