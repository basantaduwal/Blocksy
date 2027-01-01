'use client';

import { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Layers,
  Monitor,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/src/lib/utils/cn';
import { EXAMPLE_TEMPLATES, type ExampleTemplate } from './landing-data';
import { BLOCK_EASE, BLOCK_SPRING, BlockReveal } from './motion-primitives';

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';
type MobileEditorTab = 'ai' | 'preview' | 'inspector';

const deviceConfig: { id: PreviewDevice; label: string; widthClass: string; Icon: typeof Monitor }[] = [
  { id: 'desktop', label: 'Desktop', widthClass: 'max-w-full', Icon: Monitor },
  { id: 'tablet', label: 'Tablet', widthClass: 'max-w-[540px]', Icon: Tablet },
  { id: 'mobile', label: 'Mobile', widthClass: 'max-w-[320px]', Icon: Smartphone },
];

const SITE_SECTIONS = [
  { id: 'navbar', label: 'Navbar' },
  { id: 'hero', label: 'Hero' },
  { id: 'gallery', label: 'Showcase' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
  { id: 'footer', label: 'Footer' },
];

const SAMPLE_BODY_COPY: Record<string, string> = {
  portfolio:
    'Quiet documentary studies of concrete, timber, and daylight for architects and publications across Northern Europe.',
  roastery:
    'Single-origin beans roasted in small Tuesday batches. Served as pour-over and espresso at our neighborhood bar.',
  saas:
    'Preview environments, automated checks, and one-click rollbacks built for product engineering teams that ship daily.',
};

const PUNCHY_HEADLINES: Record<string, string> = {
  portfolio: 'Architecture photographed in honest daylight.',
  roastery: 'Fresh-roasted beans, poured slowly every morning.',
  saas: 'Deploy with certainty. Roll back in one click.',
};

const ALT_ACCENTS: Record<string, { label: string; hex: string }[]> = {
  portfolio: [
    { label: 'Charcoal', hex: '#1C1B19' },
    { label: 'Moss', hex: '#3F5243' },
    { label: 'Slate', hex: '#334155' },
  ],
  roastery: [
    { label: 'Terracotta', hex: '#B35A2F' },
    { label: 'Espresso', hex: '#2B1D14' },
    { label: 'Olive', hex: '#55613B' },
  ],
  saas: [
    { label: 'Cobalt', hex: '#3B82F6' },
    { label: 'Emerald', hex: '#10B981' },
    { label: 'Amber', hex: '#F59E0B' },
  ],
};

export function ProductPreview() {
  const [siteId, setSiteId] = useState<string>(EXAMPLE_TEMPLATES[0].id);
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [mobileTab, setMobileTab] = useState<MobileEditorTab>('preview');
  const [selectedSection, setSelectedSection] = useState<string>('hero');

  const template: ExampleTemplate =
    EXAMPLE_TEMPLATES.find((item) => item.id === siteId) ?? EXAMPLE_TEMPLATES[0];

  const [headline, setHeadline] = useState<string>(template.preview.headline);
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right'>('left');
  const [accentHex, setAccentHex] = useState<string>(template.preview.accentColor);
  const [lastEditNote, setLastEditNote] = useState<string>(
    'Select a quick edit below or tweak controls on the right to see instant updates.'
  );

  const handleSwitchSite = (nextId: string) => {
    const next = EXAMPLE_TEMPLATES.find((item) => item.id === nextId) ?? EXAMPLE_TEMPLATES[0];
    setSiteId(next.id);
    setHeadline(next.preview.headline);
    setAlignment('left');
    setAccentHex(next.preview.accentColor);
    setSelectedSection('hero');
    setLastEditNote(`Loaded sample preview for ${next.name} (${next.styleLabel}).`);
  };

  const handleReset = () => {
    setHeadline(template.preview.headline);
    setAlignment('left');
    setAccentHex(template.preview.accentColor);
    setLastEditNote(`Reset ${template.name} hero back to its default sample state.`);
  };

  const applyQuickEdit = (action: 'punchy' | 'center' | 'accent') => {
    setSelectedSection('hero');
    if (action === 'punchy') {
      setHeadline(PUNCHY_HEADLINES[template.id] ?? template.preview.headline);
      setLastEditNote('Updated Hero heading copy without touching other sections.');
    } else if (action === 'center') {
      setAlignment('center');
      setLastEditNote('Centered Hero alignment and CTA placement.');
    } else if (action === 'accent') {
      const options = ALT_ACCENTS[template.id] ?? [];
      const currentIdx = options.findIndex((o) => o.hex.toLowerCase() === accentHex.toLowerCase());
      const next = options[(currentIdx + 1) % options.length];
      if (next) {
        setAccentHex(next.hex);
        setLastEditNote(`Swapped primary accent to ${next.label} (${next.hex}).`);
      }
    }
  };

  const currentDevice = deviceConfig.find((item) => item.id === device) ?? deviceConfig[0];
  const accentOptions = ALT_ACCENTS[template.id] ?? [];
  const alignClass =
    alignment === 'center'
      ? 'text-center items-center'
      : alignment === 'right'
        ? 'text-right items-end'
        : 'text-left items-start';

  const buttonTextColor =
    accentHex === '#F59E0B' || accentHex === '#10B981' ? '#111111' : template.preview.accentTextColor;

  return (
    <section id="editor-preview" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-bs-border">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-bs-ink-muted">
            <span>Three-panel editor preview</span>
            <span aria-hidden="true">·</span>
            <span>Interactive sample</span>
          </div>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-bs-ink text-balance">
            AI instructions, isolated preview, and visual controls side by side.
          </h2>
          <p className="mt-2 text-sm sm:text-base text-bs-ink-muted">
            Preview generated websites across viewports and test live controls below. Inside your
            workspace, changes save as immutable project versions.
          </p>
        </div>

        {/* Sample site switcher */}
        <div
          role="group"
          aria-label="Choose sample website"
          className="inline-flex flex-wrap items-center gap-1 rounded-[4px] bs-border bg-bs-surface p-1 bs-shadow-sm shrink-0 self-start"
        >
          {EXAMPLE_TEMPLATES.map((item) => {
            const active = item.id === template.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSwitchSite(item.id)}
                className={cn(
                  'relative min-h-9 cursor-pointer rounded-[2px] px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap',
                  active ? 'text-bs-surface' : 'text-bs-ink-muted hover:text-bs-ink'
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="preview-site-pill"
                    transition={BLOCK_SPRING}
                    className="absolute inset-0 rounded-[2px] bg-bs-ink"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Outer Blocksy studio shell */}
      <BlockReveal>
      <div className="overflow-hidden rounded-[4px] bs-border-thick bg-bs-surface bs-shadow-lg">
        {/* Studio Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-bs-border bg-bs-surface-muted px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-bs-ink">
            <span className="font-display text-sm font-bold">{template.name}</span>
            <span className="text-bs-ink-muted" aria-hidden="true">
              ·
            </span>
            <span className="text-bs-ink-muted">{template.styleLabel}</span>
            <span className="text-bs-ink-muted hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="text-bs-ink-muted hidden sm:inline">Sample editor preview</span>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Preview viewport size"
              className="inline-flex items-center gap-0.5 rounded-[4px] bs-border bg-bs-surface p-0.5"
            >
              {deviceConfig.map(({ id, label, Icon }) => {
                const active = device === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDevice(id)}
                    aria-pressed={active}
                    className={cn(
                      'relative inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-[2px] px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap',
                      active ? 'text-bs-surface' : 'text-bs-ink-muted hover:text-bs-ink'
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="preview-device-pill"
                        transition={BLOCK_SPRING}
                        className="absolute inset-0 rounded-[2px] bg-bs-ink"
                        aria-hidden="true"
                      />
                    ) : null}
                    <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                    <span className="relative z-10 hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset sample preview"
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-[4px] bs-border bg-bs-surface px-2.5 py-1 text-xs font-bold text-bs-ink transition-colors hover:bg-bs-accent hover:text-[#171717]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Mobile panel switcher (< lg) */}
        <div
          role="tablist"
          aria-label="Editor panel view"
          className="grid grid-cols-3 border-b-2 border-bs-border bg-bs-surface lg:hidden"
        >
          {(
            [
              { id: 'ai', label: 'AI & Sections', Icon: Layers },
              { id: 'preview', label: 'Preview', Icon: Monitor },
              { id: 'inspector', label: 'Inspector', Icon: SlidersHorizontal },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = mobileTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMobileTab(id)}
                className={cn(
                  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 border-r border-bs-border last:border-r-0 px-2 text-xs font-bold transition-colors',
                  active ? 'bg-bs-ink text-bs-surface' : 'text-bs-ink-muted hover:bg-bs-surface-muted'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* 3-Panel Studio Grid */}
        <div className="grid lg:grid-cols-12 items-stretch">
          {/* LEFT: AI Chat & Section List */}
          <aside
            className={cn(
              'lg:col-span-3 lg:flex flex-col justify-between border-bs-border bg-bs-surface p-4 lg:border-r-2',
              mobileTab === 'ai' ? 'flex' : 'hidden'
            )}
          >
            <div className="space-y-4">
              <div>
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-bs-ink-muted">
                  AI Editing Instructions
                </p>
                <p className="mt-1.5 rounded-[4px] bs-border bg-bs-surface-muted px-3 py-2 text-xs leading-relaxed text-bs-ink">
                  {lastEditNote}
                </p>
                <div className="mt-2.5 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyQuickEdit('punchy')}
                    className="cursor-pointer rounded-[2px] border border-bs-border bg-bs-canvas px-2.5 py-2 text-left text-xs font-semibold text-bs-ink transition-colors hover:bg-bs-accent hover:text-[#171717]"
                  >
                    Make hero headline punchier
                  </button>
                  <button
                    type="button"
                    onClick={() => applyQuickEdit('center')}
                    className="cursor-pointer rounded-[2px] border border-bs-border bg-bs-canvas px-2.5 py-2 text-left text-xs font-semibold text-bs-ink transition-colors hover:bg-bs-secondary hover:text-[#171717]"
                  >
                    Center hero alignment
                  </button>
                  <button
                    type="button"
                    onClick={() => applyQuickEdit('accent')}
                    className="cursor-pointer rounded-[2px] border border-bs-border bg-bs-canvas px-2.5 py-2 text-left text-xs font-semibold text-bs-ink transition-colors hover:bg-bs-mint hover:text-[#171717]"
                  >
                    Cycle site accent color
                  </button>
                </div>
              </div>

              <div className="border-t-2 border-bs-border/25 pt-4">
                <p className="mb-2 font-display text-xs font-extrabold uppercase tracking-wider text-bs-ink-muted">
                  Sections (6 of 12 types)
                </p>
                <ul className="space-y-1">
                  {SITE_SECTIONS.map((sec) => {
                    const active = selectedSection === sec.id;
                    return (
                      <li key={sec.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedSection(sec.id)}
                          aria-pressed={active}
                          className={cn(
                            'flex w-full cursor-pointer items-center justify-between rounded-[2px] px-2.5 py-1.5 text-left text-xs font-semibold transition-colors',
                            active
                              ? 'bg-bs-ink text-bs-surface'
                              : 'text-bs-ink-muted hover:bg-bs-surface-muted hover:text-bs-ink'
                          )}
                        >
                          <span>{sec.label}</span>
                          <span className="font-mono text-[10px] opacity-75">#{sec.id}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </aside>

          {/* CENTER: Isolated Website Canvas */}
          <div
            className={cn(
              'lg:col-span-6 lg:flex flex-col justify-center bg-bs-canvas p-4 sm:p-6 min-w-0',
              mobileTab === 'preview' ? 'flex' : 'hidden'
            )}
          >
            <AnimatePresence mode="wait">
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 10, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.99 }}
              transition={{ duration: 0.22, ease: BLOCK_EASE }}
              className={cn(
                'mx-auto w-full overflow-hidden rounded-[4px] border-2 transition-[max-width] duration-200',
                currentDevice.widthClass
              )}
              style={{
                backgroundColor: template.preview.canvasBg,
                color: template.preview.textColor,
                borderColor: template.preview.borderColor,
              }}
            >
              {/* Sample site navbar */}
              <div
                className="flex items-center justify-between border-b px-4 py-3"
                style={{ borderColor: template.preview.borderColor }}
              >
                <span className="text-xs font-semibold tracking-tight">{template.name}</span>
                <div
                  className="hidden sm:flex items-center gap-4 text-[11px]"
                  style={{ color: template.preview.mutedColor }}
                >
                  {template.preview.navLinks.map((nav) => (
                    <span key={nav}>{nav}</span>
                  ))}
                </div>
              </div>

              {/* Sample site hero */}
              <div
                className={cn(
                  'grid gap-5 p-5 sm:p-6',
                  device === 'mobile' || alignment === 'center'
                    ? 'grid-cols-1'
                    : 'sm:grid-cols-12 items-center'
                )}
              >
                <div
                  className={cn(
                    'flex flex-col',
                    alignClass,
                    device === 'mobile' || alignment === 'center' ? 'w-full' : 'sm:col-span-6'
                  )}
                >
                  <p
                    className="text-[11px] font-medium"
                    style={{ color: template.preview.mutedColor }}
                  >
                    {template.preview.eyebrow}
                  </p>
                  <motion.h3
                    key={headline}
                    initial={{ opacity: 0.65, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: BLOCK_EASE }}
                    className={cn(
                      'mt-2 text-xl sm:text-2xl leading-tight text-balance',
                      template.preview.headingStyle
                    )}
                  >
                    {headline}
                  </motion.h3>
                  <p
                    className="mt-2.5 text-xs leading-relaxed max-w-md"
                    style={{ color: template.preview.mutedColor }}
                  >
                    {SAMPLE_BODY_COPY[template.id]}
                  </p>
                  <span
                    className={cn(
                      'mt-4 inline-flex items-center px-3.5 py-2 text-xs font-semibold',
                      template.preview.buttonRadiusClass
                    )}
                    style={{
                      backgroundColor: accentHex,
                      color: buttonTextColor,
                    }}
                  >
                    {template.preview.ctaLabel}
                  </span>
                </div>

                <div
                  className={cn(
                    device === 'mobile' || alignment === 'center' ? 'w-full' : 'sm:col-span-6'
                  )}
                >
                  <div
                    className={cn(
                      'overflow-hidden border',
                      device === 'mobile' || alignment === 'center' ? 'aspect-[16/9]' : 'aspect-[4/3]'
                    )}
                    style={{
                      borderColor: template.preview.borderColor,
                      backgroundColor: template.preview.surfaceBg,
                    }}
                  >
                    <img
                      src={template.imageSrc}
                      alt={template.imageAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
            </AnimatePresence>
            <p className="mt-3 text-center text-[11px] text-bs-ink-muted">
              Generated sites never inherit Blocksy&apos;s borders, shadows, or palette.
            </p>
          </div>

          {/* RIGHT: Visual Properties Inspector */}
          <aside
            className={cn(
              'lg:col-span-3 lg:flex flex-col justify-between border-bs-border bg-bs-surface p-4 lg:border-l-2',
              mobileTab === 'inspector' ? 'flex' : 'hidden'
            )}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b-2 border-bs-border/25 pb-2.5">
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-bs-ink-muted">
                  Properties Inspector
                </p>
                <span className="font-mono text-[11px] font-bold text-bs-ink">
                  #{selectedSection}
                </span>
              </div>

              <div>
                <label
                  htmlFor="preview-heading-input"
                  className="block text-xs font-bold text-bs-ink mb-1.5"
                >
                  Hero heading
                </label>
                <textarea
                  id="preview-heading-input"
                  rows={2}
                  value={headline}
                  maxLength={90}
                  onChange={(e) => {
                    setHeadline(e.target.value);
                    setSelectedSection('hero');
                  }}
                  className="w-full min-h-[56px] resize-none rounded-[4px] border-2 border-bs-border bg-bs-canvas px-2.5 py-2 text-xs font-medium leading-snug text-bs-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bs-ring"
                />
              </div>

              <div>
                <span className="block text-xs font-bold text-bs-ink mb-1.5">Alignment</span>
                <div
                  role="group"
                  aria-label="Sample hero text alignment"
                  className="grid grid-cols-3 gap-1 rounded-[4px] bs-border bg-bs-canvas p-0.5"
                >
                  {(
                    [
                      { id: 'left', label: 'Left align', Icon: AlignLeft },
                      { id: 'center', label: 'Center align', Icon: AlignCenter },
                      { id: 'right', label: 'Right align', Icon: AlignRight },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = alignment === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-label={label}
                        aria-pressed={active}
                        onClick={() => {
                          setAlignment(id);
                          setSelectedSection('hero');
                        }}
                        className={cn(
                          'inline-flex h-8 cursor-pointer items-center justify-center rounded-[2px] transition-colors',
                          active
                            ? 'bg-bs-ink text-bs-surface'
                            : 'text-bs-ink-muted hover:text-bs-ink'
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-bs-ink mb-1.5">Primary accent</span>
                <div className="flex flex-wrap gap-2">
                  {accentOptions.map((opt) => {
                    const active = accentHex.toLowerCase() === opt.hex.toLowerCase();
                    return (
                      <button
                        key={opt.hex}
                        type="button"
                        aria-pressed={active}
                        aria-label={`Set accent to ${opt.label}`}
                        onClick={() => {
                          setAccentHex(opt.hex);
                          setLastEditNote(`Set primary accent color to ${opt.label} (${opt.hex}).`);
                        }}
                        className={cn(
                          'inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border-2 px-2 py-1 text-[11px] font-bold transition-colors',
                          active
                            ? 'border-bs-ink bg-bs-surface-muted text-bs-ink'
                            : 'border-bs-border/60 bg-bs-canvas text-bs-ink-muted hover:border-bs-border hover:text-bs-ink'
                        )}
                      >
                        <span
                          className="h-3 w-3 shrink-0 rounded-[2px] border border-black/30"
                          style={{ backgroundColor: opt.hex }}
                          aria-hidden="true"
                        />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t-2 border-bs-border/25 pt-3 text-[11px] leading-relaxed text-bs-ink-muted">
                The full studio editor also edits fonts, corner radius, section backgrounds,
                buttons, and repeating items with Undo/Redo.
              </div>
            </div>
          </aside>
        </div>
      </div>
      </BlockReveal>
    </section>
  );
}
