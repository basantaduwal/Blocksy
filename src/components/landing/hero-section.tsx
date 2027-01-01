'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Camera,
  Coffee,
  Laptop,
  Loader2,
  PenTool,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '@/src/components/auth/auth-provider';
import { BlocksyLogo } from '@/src/components/ui';
import { usePageLoader } from '@/src/components/ui/page-loader';
import { promptInputSchema } from '@/src/lib/validations/website';
import { cn } from '@/src/lib/utils/cn';
import { BLOCK_EASE, BLOCK_SPRING } from './motion-primitives';

export interface HeroSectionProps {
  prompt: string;
  onPromptChange: (value: string) => void;
}

const MAX_PROMPT_LENGTH = 2000;

const QUICK_PROMPTS = [
  {
    id: 'portfolio',
    label: 'Photography portfolio',
    Icon: Camera,
    prompt:
      'Create a minimal editorial photography portfolio with a full-bleed hero, artist bio, gallery grid, client testimonials, and booking contact form.',
  },
  {
    id: 'roastery',
    label: 'Coffee roastery',
    Icon: Coffee,
    prompt:
      'Build a warm website for an independent coffee roastery with a seasonal roast story, menu highlights, wholesale inquiry section, and cafe hours.',
  },
  {
    id: 'saas',
    label: 'SaaS launch page',
    Icon: Laptop,
    prompt:
      'Design a dark-mode product launch page for a developer workflow tool with a clear hero, feature breakdown, transparent pricing table, and FAQ.',
  },
  {
    id: 'studio',
    label: 'Design studio',
    Icon: PenTool,
    prompt:
      'Build a crisp boutique design studio website with services overview, three featured case studies, client quotes, and a project inquiry form.',
  },
] as const;

