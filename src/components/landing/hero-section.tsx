'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Button, Textarea } from '@/src/components/ui';
import { useAuth } from '@/src/components/auth/auth-provider';
import { promptInputSchema } from '@/src/lib/validations/website';
import { PROMPT_SUGGESTIONS } from './landing-data';

export interface HeroSectionProps {
  prompt: string;
  onPromptChange: (value: string) => void;
}

export function HeroSection({ prompt, onPromptChange }: HeroSectionProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = promptInputSchema.safeParse(prompt);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Describe your website first.');
      return;
    }

    setError(undefined);
    const encoded = encodeURIComponent(parsed.data);
    router.push(user ? `/dashboard?prompt=${encoded}` : `/signup?prompt=${encoded}`);
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 border-b-2 border-bs-border">
      <div className="grid gap-10 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-sm font-medium text-bs-ink-muted">
            <span>AI Website Builder</span>
            <span aria-hidden="true">·</span>
            <span>Visual Editing &amp; Source Export</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] tracking-tight text-bs-ink">
            From an idea to a website, in seconds.
          </h1>

          <p className="mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-bs-ink-muted">
            Describe the site you want in plain language. Blocksy builds a structured layout you can
            preview across screens, edit with targeted instructions or direct controls, and export
            as clean React code.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-bs-ink-muted">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="h-2.5 w-2.5 border border-bs-border bg-bs-accent" aria-hidden="true" />
              Structured JSON schema
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="h-2.5 w-2.5 border border-bs-border bg-bs-secondary" aria-hidden="true" />
              Independent site styling
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="h-2.5 w-2.5 border border-bs-border bg-bs-mint" aria-hidden="true" />
              Responsive preview
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center">
          <form
            id="hero-prompt"
            onSubmit={handleSubmit}
            noValidate
            className="mr-1.5 sm:mr-0 rounded-[4px] bs-border-thick bg-bs-surface p-5 sm:p-6 bs-shadow-md sm:bs-shadow-lg"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="font-display text-lg font-bold text-bs-ink">Describe your website</p>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-3 w-3 bs-border bg-bs-secondary" />
                <span className="h-3 w-3 bs-border bg-bs-accent" />
                <span className="h-3 w-3 bs-border bg-bs-mint" />
              </div>
            </div>

            <Textarea
              label="Website prompt"
              placeholder="Create a minimal portfolio for an architectural photographer with a gallery, client testimonials, and booking contact form."
              rows={4}
              value={prompt}
              onChange={(e) => {
                onPromptChange(e.target.value);
                if (error) setError(undefined);
              }}
              error={error}
            />

            <div className="mt-4 flex flex-wrap gap-2">
              {PROMPT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    onPromptChange(suggestion);
                    if (error) setError(undefined);
                  }}
                  className="cursor-pointer rounded-[2px] border-2 border-bs-border bg-bs-surface-muted px-2.5 py-1 text-left text-xs font-semibold text-bs-ink transition-colors hover:bg-bs-lavender"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-bs-border pt-4">
              <span className="text-xs text-bs-ink-muted">No credit card required to start.</span>
              <Button type="submit" variant="primary" size="lg">
                Generate Website
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
