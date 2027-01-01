'use client';

import { ArrowUpRight } from 'lucide-react';
import { Button, Card } from '@/src/components/ui';
import { EXAMPLE_TEMPLATES } from './landing-data';

export interface ExamplesSectionProps {
  onSelectPrompt: (prompt: string) => void;
}

export function ExamplesSection({ onSelectPrompt }: ExamplesSectionProps) {
  return (
    <section id="examples" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-bs-border">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold text-bs-ink-muted">Example websites</p>
        <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-bs-ink">
          Start from a prompt that matches your craft.
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3 items-stretch">
        {EXAMPLE_TEMPLATES.map((template) => (
          <Card
            key={template.id}
            variant="default"
            padding="none"
            className="flex flex-col overflow-hidden"
          >
            <div className={`aspect-[4/3] w-full border-b-2 border-bs-border overflow-hidden ${template.surfaceClass}`}>
              <img
                src={template.imageSrc}
                alt={template.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="text-xs font-semibold text-bs-ink-muted">
                  {template.category}
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  {template.styleLabel}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold text-bs-ink">
                  {template.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-bs-ink-muted">
                  {template.prompt}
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
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
