'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Card } from '@/src/components/ui';
import { cn } from '@/src/lib/utils/cn';
import { PRICING_TIERS } from './landing-data';

export function PricingSection() {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');

  return (
    <section id="pricing" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-sf-border">
      <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-semibold text-sf-ink-muted">Pricing</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-sf-ink">
            Clear plans with concrete limits.
          </h2>
        </div>

        <div
          role="group"
          aria-label="Billing cycle"
          className="inline-flex items-center gap-1 rounded-[4px] sf-border bg-sf-surface p-1 sf-shadow-sm shrink-0 self-start"
        >
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            aria-pressed={billing === 'monthly'}
            className={cn(
              'min-h-9 cursor-pointer rounded-[2px] px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap',
              billing === 'monthly'
                ? 'bg-sf-ink text-sf-surface'
                : 'text-sf-ink-muted hover:bg-sf-surface-muted hover:text-sf-ink'
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            aria-pressed={billing === 'annual'}
            className={cn(
              'min-h-9 cursor-pointer rounded-[2px] px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap',
              billing === 'annual'
                ? 'bg-sf-ink text-sf-surface'
                : 'text-sf-ink-muted hover:bg-sf-surface-muted hover:text-sf-ink'
            )}
          >
            Annual (save 20%)
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3 items-stretch">
        {PRICING_TIERS.map((tier) => {
          const price = billing === 'monthly' ? tier.monthlyPrice : tier.annualPrice;
          const isAccent = tier.id !== 'starter';

          return (
            <Card
              key={tier.id}
              variant="default"
              className={cn(
                'flex flex-col justify-between text-sf-ink',
                tier.featured ? 'sf-border-thick sf-shadow-lg' : 'sf-shadow-md',
                tier.cardClass,
                isAccent && 'text-[#171717]'
              )}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl font-extrabold">{tier.name}</h3>
                  {tier.featured ? (
                    <span className="font-mono text-xs font-bold">Popular</span>
                  ) : null}
                </div>
                <p
                  className={cn(
                    'mt-1 text-sm',
                    isAccent ? 'text-[#171717]/80' : 'text-sf-ink-muted'
                  )}
                >
                  {tier.audience}
                </p>

                <div className="mt-5 flex items-baseline gap-1.5 border-y-2 border-sf-border py-4">
                  <span className="font-display text-4xl font-extrabold tabular-nums">
                    ${price}
                  </span>
                  <span
                    className={cn(
                      'text-sm font-medium',
                      isAccent ? 'text-[#171717]/75' : 'text-sf-ink-muted'
                    )}
                  >
                    / month
                  </span>
                </div>

                <dl className="mt-5 space-y-2.5 text-sm">
                  {tier.limits.map((limit) => (
                    <div key={limit.label} className="flex items-baseline justify-between gap-3">
                      <dt
                        className={cn(
                          isAccent ? 'text-[#171717]/80' : 'text-sf-ink-muted'
                        )}
                      >
                        {limit.label}
                      </dt>
                      <dd className="font-semibold tabular-nums text-right">{limit.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-7">
                <Link href="/signup" className="block">
                  <Button
                    variant={tier.featured ? 'surface' : 'outline'}
                    className={cn(
                      'w-full',
                      isAccent && 'bg-white text-[#171717] border-[#171717] hover:bg-[#FDFBF6]'
                    )}
                  >
                    {tier.ctaLabel}
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
