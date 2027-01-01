import Link from 'next/link';
import { BlocksyLogo } from '@/src/components/ui';

export function LandingFooter() {
  return (
    <footer className="relative z-10 border-t-2 border-bs-border bg-bs-surface">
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
            <p className="mt-2 text-sm text-bs-ink-muted">
              Describe your website, edit every block, and export standalone React + Tailwind code.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold text-bs-ink-muted">
            <Link href="/#how-it-works" className="hover:text-bs-ink">
              How It Works
            </Link>
            <Link href="/#features" className="hover:text-bs-ink">
              Capabilities
            </Link>
            <Link href="/#examples" className="hover:text-bs-ink">
              Examples
            </Link>
            <Link href="/pricing" className="hover:text-bs-ink">
              Pricing
            </Link>
            <Link href="/#faq" className="hover:text-bs-ink">
              FAQ
            </Link>
            <Link href="/login" className="hover:text-bs-ink">
              Log In
            </Link>
            <Link href="/signup" className="hover:text-bs-ink">
              Sign Up
            </Link>
            <Link href="/design-system" className="hover:text-bs-ink">
              Design System
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t-2 border-bs-border pt-6 flex flex-col gap-2 text-xs text-bs-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2027 Blocksy. All rights reserved.</p>
          <p>Structured AI Website Builder</p>
        </div>
      </div>
    </footer>
  );
}
