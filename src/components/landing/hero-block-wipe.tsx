'use client';

import { type ReactNode, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Check } from 'lucide-react';
import { useLenis } from 'lenis/react';
import {
  type MotionValue,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

interface ColumnGlyph {
  char: string;
  top: string;
  left: string;
}

interface ColumnCounter {
  value: string;
  label: string;
  top: string;
}

interface WipeColumnConfig {
  id: string;
  range: [number, number];
  glyphs: ColumnGlyph[];
  /** Kinetic display figure riding near the top edge of the rising column */
  counter?: ColumnCounter;
  hideOnMobile?: boolean;
}

const WIPE_COLUMNS: WipeColumnConfig[] = [
  {
    id: 'c0',
    range: [0.06, 0.48],
    counter: { value: '12', label: 'sections', top: '8%' },
    glyphs: [
      { char: '+', top: '34%', left: '22%' },
      { char: '▪', top: '52%', left: '68%' },
      { char: '×', top: '70%', left: '26%' },
      { char: ':', top: '86%', left: '66%' },
    ],
  },
  {
    id: 'c1',
    range: [0.20, 0.60],
    glyphs: [
      { char: '▫', top: '16%', left: '54%' },
      { char: '+', top: '38%', left: '24%' },
      { char: '—', top: '62%', left: '62%' },
      { char: '▪', top: '82%', left: '30%' },
    ],
  },
  {
    id: 'c2',
    range: [0.12, 0.52],
    glyphs: [
      { char: '×', top: '14%', left: '30%' },
      { char: ':', top: '36%', left: '70%' },
      { char: '▫', top: '58%', left: '26%' },
      { char: '+', top: '80%', left: '66%' },
    ],
    hideOnMobile: true,
  },
  {
    id: 'c3',
    range: [0.01, 0.42],
    glyphs: [
      { char: '▪', top: '10%', left: '20%' },
      { char: '+', top: '28%', left: '72%' },
      { char: '—', top: '48%', left: '28%' },
      { char: '▫', top: '70%', left: '66%' },
      { char: '×', top: '86%', left: '24%' },
    ],
  },
  {
    id: 'c4',
    range: [0.22, 0.62],
    glyphs: [
      { char: '+', top: '18%', left: '64%' },
      { char: ':', top: '42%', left: '28%' },
      { char: '▪', top: '66%', left: '60%' },
      { char: '▫', top: '84%', left: '26%' },
    ],
    hideOnMobile: true,
  },
  {
    id: 'c5',
    range: [0.14, 0.54],
    counter: { value: '3', label: 'viewports', top: '10%' },
    glyphs: [
      { char: '▫', top: '36%', left: '30%' },
      { char: '×', top: '58%', left: '68%' },
      { char: '+', top: '80%', left: '24%' },
    ],
  },
  {
    id: 'c6',
    range: [0.08, 0.49],
    counter: { value: 'ZIP', label: 'export', top: '8%' },
    glyphs: [
      { char: ':', top: '34%', left: '62%' },
      { char: '—', top: '52%', left: '24%' },
      { char: '+', top: '70%', left: '66%' },
      { char: '▪', top: '86%', left: '30%' },
    ],
  },
];

const WIPE_STATS = [
  { value: '12', label: 'Validated section types' },
  { value: '3', label: 'Responsive preview modes' },
  { value: '1-click', label: 'React + Tailwind ZIP' },
] as const;

const MODULAR_STACK = [
  { index: '01', name: 'Navbar', detail: 'Brand & navigation links', tag: 'Header', offsetClass: 'lg:translate-x-0' },
  { index: '02', name: 'Hero', detail: 'Headline, copy & primary CTA', tag: 'Layout', offsetClass: 'lg:translate-x-4' },
  { index: '03', name: 'Pricing', detail: 'Structured plans & comparisons', tag: 'Grid', offsetClass: 'lg:translate-x-1' },
  { index: '04', name: 'Footer', detail: 'Directory links & colophon', tag: 'Links', offsetClass: 'lg:translate-x-5' },
] as const;

interface WipeColumnProps {
  config: WipeColumnConfig;
  progress: MotionValue<number>;
}

function WipeColumn({ config, progress }: WipeColumnProps) {
  const y = useTransform(progress, config.range, ['104%', '0%']);
  const counterOpacity = useTransform(progress, [0.46, 0.60], [1, 0]);
  const counterY = useTransform(progress, [0.46, 0.60], [0, -18]);
  const seamOpacity = useTransform(progress, [0.54, 0.64], [1, 0]);

  return (
    <motion.div
      style={{ y }}
      aria-hidden="true"
      className={[
        'relative h-full -ml-[1px] w-[calc(100%+2px)] bg-bs-accent border-t-[3px] border-[#171717] will-change-transform',
        config.hideOnMobile ? 'hidden sm:block' : 'block',
      ].join(' ')}
    >
      {/* Subtle architectural edge hairline visible while columns are moving */}
      <motion.span
        style={{ opacity: seamOpacity }}
        className="pointer-events-none absolute inset-y-0 right-0 w-px bg-[#171717]/15"
      />

      {/* Crisp drafting registration glyphs */}
      {config.glyphs.map((glyph) => (
        <span
          key={`${config.id}-${glyph.top}-${glyph.left}`}
          style={{ top: glyph.top, left: glyph.left }}
          className="absolute font-mono text-sm font-bold leading-none text-[#171717]/35 select-none"
        >
          {glyph.char}
        </span>
      ))}

      {/* Kinetic display counter riding right near the leading top edge of the rising column */}
      {config.counter ? (
        <motion.div
          style={{ opacity: counterOpacity, y: counterY, top: config.counter.top }}
          className="absolute inset-x-3 sm:inset-x-4 text-[#171717] select-none will-change-transform"
        >
          <p className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-extrabold leading-none tracking-[-0.04em] tabular-nums">
            {config.counter.value}
          </p>
          <p className="mt-1.5 font-mono text-[11px] sm:text-xs font-bold leading-none text-[#171717]/80">
            {config.counter.label}
          </p>
        </motion.div>
      ) : null}
    </motion.div>
  );
}

function StackCardSurface({ item }: { item: (typeof MODULAR_STACK)[number] }) {
  return (
    <div
      className={[
        'flex items-center justify-between gap-4 rounded-[4px] border-2 border-[#171717] bg-[#FDFBF6] px-4 py-3 text-[#171717] shadow-[4px_4px_0_0_#171717]',
        item.offsetClass,
      ].join(' ')}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-mono text-xs font-bold tabular-nums text-[#171717]/60 shrink-0">
          {item.index}
        </span>
        <div className="min-w-0">
          <p className="font-display text-base font-extrabold leading-tight tracking-tight truncate">
            {item.name}
          </p>
          <p className="text-xs font-medium text-[#171717]/75 truncate">{item.detail}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="font-mono text-[11px] font-semibold text-[#171717]/70">{item.tag}</span>
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] border border-[#171717] bg-bs-mint text-[#171717]">
          <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function AnimatedStackCard({
  item,
  progress,
  idx,
}: {
  item: (typeof MODULAR_STACK)[number];
  progress: MotionValue<number>;
  idx: number;
}) {
  const start = 0.62 + idx * 0.04;
  const end = start + 0.11;
  const cardX = useTransform(progress, [start, end], [32, 0]);
  const cardY = useTransform(progress, [start, end], [14, 0]);
  const cardOpacity = useTransform(progress, [start, end], [0, 1]);

  return (
    <motion.div
      style={{ x: cardX, y: cardY, opacity: cardOpacity }}
      className="pb-1 pr-2 will-change-transform"
    >
      <StackCardSurface item={item} />
    </motion.div>
  );
}

function StatementBandStatic({ onJumpToPreview }: { onJumpToPreview: () => void }) {
  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col justify-between gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:px-8 text-[#171717]">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs sm:text-sm font-bold tracking-[0.06em] text-[#171717]/80">
            Structured website builder
          </p>
          <h2 className="mt-3 font-display text-[2.25rem] sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-balance">
            Plain prompts become modular blocks you can edit and export.
          </h2>
          <p className="mt-5 max-w-xl text-sm sm:text-base font-medium leading-relaxed text-[#171717]/85">
            Every site is built from Zod-validated sections, styled independently from Blocksy&apos;s
            editor chrome, and backed by immutable versions you can restore anytime.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onJumpToPreview}
              className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[4px] border-2 border-[#171717] bg-[#171717] px-5 py-2.5 font-display text-sm font-extrabold text-[#FDFBF6] shadow-[3px_3px_0_0_rgba(23,23,23,0.3)] transition-[transform,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px]"
            >
              See editor preview
              <ArrowDown className="h-4 w-4 transition-transform duration-150 group-hover:translate-y-0.5" aria-hidden="true" />
            </button>
            <Link
              href="/#examples"
              className="inline-flex min-h-11 items-center gap-1.5 font-display text-sm font-extrabold text-[#171717] underline decoration-2 underline-offset-4 hover:opacity-80"
            >
              Browse examples
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-5">
          <p className="font-mono text-xs font-bold tracking-[0.04em] text-[#171717]/75">
            Zod-validated section stack · Isolated site CSS
          </p>
          {MODULAR_STACK.map((item) => (
            <div key={item.index} className="pb-1 pr-2">
              <StackCardSurface item={item} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 border-t-2 border-[#171717] pt-6 sm:grid-cols-3 sm:divide-x-2 sm:divide-[#171717]/20 sm:pt-7">
        {WIPE_STATS.map((stat, idx) => (
          <div
            key={stat.label}
            className={idx === 0 ? 'py-2 sm:pr-8' : idx === 1 ? 'py-2 sm:px-8' : 'py-2 sm:pl-8'}
          >
            <p className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-none tracking-[-0.035em] tabular-nums">
              {stat.value}
            </p>
            <p className="mt-2 font-mono text-xs font-semibold text-[#171717]/80">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatementBandAnimated({
  progress,
  interactive,
  onJumpToPreview,
}: {
  progress: MotionValue<number>;
  interactive: boolean;
  onJumpToPreview: () => void;
}) {
  // Exact 0px-height start clip ensures zero shadow or descender leak before the curtain closes
  const copyClip = useTransform(
    progress,
    [0.58, 0.74],
    ['inset(100% 0% 0% 0%)', 'inset(-4px -8px -12px -4px)']
  );
  const copyY = useTransform(progress, [0.58, 0.74], [24, 0]);
  const captionOpacity = useTransform(progress, [0.60, 0.72], [0, 1]);
  const statRuleScaleX = useTransform(progress, [0.64, 0.76], [0, 1]);
  const stat0Clip = useTransform(
    progress,
    [0.66, 0.78],
    ['inset(100% 0% 0% 0%)', 'inset(-4px -4px -8px -4px)']
  );
  const stat1Clip = useTransform(
    progress,
    [0.69, 0.81],
    ['inset(100% 0% 0% 0%)', 'inset(-4px -4px -8px -4px)']
  );
  const stat2Clip = useTransform(
    progress,
    [0.72, 0.84],
    ['inset(100% 0% 0% 0%)', 'inset(-4px -4px -8px -4px)']
  );
  const statClips = [stat0Clip, stat1Clip, stat2Clip];

  return (
    <div
      aria-hidden={!interactive}
      className="mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-4 pb-14 pt-20 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8 text-[#171717]"
    >
      <div className="my-auto grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
        <motion.div
          style={{ clipPath: copyClip, y: copyY }}
          className="lg:col-span-7 pb-2 pr-2 will-change-transform"
        >
          <p className="font-mono text-xs sm:text-sm font-bold tracking-[0.06em] text-[#171717]/80">
            Structured website builder
          </p>
          <h2 className="mt-3 font-display text-[2.1rem] sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-balance">
            Plain prompts become modular blocks you can edit and export.
          </h2>
          <p className="mt-4 sm:mt-5 max-w-xl text-sm sm:text-base font-medium leading-relaxed text-[#171717]/85">
            Every site is built from Zod-validated sections, styled independently from Blocksy&apos;s
            editor chrome, and backed by immutable versions you can restore anytime.
          </p>

          <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              tabIndex={interactive ? undefined : -1}
              onClick={onJumpToPreview}
              className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[4px] border-2 border-[#171717] bg-[#171717] px-5 py-2.5 font-display text-sm font-extrabold text-[#FDFBF6] shadow-[3px_3px_0_0_rgba(23,23,23,0.3)] transition-[transform,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px]"
            >
              See editor preview
              <ArrowDown className="h-4 w-4 transition-transform duration-150 group-hover:translate-y-0.5" aria-hidden="true" />
            </button>
            <Link
              href="/#examples"
              tabIndex={interactive ? undefined : -1}
              className="inline-flex min-h-11 items-center gap-1.5 font-display text-sm font-extrabold text-[#171717] underline decoration-2 underline-offset-4 hover:opacity-80"
            >
              Browse examples
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>

        {/* Right-column modular block stack that slides cleanly into alignment */}
        <div className="hidden lg:flex lg:col-span-5 flex-col gap-3.5 pr-4">
          <motion.p
            style={{ opacity: captionOpacity }}
            className="font-mono text-xs font-bold tracking-[0.04em] text-[#171717]/75"
          >
            Zod-validated section stack · Isolated site CSS
          </motion.p>
          {MODULAR_STACK.map((item, idx) => (
            <AnimatedStackCard key={item.index} item={item} progress={progress} idx={idx} />
          ))}
        </div>
      </div>

      {/* Bottom full-width architectural metric strip */}
      <div className="mt-6">
        <motion.div
          style={{ scaleX: statRuleScaleX, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-[#171717]"
          aria-hidden="true"
        />
        <div className="grid grid-cols-3 gap-4 pt-5 sm:gap-0 sm:divide-x-2 sm:divide-[#171717]/20 sm:pt-7">
          {WIPE_STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              style={{ clipPath: statClips[idx] }}
              className={[
                'will-change-transform',
                idx === 0 ? 'sm:pr-8' : idx === 1 ? 'sm:px-8' : 'sm:pl-8',
              ].join(' ')}
            >
              <p className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-none tracking-[-0.035em] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1.5 sm:mt-2 font-mono text-[11px] sm:text-xs font-semibold leading-snug text-[#171717]/80">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface HeroBlockWipeStageProps {
  hero: ReactNode;
}

/**
 * Scroll-linked staggered Neubrutalist block-wipe transition.
 * At scrollY = 0 the hero is completely unobstructed and interactive. Scrolling lifts 7 solid
 * accent columns stamped with kinetic counters and drafting ticks into a staircase wipe,
 * locking seamlessly into a poster-grade statement band revealed once the curtain closes.
 */
export function HeroBlockWipeStage({ hero }: HeroBlockWipeStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const lenis = useLenis();
  const [isBandRevealed, setIsBandRevealed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const revealed = latest >= 0.56;
    setIsBandRevealed((prev) => (prev === revealed ? prev : revealed));
  });

  const handleJumpToPreview = () => {
    const target = document.getElementById('editor-preview');
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { duration: 0.85 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Gently tuck and recede the hero behind the climbing accent staircase
  const heroY = useTransform(scrollYProgress, [0, 0.62], [0, -64]);
  const heroScale = useTransform(scrollYProgress, [0, 0.62], [1, 0.94]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.44, 0.62], [1, 0.55, 0.08]);

  // Seamless backing locks in right as the final staircase column reaches the top
  const solidFillOpacity = useTransform(scrollYProgress, [0.58, 0.64], [0, 1]);
  const bottomRuleOpacity = useTransform(scrollYProgress, [0, 0.10], [1, 0]);

  if (prefersReducedMotion) {
    return (
      <>
        <div className="w-full bg-bs-canvas">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">{hero}</div>
        </div>
        <section className="w-full border-t-2 border-[#171717] bg-bs-accent">
          <StatementBandStatic onJumpToPreview={handleJumpToPreview} />
        </section>
      </>
    );
  }

  return (
    <div ref={stageRef} className="relative z-0 w-full h-[235svh] -mt-16">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-bs-canvas">
        {/* Layer 0: Unobstructed interactive hero at scrollY = 0 */}
        <motion.div
          style={{ y: heroY, scale: heroScale, opacity: heroOpacity, transformOrigin: '50% 42%' }}
          className="relative z-0 flex h-full w-full flex-col justify-center pt-16 will-change-transform"
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">{hero}</div>
        </motion.div>

        {/* Contained flat 2px bottom divider visible at rest beneath the hero */}
        <motion.div
          style={{ opacity: bottomRuleOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[2px] z-0"
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="border-t-2 border-bs-border" />
          </div>
        </motion.div>

        {/* Layer 1: Staggered solid accent staircase columns with kinetic counters */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 grid grid-cols-5 sm:grid-cols-7 overflow-hidden"
        >
          {WIPE_COLUMNS.map((column) => (
            <WipeColumn key={column.id} config={column} progress={scrollYProgress} />
          ))}
        </div>

        {/* Seamless solid accent backing once columns lock flush (zero subpixel seams) */}
        <motion.div
          style={{ opacity: solidFillOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] bg-bs-accent"
        />

        {/* Layer 2: Poster-grade statement & modular stack, completely hidden until curtain closes */}
        <div
          className={[
            'absolute inset-0 z-20',
            isBandRevealed ? 'visible pointer-events-auto' : 'invisible pointer-events-none',
          ].join(' ')}
        >
          <StatementBandAnimated
            progress={scrollYProgress}
            interactive={isBandRevealed}
            onJumpToPreview={handleJumpToPreview}
          />
        </div>
      </div>
    </div>
  );
}

interface ExitStepConfig {
  id: string;
  /** Starting mid-tint height (%) and canvas step height (%) for the two-tier blend */
  midFrom: number;
  midTo: number;
  canvasFrom: number;
  canvasTo: number;
  glyph?: string;
  hideOnMobile?: boolean;
}

const EXIT_STEPS: ExitStepConfig[] = [
  { id: 'e0', midFrom: 58, midTo: 82, canvasFrom: 28, canvasTo: 66, glyph: '+' },
  { id: 'e1', midFrom: 34, midTo: 64, canvasFrom: 12, canvasTo: 48 },
  { id: 'e2', midFrom: 66, midTo: 88, canvasFrom: 36, canvasTo: 72, glyph: '▫', hideOnMobile: true },
  { id: 'e3', midFrom: 24, midTo: 54, canvasFrom: 6, canvasTo: 42, glyph: '▪' },
  { id: 'e4', midFrom: 54, midTo: 80, canvasFrom: 26, canvasTo: 64, hideOnMobile: true },
  { id: 'e5', midFrom: 38, midTo: 68, canvasFrom: 16, canvasTo: 52, glyph: ':' },
  { id: 'e6', midFrom: 62, midTo: 86, canvasFrom: 32, canvasTo: 68, glyph: '+' },
];

function ExitStepColumn({
  step,
  progress,
}: {
  step: ExitStepConfig;
  progress: MotionValue<number>;
}) {
  const midY = useTransform(progress, [0, 1], [`${100 - step.midFrom}%`, `${100 - step.midTo}%`]);
  const canvasY = useTransform(
    progress,
    [0, 1],
    [`${100 - step.canvasFrom}%`, `${100 - step.canvasTo}%`]
  );

  return (
    <div
      className={[
        'relative h-full overflow-hidden -ml-[1px] w-[calc(100%+2px)]',
        step.hideOnMobile ? 'hidden sm:block' : 'block',
      ].join(' ')}
    >
      {/* Mid-tone transition block softening accent into canvas */}
      <motion.div
        style={{ y: midY }}
        className="absolute inset-0 bg-[color-mix(in_srgb,var(--bs-accent)_38%,var(--bs-canvas))] will-change-transform"
      >
        {step.glyph ? (
          <span className="absolute left-4 top-3 font-mono text-xs font-bold text-[#171717]/25 select-none">
            {step.glyph}
          </span>
        ) : null}
      </motion.div>

      {/* Final canvas block rising softly into the seam */}
      <motion.div
        style={{ y: canvasY }}
        className="absolute inset-0 bg-bs-canvas will-change-transform"
      />
    </div>
  );
}

/**
 * Soft stepped block-and-dot dissolve that blends the full-bleed accent band cleanly into the
 * neutral canvas section below, replacing a harsh 2px horizontal cutoff.
 */
export function SectionBlendDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative z-20 h-28 sm:h-36 w-full overflow-hidden bg-bs-accent"
    >
      {/* Subtle tonal gradient bridging accent into canvas behind the stepped blocks */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bs-accent via-[color-mix(in_srgb,var(--bs-accent)_55%,var(--bs-canvas))] to-bs-canvas" />

      {/* Whisper of drafting dots echoing the hero & wipe texture */}
      <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(color-mix(in_srgb,var(--bs-ink)_14%,transparent)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.55)_45%,transparent_100%)]" />

      {/* Stepped two-tone geometric blocks (static for reduced motion, scroll-scrubbed otherwise) */}
      <div className="pointer-events-none absolute inset-0 grid grid-cols-5 sm:grid-cols-7">
        {EXIT_STEPS.map((step) =>
          prefersReducedMotion ? (
            <div
              key={step.id}
              className={[
                'relative h-full overflow-hidden -ml-[1px] w-[calc(100%+2px)]',
                step.hideOnMobile ? 'hidden sm:block' : 'block',
              ].join(' ')}
            >
              <div
                style={{ top: `${100 - step.midFrom}%` }}
                className="absolute inset-x-0 bottom-0 bg-[color-mix(in_srgb,var(--bs-accent)_38%,var(--bs-canvas))]"
              />
              <div
                style={{ top: `${100 - step.canvasFrom}%` }}
                className="absolute inset-x-0 bottom-0 bg-bs-canvas"
              />
            </div>
          ) : (
            <ExitStepColumn key={step.id} step={step} progress={scrollYProgress} />
          )
        )}
      </div>

      {/* Seamless solid canvas seal at the bottom pixel edge */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-bs-canvas" />
    </div>
  );
}

