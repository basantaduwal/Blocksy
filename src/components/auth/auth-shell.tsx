'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Card, ThemeToggle } from '@/src/components/ui';
import { useThemeSync } from '@/src/hooks/use-theme';

export interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  useThemeSync();

  return (
    <div className="min-h-screen bg-sf-canvas text-sf-ink flex flex-col">
      <header className="w-full border-b-2 border-sf-border bg-sf-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="font-display text-xl font-extrabold tracking-tight text-sf-ink whitespace-nowrap shrink-0"
          >
            Blocksy
          </Link>
          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sf-ink-muted transition-colors hover:text-sf-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-2" aria-hidden="true">
            <span className="h-3.5 w-10 sf-border bg-sf-accent" />
            <span className="h-3.5 w-6 sf-border bg-sf-secondary" />
            <span className="h-3.5 w-6 sf-border bg-sf-mint" />
            <span className="h-3.5 w-6 sf-border bg-sf-lavender" />
          </div>

          <Card variant="default" padding="lg" className="sf-border-thick sf-shadow-lg">
            <h1 className="font-display text-3xl font-extrabold leading-tight text-sf-ink">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-sf-ink-muted">{subtitle}</p>

            <div className="mt-6">{children}</div>
          </Card>

          {footer ? <div className="mt-5 text-center text-sm text-sf-ink-muted">{footer}</div> : null}
        </div>
      </main>
    </div>
  );
}
