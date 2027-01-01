'use client';

import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { Button, Card } from '@/src/components/ui';
import { EXAMPLE_TEMPLATES } from './landing-data';
import { BlockReveal } from './motion-primitives';

export interface ExamplesSectionProps {
  onSelectPrompt: (prompt: string) => void;
}

type ExampleTemplate = (typeof EXAMPLE_TEMPLATES)[number];

interface StackedExampleCardProps {
  template: ExampleTemplate;
  index: number;
  total: number;
  progress: MotionValue<number>;
  onSelectPrompt: (prompt: string) => void;
}

function StackedExampleCard({
  template,
  index,
  total,
  progress,
  onSelectPrompt,
}: StackedExampleCardProps) {
  const { preview } = template;
  const stepLabel = String(index + 1).padStart(2, '0');
  const rangeStart = index / total;
  const targetScale = 1 - (total - 1 - index) * 0.035;
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const overlayOpacity = useTransform(
    progress,
    [rangeStart, Math.min(1, rangeStart + 0.45)],
    [0, index === total - 1 ? 0 : 0.08]
  );

  return (
    <div
      className="sticky flex items-start justify-center"
      style={{
        top: `${5.5 + index * 2}rem`,
        zIndex: index + 1,
      }}
    >
      <motion.div
        style={{
          scale,
          transformOrigin: 'top center',
        }}
        className="group relative w-full will-change-transform"
      >
        <Card
          variant="default"
          padding="none"
          className="relative grid w-full overflow-hidden rounded-[10px] border-[3px] border-bs-border bg-bs-surface shadow-[6px_6px_0_0_var(--bs-ink)] md:grid-cols-12 md:min-h-[420px]"
        >
          {/* Subtle dim layer as subsequent cards stack on top */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: overlayOpacity }}
            className="pointer-events-none absolute inset-0 z-20 bg-bs-ink"
          />

          {/* Large index number watermark in top-right */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-6 top-4 z-10 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-bs-ink/20 select-none"
          >
            {stepLabel}
          </span>

          {/* Left column: editorial details */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10 md:col-span-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full border-2 border-bs-border bg-bs-canvas px-3 py-1 text-[11px] font-bold text-bs-ink">
                  {template.category}
                </span>
              </div>

              <h3 className="mt-5 font-display text-3xl sm:text-4xl font-extrabold leading-[1.06] tracking-[-0.025em] text-bs-ink">
                {template.name}
              </h3>

              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-bs-ink-muted">
                {template.designDirection}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-bs-ink-muted/85">
                Prompt: &ldquo;{template.prompt}&rdquo;
              </p>

              <div className="mt-4 flex items-center gap-2">
                <span className="text-[11px] font-bold text-bs-ink-muted">
                  {template.styleLabel}
                </span>
                <div className="flex items-center gap-1" aria-label={`${template.name} palette`}>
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
            </div>

            <div className="mt-6">
              <Button
                variant="primary"
                size="sm"
                className="w-full sm:w-auto justify-between gap-3"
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

          {/* Right column: complete framed miniature website mockup */}
          <div className="relative flex items-center justify-center overflow-hidden border-t-2 border-bs-border bg-bs-canvas px-5 py-8 sm:px-8 md:col-span-7 md:border-l-2 md:border-t-0 md:pt-16 md:pb-8">
            <div
              className="w-full overflow-hidden rounded-[8px] border-2 border-bs-border shadow-[0_12px_30px_-8px_rgba(0,0,0,0.22)]"
              style={{
                backgroundColor: preview.canvasBg,
                color: preview.textColor,
              }}
            >
              {/* Mini top bar */}
              <div
                className="flex items-center justify-between border-b px-4 py-2.5"
                style={{ borderColor: preview.borderColor }}
              >
                <span className="text-xs font-semibold tracking-tight">{template.name}</span>
                <div
                  className="flex items-center gap-3 text-[11px]"
                  style={{ color: preview.mutedColor }}
                >
                  {preview.navLinks.slice(0, 3).map((nav) => (
                    <span key={nav}>{nav}</span>
                  ))}
                </div>
              </div>

              {/* Mini hero + photograph */}
              <div className="p-4 sm:p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-medium truncate"
                      style={{ color: preview.mutedColor }}
                    >
                      {preview.eyebrow}
                    </p>
                    <p className={`mt-1 text-lg sm:text-xl leading-snug ${preview.headingStyle}`}>
                      {preview.headline}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap ${preview.buttonRadiusClass}`}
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
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

export function ExamplesSection({ onSelectPrompt }: ExamplesSectionProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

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

      <div ref={stackRef} className="relative flex flex-col gap-16 pb-12">
        {EXAMPLE_TEMPLATES.map((template, index) => (
          <StackedExampleCard
            key={template.id}
            template={template}
            index={index}
            total={EXAMPLE_TEMPLATES.length}
            progress={scrollYProgress}
            onSelectPrompt={onSelectPrompt}
          />
        ))}
      </div>
    </section>
  );
}
