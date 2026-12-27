'use client';

import { Check, Moon, Sun } from 'lucide-react';
import {
  Badge,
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
  { num: '01', name: 'Foundation & Design System', status: 'Complete', variant: 'success' as const },
  { num: '02', name: 'Landing Page & Auth', status: 'Next', variant: 'accent' as const },
  { num: '03', name: 'Project Dashboard', status: 'Queued', variant: 'neutral' as const },
  { num: '04', name: 'Gemini AI Generator Engine', status: 'Queued', variant: 'neutral' as const },
  { num: '05', name: 'Three-Panel Website Editor', status: 'Queued', variant: 'neutral' as const },
  { num: '06', name: 'AI Editing & Version History', status: 'Queued', variant: 'neutral' as const },
  { num: '07', name: 'ZIP Source Export', status: 'Queued', variant: 'neutral' as const },
  { num: '08', name: 'Testing & Production Launch', status: 'Queued', variant: 'neutral' as const },
];

export function FoundationWorkbench() {
  const { theme, accent } = useThemeSync();
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const setAccent = useUIStore((state) => state.setAccent);
  const dialog = useDisclosure(false);

  return (
    <div id="top" className="min-h-screen bg-sf-canvas text-sf-ink">
      <StudioHeader onOpenDialog={dialog.open} />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Phase 1 Introduction & Live Theme Controls */}
        <section className="py-12 border-b-2 border-sf-border">
          <div className="grid gap-8 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-sf-ink-muted">
                <span>Phase 1 Foundation</span>
                <span aria-hidden="true">·</span>
                <span>Design System & Architecture</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-sf-ink">
                From an idea to a website, in seconds.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-sf-ink-muted">
                This workbench verifies Blocksy&apos;s Modern Neubrutalist tokens, accessible UI
                primitives, Next.js 16 App Router architecture, Zod schema validation, and Supabase
                database prep before building Phase 2.
              </p>
            </div>

            <Card variant="default" className="lg:col-span-5 flex flex-col justify-between">
              <CardHeader>
                <CardTitle>Live Theme Controls</CardTitle>
                <CardDescription>
                  Switch surface polarity and accent tokens without altering component code.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-center justify-between gap-4 border-b-2 border-sf-border pb-4">
                  <div>
                    <p className="text-sm font-semibold text-sf-ink">Appearance mode</p>
                    <p className="text-xs text-sf-ink-muted">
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
                  <p className="mb-2.5 text-sm font-semibold text-sf-ink">Accent preset</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {accentOptions.map((option) => {
                      const active = accent === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setAccent(option.id)}
                          aria-pressed={active}
                          className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[4px] sf-border px-3 py-2 text-sm font-bold transition-colors ${
                            active
                              ? 'bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                              : 'bg-sf-surface text-sf-ink hover:bg-sf-surface-muted'
                          }`}
                        >
                          {active ? (
                            <Check className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />
                          ) : (
                            <span
                              className={`h-4 w-4 shrink-0 rounded-[2px] border-2 border-sf-border ${option.swatch}`}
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

        {/* Roadmap Status */}
        <section id="roadmap" className="scroll-mt-24 py-12">
          <div className="mb-8">
            <p className="text-sm font-semibold text-sf-ink-muted">04. Delivery Roadmap</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-sf-ink">
              Phase 1 Complete — Ready for Review
            </h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-sf-ink-muted">
              No landing page, auth flow, dashboard, AI engine, or editor screens have been built
              yet. Approve Phase 1 to proceed to Phase 2.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {phases.map((phase) => (
              <Card key={phase.num} variant="flat" padding="sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-sf-ink-muted">
                    Phase {phase.num}
                  </span>
                  <Badge variant={phase.variant}>{phase.status}</Badge>
                </div>
                <p className="mt-3 font-display text-base font-bold text-sf-ink">{phase.name}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-sf-border bg-sf-surface py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-sm text-sf-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-display font-bold text-sf-ink">Blocksy</p>
          <p>Phase 1 Foundation Workbench · Awaiting approval for Phase 2</p>
        </div>
      </footer>

      <Dialog
        open={dialog.isOpen}
        onClose={dialog.close}
        title="Neubrutalist Dialog Primitive"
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
        <div className="space-y-3 text-sm leading-relaxed text-sf-ink-muted">
          <p>
            Modals, confirmation prompts, project creation forms, and export settings in later
            phases reuse this exact dialog primitive.
          </p>
          <p className="text-sf-ink font-medium">
            Press <kbd className="rounded-[2px] border-2 border-sf-border bg-sf-surface-muted px-1.5 py-0.5 font-mono text-xs">Escape</kbd> or click outside to dismiss.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
