'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Button, Card } from '@/src/components/ui';
import { useAuth } from '@/src/components/auth/auth-provider';
import { cn } from '@/src/lib/utils/cn';
import { PRICING_TIERS } from './landing-data';
import { BLOCK_EASE, BLOCK_SPRING, BlockReveal } from './motion-primitives';

export function PricingSection() {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const { user } = useAuth();

  return (
    <section id="pricing" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-bs-border">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <BlockReveal className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-bs-ink-muted">
            <span>Pricing</span>
            <span aria-hidden="true">·</span>
            <span>Early access</span>
          </div>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-bs-ink text-balance">
            Free during early access. Clear planned tiers.
          </h2>
          <p className="mt-2 text-sm sm:text-base text-bs-ink-muted">
            Subscriptions and usage limits are not billed or enforced yet. Every working feature —
            including AI generation, version restore, and React + Tailwind ZIP export — is available
            on a free Starter account today.
          </p>
        </BlockReveal>

        <div
          role="group"
          aria-label="Planned billing cycle"
          className="inline-flex items-center gap-1 rounded-[4px] bs-border bg-bs-surface p-1 bs-shadow-sm shrink-0 self-start"
        >
          {(['monthly', 'annual'] as const).map((cycle) => {
            const active = billing === cycle;
            return (
              <button
                key={cycle}
                type="button"
                onClick={() => setBilling(cycle)}
                aria-pressed={active}
                className={cn(
                  'relative min-h-9 cursor-pointer rounded-[2px] px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap',
                  active ? 'text-bs-surface' : 'text-bs-ink-muted hover:text-bs-ink'
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="pricing-billing-pill"
                    transition={BLOCK_SPRING}
                    className="absolute inset-0 rounded-[2px] bg-bs-ink"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">
                  {cycle === 'monthly' ? 'Monthly' : 'Annual (save 20%)'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3 items-stretch">
        {PRICING_TIERS.map((tier, index) => {
          const price = billing === 'monthly' ? tier.monthlyPrice : tier.annualPrice;
          const isAccent = tier.id !== 'starter';

          return (
            <BlockReveal key={tier.id} delay={index * 0.07} className="flex">
              <motion.div
                whileHover={tier.isAvailableNow ? { y: -4 } : undefined}
                transition={{ duration: 0.16 }}
                className="flex w-full"
              >
                <Card
                  variant="default"
                  className={cn(
                    'flex w-full flex-col justify-between text-bs-ink',
                    tier.featured ? 'bs-border-thick bs-shadow-lg' : 'bs-shadow-md',
                    tier.cardClass,
                    isAccent && 'text-[#171717]'
                  )}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl font-extrabold">{tier.name}</h3>
                      <span
                        className={cn(
                          'font-mono text-xs font-bold whitespace-nowrap',
                          isAccent ? 'text-[#171717]/80' : 'text-bs-ink-muted'
                        )}
                      >
                        {tier.statusLabel}
                      </span>
                    </div>
                    <p
                      className={cn(
                        'mt-1 text-sm',
                        isAccent ? 'text-[#171717]/80' : 'text-bs-ink-muted'
                      )}
                    >
                      {tier.audience}
                    </p>

                    <div className="mt-5 flex items-baseline gap-1.5 border-y-2 border-bs-border py-4 overflow-hidden">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={`${tier.id}-${price}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.16, ease: BLOCK_EASE }}
                          className="font-display text-4xl font-extrabold tabular-nums inline-block"
                        >
                          ${price}
                        </motion.span>
                      </AnimatePresence>
                      <span
                        className={cn(
                          'text-sm font-medium',
                          isAccent ? 'text-[#171717]/75' : 'text-bs-ink-muted'
                        )}
                      >
                        / month
                        {!tier.isAvailableNow ? ' (planned)' : ''}
                      </span>
                    </div>

                    <dl className="mt-5 space-y-2.5 text-sm">
                      {tier.limits.map((limit) => (
                        <div key={limit.label} className="flex items-baseline justify-between gap-3">
                          <dt
                            className={cn(
                              isAccent ? 'text-[#171717]/80' : 'text-bs-ink-muted'
                            )}
                          >
                            {limit.label}
                          </dt>
                          <dd className="font-semibold tabular-nums text-right">{limit.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="mt-7 space-y-2">
                    {tier.isAvailableNow ? (
                      <Link href={user ? '/dashboard' : '/signup'} className="block">
                        <Button variant="primary" className="w-full justify-center">
                          {user ? 'Open Studio' : tier.ctaLabel}
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        type="button"
                        variant="surface"
                        disabled
                        className="w-full justify-center cursor-not-allowed bg-white text-[#171717] border-[#171717] disabled:opacity-75"
                      >
                        {tier.ctaLabel}
                      </Button>
                    )}
                    <p
                      className={cn(
                        'text-center text-xs',
                        isAccent ? 'text-[#171717]/75' : 'text-bs-ink-muted'
                      )}
                    >
                      {tier.ctaNote}
                    </p>
                  </div>
                </Card>
              </motion.div>
            </BlockReveal>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-bs-ink-muted">
        Note: Payment processing is not yet integrated. Builder and Studio prices and quotas show
        proposed offerings only and cannot be purchased yet.
      </p>
    </section>
  );
}
