'use client';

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
    <header className="sticky top-0 z-40 w-full border-b-2 border-sf-border bg-sf-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex items-center shrink-0 rounded-[4px]"
          aria-label="Blocksy top"
        >
          <BlocksyLogo size="md" />
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-sf-ink-muted transition-colors hover:text-sf-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          <Button size="sm" onClick={onOpenDialog}>
            Preview Dialog
          </Button>
        </div>
      </div>
    </header>
  );
}
