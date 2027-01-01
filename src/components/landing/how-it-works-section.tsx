'use client';

import { motion } from 'motion/react';
import { Card } from '@/src/components/ui';
import { BlockReveal } from './motion-primitives';

const steps = [
  {
    number: '01',
    title: 'Describe your idea',
    description:
      'Enter a plain-language prompt describing your audience, sections, tone, and goals. Blocksy drafts a strict, Zod-validated website JSON.',
    blockClass: 'bg-bs-accent',
  },
  {
    number: '02',
    title: 'Refine visually or via chat',
    description:
      'Target single sections with AI edit instructions or adjust headings, alignment, colors, fonts, buttons, and items directly in the inspector.',
    blockClass: 'bg-bs-secondary',
  },
  {
    number: '03',
    title: 'Save versions and export',
    description:
      'Keep immutable snapshots you can restore anytime, preview across desktop, tablet, and mobile, and download a standalone React + Tailwind ZIP.',
    blockClass: 'bg-bs-mint',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-bs-border">
      <BlockReveal className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold text-bs-ink-muted">How it works</p>
        <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-bs-ink text-balance">
          Three clear steps from concept to downloadable code.
        </h2>
      </BlockReveal>

      <div className="grid gap-6 md:grid-cols-3 items-stretch">
        {steps.map((step, index) => (
          <BlockReveal key={step.number} delay={index * 0.07} className="flex">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.16 }}
              className="group flex w-full"
            >
              <Card variant="default" className="flex w-full flex-col justify-between transition-shadow duration-150 group-hover:bs-shadow-lg">
                <div>
                  <div
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-[4px] bs-border font-display text-lg font-extrabold text-[#171717] transition-transform duration-150 group-hover:-rotate-3 ${step.blockClass}`}
                  >
                    {step.number}
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-bs-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-bs-ink-muted">{step.description}</p>
                </div>
              </Card>
            </motion.div>
          </BlockReveal>
        ))}
      </div>
    </section>
  );
}
