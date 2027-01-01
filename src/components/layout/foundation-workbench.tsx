'use client';

import Link from 'next/link';
import { Check, Moon, Sun } from 'lucide-react';
import {
  Badge,
  BlocksyLogo,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
} from '@/src/components/ui';
import { useDisclosure } from '@/src/hooks/use-disclosure';
import { useThemeSync } from '@/src/hooks/use-theme';
import { useUIStore, type AccentPreset } from '@/src/stores/ui-store';
import { ArchitectureSection } from './architecture-section';
import { PrimitivesSection } from './primitives-section';
import { StudioHeader } from './studio-header';
import { TokensSection } from './tokens-section';

const accentOptions: { id: AccentPreset; label: string; swatch: string }[] = [
  { id: 'yellow', label: 'Yellow', swatch: 'bg-[#FFE66D]' },
  { id: 'coral', label: 'Coral', swatch: 'bg-[#FF8A5B]' },
  { id: 'mint', label: 'Mint', swatch: 'bg-[#A8E6CF]' },
  { id: 'lavender', label: 'Lavender', swatch: 'bg-[#B8A1FF]' },
];

const phases = [
  {
    num: '01',
    name: 'Foundation & Design System',
    detail: 'Tokens, accessible primitives, validation, and Supabase schema.',
    status: 'Complete',
    variant: 'success' as const,
  },
  {
    num: '02',
    name: 'Landing Page & Auth',
    detail: 'Marketing site, pricing, login, signup, and password recovery.',
    status: 'Complete',
    variant: 'success' as const,
  },
  {
    num: '03',
    name: 'Project Dashboard & Settings',
    detail: 'Search, status filters, CRUD, duplication, and 5-tab settings.',
    status: 'Complete',
    variant: 'success' as const,
  },
  {
    num: '04',
    name: 'Gemini Generator Engine',
    detail: 'Structured WebsiteSchema drafting with strict Zod guardrails.',
    status: 'Complete',
    variant: 'success' as const,
  },
  {
    num: '05',
    name: 'Three-Panel Website Editor',
    detail: 'Section manager, isolated canvas, inspector, and undo/redo.',
    status: 'Complete',
    variant: 'success' as const,
  },
  {
    num: '06',
    name: 'Targeted Edits & Version History',
    detail: 'Whole-site or single-section edits and immutable snapshot restore.',
    status: 'Complete',
    variant: 'success' as const,
  },
  {
    num: '07',
    name: 'ZIP Source Export',
    detail: 'Downloadable standalone Vite + React + Tailwind project archives.',
    status: 'Complete',
    variant: 'success' as const,
  },
  {
    num: '08',
    name: 'Testing & Production Launch',
    detail: 'Unit tests, security headers, health check, 404/error pages, and QA.',
    status: 'Complete',
    variant: 'success' as const,
  },
];

