import Link from 'next/link';
import { BlocksyLogo } from '@/src/components/ui';

export function LandingFooter() {
  return (
    <footer className="border-t-2 border-sf-border bg-sf-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <Link
              href="/"
              className="inline-flex items-center rounded-[4px]"
              aria-label="Blocksy home"
            >
              <BlocksyLogo size="md" />
            </Link>
            <p className="mt-2 text-sm text-sf-ink-muted">
              From an idea to a website, in seconds.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-10 gap-y-4 text-sm font-semibold text-sf-ink-muted">
            <Link href="/#how-it-works" className="hover:text-sf-ink">
              How It Works
            </Link>
            <Link href="/#examples" className="hover:text-sf-ink">
              Examples
            </Link>
            <Link href="/pricing" className="hover:text-sf-ink">
              Pricing
            </Link>
            <Link href="/login" className="hover:text-sf-ink">
              Log In
            </Link>
            <Link href="/signup" className="hover:text-sf-ink">
              Sign Up
            </Link>
            <Link href="/design-system" className="hover:text-sf-ink">
              Design System
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t-2 border-sf-border pt-6 flex flex-col gap-2 text-xs text-sf-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Blocksy. All rights reserved.</p>
          <p>Modern Neubrutalist AI Website Builder</p>
        </div>
      </div>
    </footer>
  );
}
