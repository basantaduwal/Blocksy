'use client';

import type { CSSProperties } from 'react';
import { ArrowRight, Check, ChevronDown, Mail, Quote } from 'lucide-react';
import type { WebsiteButton, WebsiteSchema, WebsiteSection } from '@/src/types/website';
import {
  formatSectionTypeLabel,
  getAdaptiveBorderColor,
  getAdaptiveSurfaceColor,
  getContrastTextColor,
  getRadiusValue,
  getStyleTreatment,
  isSafeWebsiteHref,
  resolveFontFamily,
  sanitizeWebsiteHref,
} from './utils';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

export interface WebsiteRendererProps {
  schema: WebsiteSchema;
  viewport?: PreviewViewport;
  selectedSectionId?: string | null;
  onSelectSection?: (sectionId: string) => void;
}

const VIEWPORT_WIDTH_CLASS: Record<PreviewViewport, string> = {
  desktop: 'w-full',
  tablet: 'w-full max-w-[768px] mx-auto shadow-sm',
  mobile: 'w-full max-w-[390px] mx-auto shadow-sm',
};

interface RenderContext {
  schema: WebsiteSchema;
  radius: string;
  headingFont: string;
  bodyFont: string;
  treatment: ReturnType<typeof getStyleTreatment>;
  primaryInk: '#111111' | '#FFFFFF';
  compact: boolean;
}