export function FoundationWorkbench() {
  const { theme, accent } = useThemeSync();
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const setAccent = useUIStore((state) => state.setAccent);
  const dialog = useDisclosure(false);

  return (
    <div id="top" className="min-h-screen bg-bs-canvas text-bs-ink">
      <StudioHeader onOpenDialog={dialog.open} />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Introduction & Live Theme Controls */}
        <section className="py-12 border-b-2 border-bs-border">
          <div className="grid gap-8 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-bs-ink-muted">
                <span>Blocksy Design System</span>
                <span aria-hidden="true">·</span>
                <span>Live Component &amp; Architecture Reference</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-bs-ink">
                Tokens, components, and system docs.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-bs-ink-muted">
                Reference guide for Blocksy&apos;s palette, typography, elevation, reusable UI
                primitives, validated website schema, API routes, and shipped milestones.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/dashboard">
                  <Button variant="primary">Open Studio</Button>
                </Link>
                <Link href="/">
                  <Button variant="surface">Back to Home</Button>
                </Link>
              </div>
            </div>

            <Card variant="default" className="lg:col-span-5 flex flex-col justify-between">
              <CardHeader>
                <CardTitle>Live Theme Controls</CardTitle>
                <CardDescription>
                  Switch surface mode and active accent preset across the studio. Named palette
                  swatches below remain fixed to their true hex values.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-center justify-between gap-4 border-b-2 border-bs-border pb-4">
                  <div>
                    <p className="text-sm font-semibold text-bs-ink">Appearance mode</p>
                    <p className="text-xs text-bs-ink-muted">
                      Active: {theme === 'dark' ? 'Dark' : 'Light'}
                    </p>
                  </div>
                  <Button
                    variant="surface"
                    size="sm"
                    onClick={toggleTheme}
                    aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="h-4 w-4" aria-hidden="true" />
                        Light
                      </>
                    ) : (
                      <>
                        <Moon className="h-4 w-4" aria-hidden="true" />
                        Dark
                      </>
                    )}
                  </Button>
                </div>

                <div>
                  <p className="mb-2.5 text-sm font-semibold text-bs-ink">Accent preset</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {accentOptions.map((option) => {
                      const active = accent === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setAccent(option.id)}
                          aria-pressed={active}
                          className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[4px] bs-border px-3 py-2 text-sm font-bold transition-colors ${
                            active
                              ? 'bg-bs-accent text-bs-accent-ink bs-shadow-sm'
                              : 'bg-bs-surface text-bs-ink hover:bg-bs-surface-muted'
                          }`}
                        >
                          {active ? (
                            <Check className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />
                          ) : (
                            <span
                              className={`h-4 w-4 shrink-0 rounded-[2px] border-2 border-bs-border ${option.swatch}`}
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <TokensSection />
        <PrimitivesSection onOpenDialog={dialog.open} />
        <ArchitectureSection />

        {/* Delivery Roadmap */}
        <section id="roadmap" className="scroll-mt-24 py-12">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-bs-ink-muted">04. Delivery Roadmap</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-bs-ink">
                All 8 Milestones Complete
              </h2>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-bs-ink-muted">
                All 8 core product milestones — from the design system through production hardening
                and ZIP export — are shipped and verified. Paid subscriptions and usage quotas are
                planned separately and are not active yet.
              </p>
            </div>
            <Badge variant="success" className="self-start sm:self-auto">
              8 / 8 Complete
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
            {phases.map((phase) => (
              <Card key={phase.num} variant="flat" padding="sm" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-bs-ink-muted">
                      Phase {phase.num}
                    </span>
                    <Badge variant={phase.variant}>{phase.status}</Badge>
                  </div>
                  <p className="mt-3 font-display text-base font-bold text-bs-ink">{phase.name}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-bs-ink-muted">{phase.detail}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-bs-border bg-bs-surface py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 text-sm text-bs-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Link href="/" aria-label="Blocksy home" className="inline-flex items-center">
            <BlocksyLogo size="sm" />
          </Link>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold">
            <Link href="/" className="hover:text-bs-ink">
              Home
            </Link>
            <Link href="/pricing" className="hover:text-bs-ink">
              Pricing
            </Link>
            <Link href="/dashboard" className="hover:text-bs-ink">
              Dashboard
            </Link>
            <a href="#top" className="hover:text-bs-ink">
              Back to top
            </a>
          </div>
        </div>
      </footer>

      <Dialog
        open={dialog.isOpen}
        onClose={dialog.close}
        title="Dialog Primitive"
        description="Accessible modal overlay with Escape handling, backdrop dismissal, and focus restoration."
        footer={
          <>
            <Button variant="outline" onClick={dialog.close}>
              Close
            </Button>
            <Button variant="primary" onClick={dialog.close}>
              Confirm
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm leading-relaxed text-bs-ink-muted">
          <p>
            Project creation forms, delete confirmations, and studio modals reuse this exact dialog
            primitive across the application.
          </p>
          <p className="text-bs-ink font-medium">
            Press{' '}
            <kbd className="rounded-[2px] border-2 border-bs-border bg-bs-surface-muted px-1.5 py-0.5 font-mono text-xs">
              Escape
            </kbd>{' '}
            or click outside to dismiss.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
