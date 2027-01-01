'use client';

import { motion } from 'motion/react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/src/components/ui';
import { BlockReveal } from './motion-primitives';

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-bs-border">
      <BlockReveal className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold text-bs-ink-muted">Capabilities</p>
        <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-bs-ink text-balance">
          Built for speed without sacrificing control.
        </h2>
      </BlockReveal>

      {/* Asymmetric Bento grid */}
      <div className="grid gap-6 lg:grid-cols-3 items-stretch">
        <BlockReveal delay={0} className="lg:col-span-2 flex">
          <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.16 }} className="flex w-full">
            <Card variant="accent" className="flex w-full flex-col justify-between">
              <CardHeader>
                <CardTitle className="text-2xl">Structured generation, never fragile code dumps</CardTitle>
                <CardDescription className="text-bs-accent-ink/85 text-base max-w-xl">
                  Every prompt compiles into strict JSON mapped to 12 reusable React sections. Zod
                  validates every payload before rendering or exporting so layouts stay predictable.
                </CardDescription>
              </CardHeader>
              <div className="mt-6 grid gap-3 sm:grid-cols-3 border-t-2 border-bs-border pt-4 text-sm font-bold text-bs-accent-ink">
                <span>12 section types</span>
                <span>Zod validated output</span>
                <span>Zero arbitrary scripts</span>
              </div>
            </Card>
          </motion.div>
        </BlockReveal>

        <BlockReveal delay={0.07} className="flex">
          <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.16 }} className="flex w-full">
            <Card variant="lavender" className="flex w-full flex-col justify-between">
              <CardHeader>
                <CardTitle>Targeted AI edits</CardTitle>
                <CardDescription className="text-bs-lavender-ink/85">
                  Update one section or adjust site-wide theme details without rewriting unrelated parts
                  of your website.
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>
        </BlockReveal>

        <BlockReveal delay={0.1} className="flex">
          <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.16 }} className="flex w-full">
            <Card variant="mint" className="flex w-full flex-col justify-between">
              <CardHeader>
                <CardTitle>Direct properties inspector</CardTitle>
                <CardDescription className="text-bs-mint-ink/85">
                  Adjust headings, alignment, colors, fonts, corner radius, buttons, and repeating items
                  directly whenever you want exact manual control.
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>
        </BlockReveal>

        <BlockReveal delay={0.14} className="lg:col-span-2 flex">
          <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.16 }} className="flex w-full">
            <Card variant="default" className="flex w-full flex-col justify-between">
              <CardHeader>
                <CardTitle className="text-2xl">Private accounts, saved versions, clean export</CardTitle>
                <CardDescription className="text-base max-w-xl">
                  Supabase Auth and Row Level Security keep every project scoped to its owner. Browse
                  and restore immutable snapshots anytime, and download a standalone Vite + React 19 +
                  Tailwind CSS v4 ZIP archive.
                </CardDescription>
              </CardHeader>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t-2 border-bs-border pt-4 text-sm font-semibold text-bs-ink-muted">
                <span>Desktop, tablet &amp; mobile preview</span>
                <span>One-click version restore</span>
                <span>React + Tailwind ZIP export</span>
              </div>
            </Card>
          </motion.div>
        </BlockReveal>
      </div>
    </section>
  );
}