export function HeroSection({ prompt, onPromptChange }: HeroSectionProps) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { isLoaded } = usePageLoader();
  const [error, setError] = useState<string | undefined>();
  const [shakeKey, setShakeKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const trimmedLength = prompt.trim().length;
  const isSubmitDisabled = isSubmitting || authLoading;

  // Keep the prompt bar compact on arrival and expand naturally for longer briefs
  // across viewport resizes so filled prompts never clip on mobile.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    const adjustHeight = () => {
      el.style.height = 'auto';
      const nextHeight = Math.min(Math.max(el.scrollHeight, 48), 168);
      el.style.height = `${nextHeight}px`;
    };

    adjustHeight();

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(adjustHeight) : null;
    observer?.observe(el);
    window.addEventListener('resize', adjustHeight);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', adjustHeight);
    };
  }, [prompt]);

  const submitPrompt = () => {
    if (isSubmitDisabled) return;

    const parsed = promptInputSchema.safeParse(prompt);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Describe your website in at least 10 characters.');
      setShakeKey((k) => k + 1);
      textareaRef.current?.focus();
      return;
    }

    setError(undefined);
    setIsSubmitting(true);
    const encoded = encodeURIComponent(parsed.data);
    const destination = user ? `/dashboard?prompt=${encoded}` : `/signup?prompt=${encoded}`;
    router.push(destination);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitPrompt();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitPrompt();
    }
  };

  const handlePickExample = (nextPrompt: string) => {
    onPromptChange(nextPrompt);
    if (error) setError(undefined);
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  return (
    <section className="relative flex min-h-[calc(100svh-4.125rem)] flex-col justify-center overflow-x-clip py-12 sm:py-16 lg:py-20">
      {/* Subtle drafting-grid backdrop so the full-screen canvas feels intentional */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(color-mix(in_srgb,var(--bs-ink)_16%,transparent)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_78%_70%_at_50%_46%,#000_45%,transparent_100%)]"
      />

      <div className="mx-auto w-full max-w-4xl">
        {/* Eyebrow badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.3, ease: BLOCK_EASE }}
          className="mb-5 sm:mb-6"
        >
          <span className="inline-flex items-center gap-2 rounded-[4px] border-2 border-bs-border bg-bs-surface px-3 py-1 text-xs font-extrabold tracking-tight text-bs-ink shadow-[2px_2px_0_0_var(--bs-ink)]">
            <BlocksyLogo showWordmark={false} className="h-4 w-auto" />
            AI Website Builder
          </span>
        </motion.div>

        {/* Bold two-line headline with stamped accent block */}
        <h1 className="font-display text-[2.65rem] sm:text-6xl lg:text-[4.5rem] font-extrabold leading-[1.03] tracking-[-0.03em] text-bs-ink text-balance">
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.34, ease: BLOCK_EASE }}
            className="block"
          >
            Your ideas.
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.34, delay: 0.06, ease: BLOCK_EASE }}
            className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2"
          >
            <span>Built into real</span>
            <motion.span
              initial={{ opacity: 0, scale: 0.86, rotate: -3.5, y: 6 }}
              animate={
                isLoaded
                  ? { opacity: 1, scale: 1, rotate: -0.8, y: 0 }
                  : { opacity: 0, scale: 0.86, rotate: -3.5, y: 6 }
              }
              transition={{ ...BLOCK_SPRING, delay: 0.14 }}
              whileHover={{ rotate: 0.6, scale: 1.03 }}
              className="inline-block cursor-default rounded-[4px] border-[3px] border-bs-border bg-bs-accent px-3 sm:px-4 pb-1 pt-0.5 text-[#171717] shadow-[4px_4px_0_0_var(--bs-ink)]"
            >
              websites.
            </motion.span>
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.34, delay: 0.16, ease: BLOCK_EASE }}
          className="mt-6 max-w-2xl text-base sm:text-lg lg:text-[1.1875rem] font-medium leading-relaxed text-bs-ink-muted"
        >
          Describe what you need below. Blocksy drafts a structured 12-section site you can preview
          across screens, edit visually or with targeted instructions, and export as clean React
          code.
        </motion.p>

        {/* Unified Neubrutalist command-bar prompt composer */}
        <motion.form
          id="hero-prompt"
          onSubmit={handleSubmit}
          noValidate
          initial={{ opacity: 0, y: 16 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.38, delay: 0.22, ease: BLOCK_EASE }}
          className="mt-8 sm:mt-10"
        >
          <label htmlFor="hero-prompt-input" className="sr-only">
            Describe your website
          </label>

          <motion.div
            key={shakeKey}
            animate={shakeKey > 0 ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.32, ease: 'easeInOut' }}
            className={cn(
              'mr-1.5 sm:mr-0 flex flex-col gap-2.5 rounded-[6px] border-[3px] bg-bs-surface p-2 sm:p-2.5 transition-[box-shadow,transform] duration-150 sm:flex-row sm:items-end',
              error
                ? 'border-bs-danger shadow-[5px_5px_0_0_var(--bs-danger)]'
                : isFocused
                  ? 'border-bs-border shadow-[6px_6px_0_0_var(--bs-ink)] -translate-x-px -translate-y-px'
                  : 'border-bs-border shadow-[5px_5px_0_0_var(--bs-ink)]'
            )}
          >
            <textarea
              ref={textareaRef}
              id="hero-prompt-input"
              rows={1}
              maxLength={MAX_PROMPT_LENGTH}
              disabled={isSubmitting}
              value={prompt}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'hero-prompt-error' : 'hero-prompt-hint'}
              placeholder="A warm website for an independent coffee roastery with menu and hours..."
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              onChange={(e) => {
                onPromptChange(e.target.value);
                if (error) setError(undefined);
              }}
              className="min-h-[48px] max-h-[168px] w-full sm:flex-1 resize-none overflow-y-auto bg-transparent px-3 py-2.5 text-base font-medium leading-snug text-bs-ink placeholder:text-bs-ink-muted/75 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="group inline-flex min-h-12 w-full sm:w-auto shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[4px] border-2 border-bs-border bg-bs-accent px-6 py-3 font-display text-base font-extrabold text-[#171717] shadow-[2px_2px_0_0_var(--bs-ink)] transition-[transform,box-shadow,filter] duration-100 hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_0_var(--bs-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bs-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Opening studio...
                </>
              ) : (
                <>
                  Generate Website
                  <ArrowRight
                    className="h-4 w-4 stroke-[2.5] transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </motion.div>

          {/* Inline feedback row */}
          <div className="mt-2.5 flex min-h-5 flex-wrap items-center justify-between gap-2 px-0.5 text-xs">
            <AnimatePresence mode="wait">
              {error ? (
                <motion.p
                  key="error"
                  id="hero-prompt-error"
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="font-bold text-bs-danger"
                >
                  {error}
                </motion.p>
              ) : (
                <motion.p
                  key="hint"
                  id="hero-prompt-hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="font-medium text-bs-ink-muted"
                >
                  {user
                    ? 'Press Enter to open your studio dashboard with this brief pre-filled.'
                    : 'Free account required to generate & save. No credit card needed.'}
                </motion.p>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {(trimmedLength > 0 || isFocused) ? (
                <motion.span
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.14 }}
                  className="font-mono font-semibold tabular-nums text-bs-ink-muted"
                >
                  {trimmedLength} / {MAX_PROMPT_LENGTH}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>
        </motion.form>

        {/* Clean clickable example starters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.34, delay: 0.3, ease: BLOCK_EASE }}
          className="mt-5 flex flex-wrap items-center gap-2"
        >
          <span className="mr-1 text-xs font-extrabold text-bs-ink">Try:</span>
          {QUICK_PROMPTS.map(({ id, label, Icon, prompt: presetPrompt }) => {
            const isActive = prompt.trim() === presetPrompt;
            return (
              <motion.button
                key={id}
                type="button"
                disabled={isSubmitting}
                aria-pressed={isActive}
                whileHover={{ y: -2 }}
                whileTap={{ y: 1, scale: 0.98 }}
                transition={{ duration: 0.12 }}
                onClick={() => handlePickExample(presetPrompt)}
                className={cn(
                  'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[4px] border-2 border-bs-border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50',
                  isActive
                    ? 'bg-bs-ink text-bs-canvas shadow-[2px_2px_0_0_var(--bs-accent)]'
                    : 'bg-bs-surface text-bs-ink shadow-[2px_2px_0_0_var(--bs-ink)] hover:bg-bs-accent hover:text-[#171717]'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {label}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Subtle divider line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isLoaded ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.34, delay: 0.36, ease: BLOCK_EASE }}
          className="mt-10 border-t-2 border-bs-border/20 sm:mt-12"
        />
      </div>
    </section>
  );
}
