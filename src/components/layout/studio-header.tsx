'use client';

import Link from 'next/link';
import { BlocksyLogo, Button, ThemeToggle } from '@/src/components/ui';

export interface StudioHeaderProps {
  onOpenDialog: () => void;
}

const navLinks = [
  { href: '#tokens', label: 'Tokens' },
  { href: '#primitives', label: 'Primitives' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#roadmap', label: 'Roadmap' },
];

export function StudioHeader({ onOpenDialog }: StudioHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-bs-border bg-bs-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center shrink-0 rounded-[4px]"
          aria-label="Blocksy home"
        >
          <BlocksyLogo size="md" />
        </Link>

        <nav aria-label="Design system sections" className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-bs-ink-muted transition-colors hover:text-bs-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          <Button variant="surface" size="sm" onClick={onOpenDialog} className="hidden sm:inline-flex">
            Preview Dialog
          </Button>
          <Link href="/dashboard" className="shrink-0">
            <Button variant="primary" size="sm">
              Open Studio
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
