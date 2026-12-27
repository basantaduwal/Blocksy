'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/src/lib/utils/cn';
import { FAQ_ITEMS } from './landing-data';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" className="scroll-mt-20 py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="text-sm font-semibold text-sf-ink-muted">FAQ</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-sf-ink">
            Common questions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-sf-ink-muted">
            Straight answers about how Blocksy builds, styles, protects, and exports your websites.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            return (
              <div
                key={item.id}
                className="rounded-[4px] sf-border bg-sf-surface sf-shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-sf-ink hover:bg-sf-surface-muted transition-colors"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 transition-transform duration-150',
                      isOpen && 'rotate-180'
                    )}
                    aria-hidden="true"
                  />
                </button>
                {isOpen ? (
                  <div
                    id={panelId}
                    className="border-t-2 border-sf-border bg-sf-surface px-5 py-4 text-sm leading-relaxed text-sf-ink-muted"
                  >
                    {item.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
