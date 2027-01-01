'use client';

import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, Card } from '@/src/components/ui';
import { EXAMPLE_TEMPLATES } from './landing-data';
import { BlockReveal } from './motion-primitives';

export interface ExamplesSectionProps {
  onSelectPrompt: (prompt: string) => void;
}

export function ExamplesSection({ onSelectPrompt }: ExamplesSectionProps) {
  return (
    <section id="examples" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-bs-border">
      <BlockReveal className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold text-bs-ink-muted">Example websites</p>
        <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-bs-ink text-balance">
          Three prompts, three completely different visual styles.
        </h2>
        <p className="mt-2 text-sm sm:text-base text-bs-ink-muted">
          Blocksy adapts each site&apos;s palette, typography, and layout to your brief instead of
          forcing Neubrutalist styling onto your visitors.
        </p>
      </BlockReveal>

      <div className="grid gap-6 md:grid-cols-3 items-stretch">
        {EXAMPLE_TEMPLATES.map((template, index) => {
          const { preview } = template;
          return (
            <BlockReveal key={template.id} delay={index * 0.07} className="flex">
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.18 }}
                className="group flex w-full"
              >
                <Card
                  variant="default"
                  padding="none"
                  className="flex w-full flex-col overflow-hidden transition-shadow duration-150 group-hover:bs-shadow-lg"
                >
                  {/* Miniature isolated website mockup */}
                  <div
                    className="flex flex-col border-b-2 border-bs-border"
                    style={{
                      backgroundColor: preview.canvasBg,
                      color: preview.textColor,
                    }}
                  >
                    {/* Mini top bar */}
                    <div
                      className="flex items-center justify-between border-b px-3.5 py-2"
                      style={{ borderColor: preview.borderColor }}
                    >
                      <span className="text-[11px] font-semibold tracking-tight">{template.name}</span>
                      <div
                        className="flex items-center gap-2.5 text-[10px]"
                        style={{ color: preview.mutedColor }}
                      >
                        {preview.navLinks.slice(0, 2).map((nav) => (
                          <span key={nav}>{nav}</span>
                        ))}
                      </div>
                    </div>

                    {/* Mini hero + photograph */}
                    <div className="p-3.5 space-y-3">
                      <div className="flex min-h-[3.25rem] items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className="text-[10px] font-medium truncate"
                            style={{ color: preview.mutedColor }}
                          >
                            {preview.eyebrow}
                          </p>
                          <p className={`mt-1 text-base leading-snug ${preview.headingStyle}`}>
                            {preview.headline}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 px-2 py-1 text-[10px] font-semibold whitespace-nowrap ${preview.buttonRadiusClass}`}
                          style={{
                            backgroundColor: preview.accentColor,
                            color: preview.accentTextColor,
                          }}
                        >
                          {preview.ctaLabel}
                        </span>
                      </div>

                      <div
                        className="aspect-[16/10] w-full overflow-hidden border"
                        style={{
                          borderColor: preview.borderColor,
                          backgroundColor: preview.surfaceBg,
                        }}
                      >
                        <img
                          src={template.imageSrc}
                          alt={template.imageAlt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card details */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-bs-ink-muted">
                          {template.category}
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          {template.styleLabel}
                        </p>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3">
                        <h3 className="font-display text-xl font-bold text-bs-ink">
                          {template.name}
                        </h3>
                        <div className="flex items-center gap-1 shrink-0" aria-label={`${template.name} palette`}>
                          {preview.palette.map((hex) => (
                            <span
                              key={hex}
                              className="h-3.5 w-3.5 rounded-[2px] border border-bs-border"
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="mt-1.5 text-sm font-medium text-bs-ink">
                        {template.designDirection}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-bs-ink-muted">
                        Prompt: &ldquo;{template.prompt}&rdquo;
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t-2 border-bs-border">
                      <Button
                        variant="surface"
                        size="sm"
                        className="w-full justify-between"
                        onClick={() => onSelectPrompt(template.prompt)}
                      >
                        Use this prompt
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </BlockReveal>
          );
        })}
      </div>
    </section>
  );
}
