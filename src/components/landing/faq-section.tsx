'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/src/lib/utils/cn';
import { FAQ_ITEMS } from './landing-data';
import { BLOCK_EASE, BlockReveal } from './motion-primitives';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" className="scroll-mt-20 py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-12">
        <BlockReveal className="lg:col-span-4">
          <p className="text-sm font-semibold text-bs-ink-muted">FAQ</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-bs-ink">
            Common questions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-bs-ink-muted">
            Straight answers about how Blocksy builds, styles, protects, and exports your websites.
          </p>
        </BlockReveal>

        <div className="lg:col-span-8 space-y-3">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            return (
              <BlockReveal key={item.id} delay={index * 0.04}>
                <div className="rounded-[4px] bs-border bg-bs-surface bs-shadow-sm overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-bs-ink hover:bg-bs-surface-muted transition-colors"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={cn(
                        'h-5 w-5 shrink-0 transition-transform duration-200',
                        isOpen && 'rotate-180'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={panelId}
                        key="answer"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: BLOCK_EASE }}
                        className="border-t-2 border-bs-border bg-bs-surface px-5 py-4 text-sm leading-relaxed text-bs-ink-muted"
                      >
                        {item.answer}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </BlockReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