function RenderedButton({
  button,
  ctx,
  sectionText,
  sectionBorder,
}: {
  button: WebsiteButton;
  ctx: RenderContext;
  sectionText: string;
  sectionBorder: string;
}) {
  const variant = button.variant ?? 'primary';
  const baseStyle: CSSProperties = {
    borderRadius: ctx.radius,
    fontWeight: ctx.treatment.buttonWeight,
    fontFamily: ctx.bodyFont,
  };

  if (variant === 'outline') {
    baseStyle.border = `1.5px solid ${sectionBorder}`;
    baseStyle.color = sectionText;
    baseStyle.backgroundColor = 'transparent';
  } else if (variant === 'secondary') {
    baseStyle.backgroundColor = sectionText;
    baseStyle.color = getContrastTextColor(sectionText);
    baseStyle.border = `1.5px solid ${sectionText}`;
  } else {
    baseStyle.backgroundColor = ctx.schema.theme.primaryColor;
    baseStyle.color = ctx.primaryInk;
    baseStyle.border = `1.5px solid ${ctx.schema.theme.primaryColor}`;
  }

  return (
    <a
      href={sanitizeWebsiteHref(button.href)}
      onClick={(e) => {
        if (sanitizeWebsiteHref(button.href).startsWith('#')) {
          e.preventDefault();
        }
      }}
      style={baseStyle}
      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm leading-none transition-opacity hover:opacity-85 whitespace-nowrap"
    >
      <span>{button.label}</span>
      {variant === 'primary' ? <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
    </a>
  );
}

function SectionHeading({
  section,
  ctx,
  textColor,
}: {
  section: WebsiteSection;
  ctx: RenderContext;
  textColor: string;
}) {
  const alignClass =
    section.alignment === 'center'
      ? 'text-center mx-auto'
      : section.alignment === 'right'
        ? 'text-right ml-auto'
        : 'text-left';

  if (!section.content.heading && !section.content.subheading && !section.content.description) {
    return null;
  }

  return (
    <div className={`max-w-2xl ${alignClass} mb-10`}>
      {section.content.subheading ? (
        <p
          style={{ color: ctx.schema.theme.primaryColor, fontFamily: ctx.bodyFont }}
          className="text-xs font-semibold uppercase tracking-widest mb-2.5"
        >
          {section.content.subheading}
        </p>
      ) : null}
      {section.content.heading ? (
        <h2
          style={{
            color: textColor,
            fontFamily: ctx.headingFont,
            fontWeight: ctx.treatment.headingWeight,
            letterSpacing: ctx.treatment.headingTracking,
          }}
          className={ctx.compact ? 'text-2xl leading-tight' : 'text-3xl sm:text-4xl leading-tight'}
        >
          {section.content.heading}
        </h2>
      ) : null}
      {section.content.description ? (
        <p
          style={{ color: textColor, opacity: 0.78, fontFamily: ctx.bodyFont }}
          className="mt-3 text-base leading-relaxed"
        >
          {section.content.description}
        </p>
      ) : null}
    </div>
  );
}

function RenderSection({ section, ctx }: { section: WebsiteSection; ctx: RenderContext }) {
  const bg = section.background ?? ctx.schema.theme.backgroundColor;
  const textColor = section.background
    ? getContrastTextColor(section.background)
    : ctx.schema.theme.textColor;
  const borderColor = getAdaptiveBorderColor(bg);
  const surfaceColor = getAdaptiveSurfaceColor(bg);
  const items = section.content.items ?? [];
  const paddingX = ctx.compact ? 'px-5' : 'px-6 sm:px-10';

  if (section.type === 'navbar') {
    const navItems = items.slice(0, 5);
    return (
      <nav
        style={{
          backgroundColor: bg,
          color: textColor,
          borderBottom: `1px solid ${borderColor}`,
          fontFamily: ctx.bodyFont,
        }}
        className={`flex items-center justify-between gap-4 py-4 ${paddingX}`}
      >
        <span
          style={{
            fontFamily: ctx.headingFont,
            fontWeight: ctx.treatment.headingWeight,
            letterSpacing: ctx.treatment.headingTracking,
          }}
          className="text-lg truncate"
        >
          {section.content.heading || ctx.schema.site.name}
        </span>

        {!ctx.compact && navItems.length > 0 ? (
          <div className="hidden sm:flex items-center gap-6 text-sm">
            {navItems.map((item, idx) => (
              <a
                key={`${section.id}-nav-${idx}`}
                href={sanitizeWebsiteHref(item.meta)}
                onClick={(e) => e.preventDefault()}
                style={{ color: textColor, opacity: 0.8 }}
                className="hover:opacity-100 transition-opacity whitespace-nowrap"
              >
                {item.title}
              </a>
            ))}
          </div>
        ) : null}

        {section.content.button ? (
          <RenderedButton
            button={section.content.button}
            ctx={ctx}
            sectionText={textColor}
            sectionBorder={borderColor}
          />
        ) : null}
      </nav>
    );
  }

  if (section.type === 'hero') {
    const isCentered = section.alignment === 'center' || section.layout === 'centered';
    const showVisualBlock = !isCentered && !ctx.compact;
    const alignClass = isCentered ? 'text-center items-center mx-auto max-w-3xl' : 'text-left items-start';
    const safeImage = isSafeWebsiteHref(section.content.imageUrl) ? section.content.imageUrl : null;

    return (
      <section
        style={{
          backgroundColor: bg,
          color: textColor,
          paddingTop: ctx.compact ? '3rem' : ctx.treatment.sectionPaddingY,
          paddingBottom: ctx.compact ? '3rem' : ctx.treatment.sectionPaddingY,
        }}
        className={paddingX}
      >
        <div
          className={
            showVisualBlock
              ? 'mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2'
              : 'mx-auto max-w-6xl'
          }
        >
          <div className={`flex flex-col ${alignClass}`}>
            {section.content.subheading ? (
              <span
                style={{
                  color: ctx.schema.theme.primaryColor,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: surfaceColor,
                  borderRadius: ctx.radius,
                  fontFamily: ctx.bodyFont,
                }}
                className="mb-4 inline-block px-3 py-1 text-xs font-semibold tracking-wide"
              >
                {section.content.subheading}
              </span>
            ) : null}

            <h1
              style={{
                color: textColor,
                fontFamily: ctx.headingFont,
                fontWeight: ctx.treatment.headingWeight,
                letterSpacing: ctx.treatment.headingTracking,
              }}
              className={
                ctx.compact
                  ? 'text-3xl leading-[1.08]'
                  : 'text-4xl sm:text-5xl lg:text-6xl leading-[1.05]'
              }
            >
              {section.content.heading || ctx.schema.site.name}
            </h1>

            {section.content.description ? (
              <p
                style={{ color: textColor, opacity: 0.8, fontFamily: ctx.bodyFont }}
                className={`mt-5 text-base sm:text-lg leading-relaxed ${
                  isCentered ? 'max-w-xl' : 'max-w-lg'
                }`}
              >
                {section.content.description}
              </p>
            ) : null}

            {(section.content.button || section.content.secondaryButton) ? (
              <div
                className={`mt-7 flex flex-wrap gap-3 ${
                  isCentered ? 'justify-center' : 'justify-start'
                }`}
              >
                {section.content.button ? (
                  <RenderedButton
                    button={section.content.button}
                    ctx={ctx}
                    sectionText={textColor}
                    sectionBorder={borderColor}
                  />
                ) : null}
                {section.content.secondaryButton ? (
                  <RenderedButton
                    button={section.content.secondaryButton}
                    ctx={ctx}
                    sectionText={textColor}
                    sectionBorder={borderColor}
                  />
                ) : null}
              </div>
            ) : null}
          </div>

          {showVisualBlock ? (
            <div
              style={{
                borderRadius: ctx.radius,
                border: `${ctx.treatment.cardBorderWidth} solid ${borderColor}`,
                backgroundColor: surfaceColor,
              }}
              className="aspect-[4/3] w-full overflow-hidden flex flex-col justify-between p-6"
            >
              {safeImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={safeImage}
                  alt={section.content.imageAlt || section.content.heading || ctx.schema.site.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span
                      style={{
                        backgroundColor: ctx.schema.theme.primaryColor,
                        borderRadius: ctx.radius,
                      }}
                      className="h-3 w-12"
                    />
                    <span
                      style={{ color: textColor, opacity: 0.55, fontFamily: ctx.bodyFont }}
                      className="text-xs font-medium"
                    >
                      {ctx.schema.site.type}
                    </span>
                  </div>
                  <div>
                    <p
                      style={{ color: textColor, fontFamily: ctx.headingFont }}
                      className="text-2xl font-bold leading-snug"
                    >
                      {ctx.schema.site.tagline || section.content.imageAlt || ctx.schema.site.name}
                    </p>
                    <p
                      style={{ color: textColor, opacity: 0.65, fontFamily: ctx.bodyFont }}
                      className="mt-2 text-xs leading-relaxed"
                    >
                      {section.content.imageAlt || ctx.schema.site.description}
                    </p>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  if (section.type === 'cta') {
    const ctaBg = section.background ?? ctx.schema.theme.primaryColor;
    const ctaText = getContrastTextColor(ctaBg);
    const ctaBorder = getAdaptiveBorderColor(ctaBg);

    return (
      <section
        style={{ backgroundColor: ctaBg, color: ctaText }}
        className={`py-14 ${paddingX}`}
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center gap-5">
          {section.content.heading ? (
            <h2
              style={{
                fontFamily: ctx.headingFont,
                fontWeight: ctx.treatment.headingWeight,
                letterSpacing: ctx.treatment.headingTracking,
              }}
              className={ctx.compact ? 'text-2xl leading-tight' : 'text-3xl sm:text-4xl leading-tight'}
            >
              {section.content.heading}
            </h2>
          ) : null}
          {section.content.description ? (
            <p
              style={{ opacity: 0.88, fontFamily: ctx.bodyFont }}
              className="max-w-xl text-base leading-relaxed"
            >
              {section.content.description}
            </p>
          ) : null}
          {section.content.button ? (
            <RenderedButton
              button={{
                ...section.content.button,
                variant: section.background ? section.content.button.variant : 'secondary',
              }}
              ctx={ctx}
              sectionText={ctaText}
              sectionBorder={ctaBorder}
            />
          ) : null}
        </div>
      </section>
    );
  }

  if (section.type === 'footer') {
    return (
      <footer
        style={{
          backgroundColor: bg,
          color: textColor,
          borderTop: `1px solid ${borderColor}`,
          fontFamily: ctx.bodyFont,
        }}
        className={`py-12 ${paddingX}`}
      >
        <div className="mx-auto max-w-6xl space-y-8">
          <div className={`grid gap-8 ${ctx.compact ? 'grid-cols-1' : 'sm:grid-cols-3'}`}>
            <div>
              <p
                style={{ fontFamily: ctx.headingFont, fontWeight: ctx.treatment.headingWeight }}
                className="text-lg"
              >
                {section.content.heading || ctx.schema.site.name}
              </p>
              <p style={{ opacity: 0.72 }} className="mt-2 text-sm leading-relaxed">
                {section.content.description || ctx.schema.site.description}
              </p>
            </div>
            {items.length > 0 ? (
              <div className="sm:col-span-2 grid gap-4 grid-cols-2">
                {items.slice(0, 6).map((item, idx) => (
                  <div key={`${section.id}-foot-${idx}`}>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p style={{ opacity: 0.7 }} className="mt-0.5 text-xs leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div
            style={{ borderTop: `1px solid ${borderColor}`, opacity: 0.65 }}
            className="pt-5 text-xs flex flex-wrap justify-between gap-2"
          >
            <span>© {new Date().getFullYear()} {ctx.schema.site.name}</span>
            <span>{ctx.schema.site.tagline || ctx.schema.site.type}</span>
          </div>
        </div>
      </footer>
    );
  }

  if (section.type === 'faq') {
    return (
      <section
        style={{
          backgroundColor: bg,
          color: textColor,
          paddingTop: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
          paddingBottom: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
          borderTop: `1px solid ${borderColor}`,
        }}
        className={paddingX}
      >
        <div className="mx-auto max-w-3xl">
          <SectionHeading section={section} ctx={ctx} textColor={textColor} />
          <div className="divide-y" style={{ borderColor }}>
            {items.map((item, idx) => (
              <details
                key={`${section.id}-faq-${idx}`}
                className="group py-4"
                style={{ borderBottom: `1px solid ${borderColor}` }}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold">
                  <span style={{ fontFamily: ctx.headingFont }}>{item.title}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 opacity-60 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p
                  style={{ opacity: 0.78, fontFamily: ctx.bodyFont }}
                  className="mt-2.5 text-sm leading-relaxed"
                >
                  {item.description}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'pricing') {
    return (
      <section
        style={{
          backgroundColor: bg,
          color: textColor,
          paddingTop: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
          paddingBottom: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
          borderTop: `1px solid ${borderColor}`,
        }}
        className={paddingX}
      >
        <div className="mx-auto max-w-6xl">
          <SectionHeading section={section} ctx={ctx} textColor={textColor} />
          <div
            className={`grid gap-6 ${
              ctx.compact ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {items.map((item, idx) => {
              const featured = idx === 1 && items.length >= 3;
              return (
                <div
                  key={`${section.id}-price-${idx}`}
                  style={{
                    borderRadius: ctx.radius,
                    border: `${featured ? '2px' : ctx.treatment.cardBorderWidth} solid ${
                      featured ? ctx.schema.theme.primaryColor : borderColor
                    }`,
                    backgroundColor: surfaceColor,
                  }}
                  className="flex flex-col p-6"
                >
                  {item.meta ? (
                    <span
                      style={{ color: ctx.schema.theme.primaryColor, fontFamily: ctx.bodyFont }}
                      className="text-xs font-semibold uppercase tracking-wider"
                    >
                      {item.meta}
                    </span>
                  ) : null}
                  <h3
                    style={{ fontFamily: ctx.headingFont, fontWeight: ctx.treatment.headingWeight }}
                    className="mt-1 text-xl"
                  >
                    {item.title}
                  </h3>
                  {item.price ? (
                    <p
                      style={{ fontFamily: ctx.headingFont }}
                      className="mt-3 text-3xl font-bold tabular-nums"
                    >
                      {item.price}
                    </p>
                  ) : null}
                  <p
                    style={{ opacity: 0.78, fontFamily: ctx.bodyFont }}
                    className="mt-3 text-sm leading-relaxed flex-1"
                  >
                    {item.description}
                  </p>
                  <div className="mt-5 flex items-center gap-2 text-xs font-medium opacity-80">
                    <Check
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: ctx.schema.theme.primaryColor }}
                      aria-hidden="true"
                    />
                    <span>Included in plan</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'testimonials') {
    return (
      <section
        style={{
          backgroundColor: bg,
          color: textColor,
          paddingTop: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
          paddingBottom: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
          borderTop: `1px solid ${borderColor}`,
        }}
        className={paddingX}
      >
        <div className="mx-auto max-w-6xl">
          <SectionHeading section={section} ctx={ctx} textColor={textColor} />
          <div
            className={`grid gap-6 ${
              ctx.compact ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {items.map((item, idx) => (
              <blockquote
                key={`${section.id}-quote-${idx}`}
                style={{
                  borderRadius: ctx.radius,
                  border: `${ctx.treatment.cardBorderWidth} solid ${borderColor}`,
                  backgroundColor: surfaceColor,
                  fontFamily: ctx.bodyFont,
                }}
                className="flex flex-col p-6"
              >
                <Quote
                  className="h-5 w-5 mb-3 opacity-70"
                  style={{ color: ctx.schema.theme.primaryColor }}
                  aria-hidden="true"
                />
                <p className="text-sm leading-relaxed flex-1">&ldquo;{item.description}&rdquo;</p>
                <footer className="mt-4 pt-3 border-t" style={{ borderColor }}>
                  <p style={{ fontFamily: ctx.headingFont }} className="text-sm font-semibold">
                    {item.title}
                  </p>
                  {item.meta ? (
                    <p style={{ opacity: 0.65 }} className="text-xs">
                      {item.meta}
                    </p>
                  ) : null}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'contact') {
    return (
      <section
        style={{
          backgroundColor: bg,
          color: textColor,
          paddingTop: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
          paddingBottom: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
          borderTop: `1px solid ${borderColor}`,
        }}
        className={paddingX}
      >
        <div className="mx-auto max-w-5xl grid gap-10 md:grid-cols-2 items-start">
          <div>
            <SectionHeading section={section} ctx={ctx} textColor={textColor} />
            {items.length > 0 ? (
              <dl className="space-y-4">
                {items.map((item, idx) => (
                  <div key={`${section.id}-contact-${idx}`} className="flex items-start gap-3">
                    <Mail
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: ctx.schema.theme.primaryColor }}
                      aria-hidden="true"
                    />
                    <div>
                      <dt style={{ fontFamily: ctx.headingFont }} className="text-sm font-semibold">
                        {item.title}
                      </dt>
                      <dd style={{ opacity: 0.78, fontFamily: ctx.bodyFont }} className="text-sm">
                        {item.description}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>

          <div
            style={{
              borderRadius: ctx.radius,
              border: `${ctx.treatment.cardBorderWidth} solid ${borderColor}`,
              backgroundColor: surfaceColor,
              fontFamily: ctx.bodyFont,
            }}
            className="p-6 space-y-4"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold opacity-75">Name</span>
              <div
                style={{ borderRadius: ctx.radius, border: `1px solid ${borderColor}` }}
                className="h-10 px-3 flex items-center text-sm opacity-50"
              >
                Your name
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold opacity-75">Email</span>
              <div
                style={{ borderRadius: ctx.radius, border: `1px solid ${borderColor}` }}
                className="h-10 px-3 flex items-center text-sm opacity-50"
              >
                you@example.com
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold opacity-75">Message</span>
              <div
                style={{ borderRadius: ctx.radius, border: `1px solid ${borderColor}` }}
                className="h-20 p-3 text-sm opacity-50"
              >
                How can we help?
              </div>
            </div>
            {section.content.button ? (
              <RenderedButton
                button={section.content.button}
                ctx={ctx}
                sectionText={textColor}
                sectionBorder={borderColor}
              />
            ) : (
              <span
                style={{
                  backgroundColor: ctx.schema.theme.primaryColor,
                  color: ctx.primaryInk,
                  borderRadius: ctx.radius,
                }}
                className="inline-flex items-center px-5 py-2.5 text-sm font-semibold"
              >
                Send message
              </span>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Generic structured band for about, features, services, and gallery sections.
  const isGallery = section.type === 'gallery';
  const gridCols = ctx.compact
    ? 'grid-cols-1'
    : items.length === 2
      ? 'sm:grid-cols-2'
      : 'sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      style={{
        backgroundColor: bg,
        color: textColor,
        paddingTop: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
        paddingBottom: ctx.compact ? '2.75rem' : ctx.treatment.sectionPaddingY,
        borderTop: `1px solid ${borderColor}`,
      }}
      className={paddingX}
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading section={section} ctx={ctx} textColor={textColor} />
        {items.length > 0 ? (
          <div className={`grid gap-6 ${gridCols}`}>
            {items.map((item, idx) => (
              <article
                key={`${section.id}-item-${idx}`}
                style={{
                  borderRadius: ctx.radius,
                  border: `${ctx.treatment.cardBorderWidth} solid ${borderColor}`,
                  backgroundColor: surfaceColor,
                  fontFamily: ctx.bodyFont,
                }}
                className="flex flex-col overflow-hidden"
              >
                {isGallery ? (
                  <div
                    style={{
                      backgroundColor: ctx.schema.theme.primaryColor,
                      color: ctx.primaryInk,
                      opacity: idx % 2 === 0 ? 0.92 : 0.78,
                    }}
                    className="aspect-[16/10] flex items-end p-4"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      {item.meta || `0${idx + 1}`}
                    </span>
                  </div>
                ) : null}
                <div className="p-6 flex-1 flex flex-col">
                  {!isGallery && item.meta ? (
                    <span
                      style={{ color: ctx.schema.theme.primaryColor }}
                      className="text-xs font-semibold uppercase tracking-wider mb-1.5"
                    >
                      {item.meta}
                    </span>
                  ) : null}
                  <div className="flex items-baseline justify-between gap-2">
                    <h3
                      style={{
                        fontFamily: ctx.headingFont,
                        fontWeight: ctx.treatment.headingWeight,
                      }}
                      className="text-lg leading-snug"
                    >
                      {item.title}
                    </h3>
                    {item.price ? (
                      <span className="text-sm font-bold tabular-nums shrink-0">{item.price}</span>
                    ) : null}
                  </div>
                  <p style={{ opacity: 0.78 }} className="mt-2 text-sm leading-relaxed flex-1">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : section.content.button ? (
          <RenderedButton
            button={section.content.button}
            ctx={ctx}
            sectionText={textColor}
            sectionBorder={borderColor}
          />
        ) : null}
      </div>
    </section>
  );
}

/**
 * Isolated renderer for Blocksy WebsiteSchema JSON.
 * Uses only approved React section components — never injects raw HTML or JS.
 */
export function WebsiteRenderer({
  schema,
  viewport = 'desktop',
  selectedSectionId = null,
  onSelectSection,
}: WebsiteRendererProps) {
  const ctx: RenderContext = {
    schema,
    radius: getRadiusValue(schema.theme.borderRadius),
    headingFont: resolveFontFamily(schema.theme.fontHeading, 'ui-sans-serif, system-ui, sans-serif'),
    bodyFont: resolveFontFamily(schema.theme.fontBody, 'ui-sans-serif, system-ui, sans-serif'),
    treatment: getStyleTreatment(schema.theme.style),
    primaryInk: getContrastTextColor(schema.theme.primaryColor),
    compact: viewport === 'mobile',
  };

  return (
    <div
      data-testid="website-renderer"
      data-viewport={viewport}
      className={VIEWPORT_WIDTH_CLASS[viewport]}
      style={{
        backgroundColor: schema.theme.backgroundColor,
        color: schema.theme.textColor,
        fontFamily: ctx.bodyFont,
      }}
    >
      {schema.sections.map((section) => {
        if (!onSelectSection) {
          return <RenderSection key={section.id} section={section} ctx={ctx} />;
        }

        const isSelected = selectedSectionId === section.id;
        return (
          <div
            key={section.id}
            data-section-id={section.id}
            onClick={() => onSelectSection(section.id)}
            className={`group/section relative cursor-pointer transition-shadow ${
              isSelected
                ? 'z-10 ring-3 ring-inset ring-[#2451F5]'
                : 'hover:ring-2 hover:ring-inset hover:ring-[#2451F5]/55'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectSection(section.id);
              }}
              aria-label={`Select ${formatSectionTypeLabel(section.type)} section ${section.id}`}
              className={`absolute left-2 top-2 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#171717] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide transition-opacity ${
                isSelected
                  ? 'bg-[#2451F5] text-white opacity-100'
                  : 'bg-[#FFE66D] text-[#171717] opacity-0 group-hover/section:opacity-100 focus:opacity-100'
              }`}
            >
              {formatSectionTypeLabel(section.type)}
            </button>
            <RenderSection section={section} ctx={ctx} />
          </div>
        );
      })}
    </div>
  );
}
