import type { WebsiteSchema } from '@/src/types/website';

/**
 * Pure standalone React + Vite + Tailwind CSS v4 project generator for Blocksy exports.
 * Zero DOM/SDK imports so all generated output is safely unit-tested via node:test.
 */

const SYSTEM_FONTS = new Set([
  'arial',
  'georgia',
  'helvetica',
  'sans-serif',
  'serif',
  'monospace',
  'system-ui',
  'times new roman',
  'verdana',
]);

export function buildExportSlug(siteName: string): string {
  const slug = siteName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'blocksy-website';
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildGoogleFontsHref(fontHeading?: string, fontBody?: string): string | null {
  const families = new Set<string>();
  for (const raw of [fontHeading, fontBody]) {
    const cleaned = raw?.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
    if (!cleaned) continue;
    if (SYSTEM_FONTS.has(cleaned.toLowerCase())) continue;
    families.add(cleaned);
  }
  if (families.size === 0) return null;

  const params = [...families]
    .map((family) => `family=${encodeURIComponent(family).replace(/%20/g, '+')}:wght@400;500;600;700;800`)
    .join('&');
  return `https://fonts.googleapis.com/css2?${params}&display=swap`;
}

function buildPackageJson(slug: string): string {
  return JSON.stringify(
    {
      name: slug,
      private: true,
      version: '1.0.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'tsc && vite build',
        preview: 'vite preview',
      },
      dependencies: {
        'lucide-react': '^0.546.0',
        react: '^19.0.1',
        'react-dom': '^19.0.1',
      },
      devDependencies: {
        '@tailwindcss/vite': '^4.3.3',
        '@types/react': '^19.3.0',
        '@types/react-dom': '^19.3.0',
        '@vitejs/plugin-react': '^6.1.1',
        tailwindcss: '^4.3.3',
        typescript: '^5.7.3',
        vite: '^6.2.0',
      },
    },
    null,
    2
  );
}

function buildIndexHtml(schema: WebsiteSchema): string {
  const safeTitle = escapeHtml(schema.site.name);
  const safeDescription = escapeHtml(schema.site.description);
  const fontsHref = buildGoogleFontsHref(schema.theme.fontHeading, schema.theme.fontBody);
  const fontsBlock = fontsHref
    ? `\n    <link rel="preconnect" href="https://fonts.googleapis.com" />\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n    <link href="${escapeHtml(fontsHref)}" rel="stylesheet" />`
    : '';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDescription}" />${fontsBlock}
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

const VITE_CONFIG_TS = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`;

const TS_CONFIG_JSON = JSON.stringify(
  {
    compilerOptions: {
      target: 'ES2022',
      useDefineForClassFields: true,
      lib: ['ES2022', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
      isolatedModules: true,
      noEmit: true,
      jsx: 'react-jsx',
      strict: true,
    },
    include: ['src'],
  },
  null,
  2
);

const GITIGNORE = `node_modules
dist
.DS_Store
*.log
`;

const INDEX_CSS = `@import "tailwindcss";

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-feature-settings: "kern" 1, "liga" 1;
}
`;

const MAIN_TSX = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`;

const TYPES_WEBSITE_TS = `export type WebsiteThemeStyle =
  | 'minimal'
  | 'editorial'
  | 'bold'
  | 'corporate'
  | 'playful'
  | 'luxury';

export type WebsiteBorderRadius = 'none' | 'small' | 'medium' | 'large';

export type SectionType =
  | 'navbar'
  | 'hero'
  | 'about'
  | 'features'
  | 'services'
  | 'gallery'
  | 'testimonials'
  | 'pricing'
  | 'faq'
  | 'contact'
  | 'cta'
  | 'footer';

export interface WebsiteButton {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary' | 'outline';
}

export interface WebsiteSectionItem {
  title: string;
  description: string;
  price?: string;
  meta?: string;
}

export interface WebsiteSectionContent {
  heading?: string;
  subheading?: string;
  description?: string;
  button?: WebsiteButton;
  secondaryButton?: WebsiteButton;
  imageUrl?: string;
  imageAlt?: string;
  items?: WebsiteSectionItem[];
}

export interface WebsiteSection {
  id: string;
  type: SectionType;
  layout: string;
  background?: string;
  alignment?: 'left' | 'center' | 'right';
  content: WebsiteSectionContent;
}

export interface WebsiteThemeConfig {
  style: WebsiteThemeStyle;
  fontHeading: string;
  fontBody: string;
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: WebsiteBorderRadius;
}

export interface WebsiteSiteMeta {
  name: string;
  type: string;
  description: string;
  tagline?: string;
}

export interface WebsiteSchema {
  schemaVersion: '1.0';
  site: WebsiteSiteMeta;
  theme: WebsiteThemeConfig;
  sections: WebsiteSection[];
}
`;

const UTILS_TS = `import type { WebsiteBorderRadius, WebsiteThemeStyle } from '../types/website';

export function isSafeWebsiteHref(raw?: string): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('//')) return false;
  return (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:')
  );
}

export function sanitizeWebsiteHref(raw?: string): string {
  return isSafeWebsiteHref(raw) ? (raw as string).trim() : '#';
}

function parseHexColor(hex?: string): { r: number; g: number; b: number } | null {
  if (!hex) return null;
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned[0] + cleaned[0], 16),
      g: parseInt(cleaned[1] + cleaned[1], 16),
      b: parseInt(cleaned[2] + cleaned[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned.slice(0, 2), 16),
      g: parseInt(cleaned.slice(2, 4), 16),
      b: parseInt(cleaned.slice(4, 6), 16),
    };
  }
  return null;
}

function relativeLuminance(rgb: { r: number; g: number; b: number }): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

export function getContrastTextColor(backgroundHex?: string): '#111111' | '#FFFFFF' {
  const rgb = parseHexColor(backgroundHex);
  if (!rgb) return '#111111';
  return relativeLuminance(rgb) > 0.42 ? '#111111' : '#FFFFFF';
}

export function getAdaptiveBorderColor(backgroundHex?: string): string {
  return getContrastTextColor(backgroundHex) === '#FFFFFF'
    ? 'rgba(255,255,255,0.18)'
    : 'rgba(17,17,17,0.14)';
}

export function getAdaptiveSurfaceColor(backgroundHex?: string): string {
  return getContrastTextColor(backgroundHex) === '#FFFFFF'
    ? 'rgba(255,255,255,0.06)'
    : 'rgba(17,17,17,0.04)';
}

export function getRadiusValue(radius: WebsiteBorderRadius): string {
  switch (radius) {
    case 'none':
      return '0px';
    case 'small':
      return '4px';
    case 'medium':
      return '10px';
    case 'large':
      return '20px';
  }
}

export function resolveFontFamily(fontName: string | undefined, fallback: string): string {
  const cleaned = fontName?.replace(/[^a-zA-Z0-9\\s-]/g, '').trim();
  if (!cleaned) return fallback;
  return \`"\${cleaned}", \${fallback}\`;
}

export function getStyleTreatment(style: WebsiteThemeStyle) {
  switch (style) {
    case 'editorial':
      return { headingWeight: '700', headingTracking: '-0.02em', cardBorderWidth: '1px', buttonWeight: '600', sectionPaddingY: '4.5rem' };
    case 'bold':
      return { headingWeight: '800', headingTracking: '-0.03em', cardBorderWidth: '2px', buttonWeight: '700', sectionPaddingY: '4rem' };
    case 'luxury':
      return { headingWeight: '500', headingTracking: '0.01em', cardBorderWidth: '1px', buttonWeight: '500', sectionPaddingY: '5rem' };
    case 'playful':
      return { headingWeight: '800', headingTracking: '-0.02em', cardBorderWidth: '2px', buttonWeight: '700', sectionPaddingY: '4rem' };
    case 'corporate':
      return { headingWeight: '700', headingTracking: '-0.015em', cardBorderWidth: '1px', buttonWeight: '600', sectionPaddingY: '4rem' };
    case 'minimal':
    default:
      return { headingWeight: '600', headingTracking: '-0.02em', cardBorderWidth: '1px', buttonWeight: '500', sectionPaddingY: '4.5rem' };
  }
}
`;

const WEBSITE_SECTIONS_TSX = `import type { CSSProperties } from 'react';
import { ArrowRight, Check, ChevronDown, Mail, Quote } from 'lucide-react';
import type { WebsiteButton, WebsiteSchema, WebsiteSection } from '../types/website';
import {
  getAdaptiveBorderColor,
  getAdaptiveSurfaceColor,
  getContrastTextColor,
  getRadiusValue,
  getStyleTreatment,
  isSafeWebsiteHref,
  resolveFontFamily,
  sanitizeWebsiteHref,
} from '../lib/utils';

interface RenderContext {
  schema: WebsiteSchema;
  radius: string;
  headingFont: string;
  bodyFont: string;
  treatment: ReturnType<typeof getStyleTreatment>;
  primaryInk: '#111111' | '#FFFFFF';
}

function ActionButton({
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
  const style: CSSProperties = {
    borderRadius: ctx.radius,
    fontWeight: ctx.treatment.buttonWeight,
    fontFamily: ctx.bodyFont,
  };

  if (variant === 'primary') {
    style.backgroundColor = ctx.schema.theme.primaryColor;
    style.color = ctx.primaryInk;
    style.border = \`\${ctx.treatment.cardBorderWidth} solid \${ctx.schema.theme.primaryColor}\`;
  } else if (variant === 'secondary') {
    style.backgroundColor = sectionText;
    style.color = ctx.schema.theme.backgroundColor;
    style.border = \`\${ctx.treatment.cardBorderWidth} solid \${sectionText}\`;
  } else {
    style.backgroundColor = 'transparent';
    style.color = sectionText;
    style.border = \`\${ctx.treatment.cardBorderWidth} solid \${sectionBorder}\`;
  }

  return (
    <a
      href={sanitizeWebsiteHref(button.href)}
      style={style}
      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm leading-none transition-opacity hover:opacity-85 whitespace-nowrap"
    >
      {button.label}
      {variant === 'primary' ? <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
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
  const align = section.alignment ?? 'left';
  const alignClass =
    align === 'center' ? 'text-center mx-auto' : align === 'right' ? 'text-right ml-auto' : 'text-left';

  return (
    <div className={\`max-w-2xl space-y-3 \${alignClass}\`}>
      {section.content.subheading ? (
        <p
          style={{ color: ctx.schema.theme.primaryColor, fontFamily: ctx.bodyFont }}
          className="text-xs font-semibold uppercase tracking-[0.14em]"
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
          className="text-2xl sm:text-3xl lg:text-4xl leading-[1.12]"
        >
          {section.content.heading}
        </h2>
      ) : null}
      {section.content.description ? (
        <p
          style={{ color: textColor, opacity: 0.78, fontFamily: ctx.bodyFont }}
          className="text-sm sm:text-base leading-relaxed"
        >
          {section.content.description}
        </p>
      ) : null}
    </div>
  );
}

function renderSection(section: WebsiteSection, ctx: RenderContext) {
  const bg = section.background || ctx.schema.theme.backgroundColor;
  const text = section.background ? getContrastTextColor(bg) : ctx.schema.theme.textColor;
  const border = getAdaptiveBorderColor(bg);
  const surface = getAdaptiveSurfaceColor(bg);
  const items = section.content.items ?? [];
  const align = section.alignment ?? 'left';

  switch (section.type) {
    case 'navbar':
      return (
        <header
          id={section.id}
          style={{ backgroundColor: bg, color: text, borderColor: border }}
          className="w-full border-b px-6 sm:px-10 py-4"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <a
              href="#"
              style={{ fontFamily: ctx.headingFont, fontWeight: ctx.treatment.headingWeight }}
              className="text-base sm:text-lg tracking-tight shrink-0"
            >
              {section.content.heading || ctx.schema.site.name}
            </a>
            {items.length > 0 ? (
              <nav aria-label="Site navigation" className="hidden md:flex items-center gap-6">
                {items.slice(0, 6).map((item, idx) => (
                  <a
                    key={\`\${section.id}-nav-\${idx}\`}
                    href={sanitizeWebsiteHref(item.meta || \`#\${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}\`)}
                    className="text-sm font-medium opacity-80 hover:opacity-100 transition-opacity whitespace-nowrap"
                  >
                    {item.title}
                  </a>
                ))}
              </nav>
            ) : null}
            {section.content.button ? (
              <ActionButton button={section.content.button} ctx={ctx} sectionText={text} sectionBorder={border} />
            ) : null}
          </div>
        </header>
      );

    case 'hero': {
      const hasImage = Boolean(section.content.imageUrl && isSafeWebsiteHref(section.content.imageUrl));
      const centered = align === 'center';
      return (
        <section
          id={section.id}
          style={{
            backgroundColor: bg,
            color: text,
            paddingTop: ctx.treatment.sectionPaddingY,
            paddingBottom: ctx.treatment.sectionPaddingY,
          }}
          className="w-full px-6 sm:px-10"
        >
          <div
            className={\`mx-auto max-w-6xl grid gap-10 items-center \${centered ? 'grid-cols-1 text-center' : 'grid-cols-1 lg:grid-cols-12'}\`}
          >
            <div className={\`space-y-5 \${centered ? 'max-w-3xl mx-auto' : hasImage || section.content.imageAlt ? 'lg:col-span-7' : 'lg:col-span-9'}\`}>
              {section.content.subheading ? (
                <p style={{ color: ctx.schema.theme.primaryColor }} className="text-xs font-semibold uppercase tracking-[0.16em]">
                  {section.content.subheading}
                </p>
              ) : null}
              <h1
                style={{
                  fontFamily: ctx.headingFont,
                  fontWeight: ctx.treatment.headingWeight,
                  letterSpacing: ctx.treatment.headingTracking,
                }}
                className="text-4xl sm:text-5xl lg:text-6xl leading-[1.06]"
              >
                {section.content.heading || ctx.schema.site.name}
              </h1>
              {section.content.description ? (
                <p style={{ opacity: 0.8 }} className={\`text-base sm:text-lg leading-relaxed max-w-xl \${centered ? 'mx-auto' : ''}\`}>
                  {section.content.description}
                </p>
              ) : null}
              {section.content.button || section.content.secondaryButton ? (
                <div className={\`flex flex-wrap gap-3 pt-2 \${centered ? 'justify-center' : ''}\`}>
                  {section.content.button ? (
                    <ActionButton button={section.content.button} ctx={ctx} sectionText={text} sectionBorder={border} />
                  ) : null}
                  {section.content.secondaryButton ? (
                    <ActionButton
                      button={{ ...section.content.secondaryButton, variant: section.content.secondaryButton.variant ?? 'outline' }}
                      ctx={ctx}
                      sectionText={text}
                      sectionBorder={border}
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
            {!centered && (hasImage || section.content.imageAlt) ? (
              <div className="lg:col-span-5">
                {hasImage ? (
                  <img
                    src={section.content.imageUrl}
                    alt={section.content.imageAlt || section.content.heading || ctx.schema.site.name}
                    style={{ borderRadius: ctx.radius, borderColor: border }}
                    className="w-full aspect-[4/3] object-cover border"
                  />
                ) : (
                  <div
                    style={{ backgroundColor: surface, borderColor: border, borderRadius: ctx.radius }}
                    className="flex aspect-[4/3] flex-col justify-between border p-6"
                  >
                    <div className="h-2.5 w-16" style={{ backgroundColor: ctx.schema.theme.primaryColor, borderRadius: ctx.radius }} />
                    <p className="text-sm leading-relaxed opacity-75">{section.content.imageAlt}</p>
                    <div className="grid grid-cols-3 gap-2">
                      {[0, 1, 2].map((bar) => (
                        <div key={bar} className="h-12" style={{ backgroundColor: border, borderRadius: ctx.radius, opacity: 0.45 + bar * 0.15 }} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    case 'about':
    case 'features':
    case 'services':
    case 'gallery':
      return (
        <section
          id={section.id}
          style={{
            backgroundColor: bg,
            color: text,
            borderColor: border,
            paddingTop: ctx.treatment.sectionPaddingY,
            paddingBottom: ctx.treatment.sectionPaddingY,
          }}
          className="w-full border-t px-6 sm:px-10"
        >
          <div className="mx-auto max-w-6xl space-y-10">
            <SectionHeading section={section} ctx={ctx} textColor={text} />
            {items.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((item, idx) => (
                  <article
                    key={\`\${section.id}-item-\${idx}\`}
                    style={{
                      backgroundColor: surface,
                      borderColor: border,
                      borderWidth: ctx.treatment.cardBorderWidth,
                      borderStyle: 'solid',
                      borderRadius: ctx.radius,
                    }}
                    className="p-6 flex flex-col gap-3"
                  >
                    {item.meta ? (
                      <span style={{ color: ctx.schema.theme.primaryColor }} className="text-xs font-semibold uppercase tracking-wider">
                        {item.meta}
                      </span>
                    ) : section.type === 'features' ? (
                      <span
                        style={{ backgroundColor: ctx.schema.theme.primaryColor, color: ctx.primaryInk, borderRadius: ctx.radius }}
                        className="inline-flex h-7 w-7 items-center justify-center"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </span>
                    ) : null}
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 style={{ fontFamily: ctx.headingFont, fontWeight: ctx.treatment.headingWeight }} className="text-lg leading-snug">
                        {item.title}
                      </h3>
                      {item.price ? <span className="shrink-0 text-sm font-semibold tabular-nums">{item.price}</span> : null}
                    </div>
                    <p className="text-sm leading-relaxed opacity-80">{item.description}</p>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      );

    case 'testimonials':
      return (
        <section
          id={section.id}
          style={{
            backgroundColor: bg,
            color: text,
            borderColor: border,
            paddingTop: ctx.treatment.sectionPaddingY,
            paddingBottom: ctx.treatment.sectionPaddingY,
          }}
          className="w-full border-t px-6 sm:px-10"
        >
          <div className="mx-auto max-w-6xl space-y-10">
            <SectionHeading section={section} ctx={ctx} textColor={text} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((item, idx) => (
                <blockquote
                  key={\`\${section.id}-quote-\${idx}\`}
                  style={{
                    backgroundColor: surface,
                    borderColor: border,
                    borderWidth: ctx.treatment.cardBorderWidth,
                    borderStyle: 'solid',
                    borderRadius: ctx.radius,
                  }}
                  className="p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <Quote className="h-5 w-5 opacity-60" style={{ color: ctx.schema.theme.primaryColor }} aria-hidden="true" />
                    <p className="text-sm leading-relaxed opacity-90">{item.description}</p>
                  </div>
                  <footer className="border-t pt-3" style={{ borderColor: border }}>
                    <p className="text-sm font-semibold">{item.title}</p>
                    {item.meta ? <p className="text-xs opacity-70">{item.meta}</p> : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      );

    case 'pricing':
      return (
        <section
          id={section.id}
          style={{
            backgroundColor: bg,
            color: text,
            borderColor: border,
            paddingTop: ctx.treatment.sectionPaddingY,
            paddingBottom: ctx.treatment.sectionPaddingY,
          }}
          className="w-full border-t px-6 sm:px-10"
        >
          <div className="mx-auto max-w-6xl space-y-10">
            <SectionHeading section={section} ctx={ctx} textColor={text} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {items.map((item, idx) => {
                const featured = idx === 1 && items.length >= 3;
                return (
                  <article
                    key={\`\${section.id}-plan-\${idx}\`}
                    style={{
                      backgroundColor: featured ? ctx.schema.theme.primaryColor : surface,
                      color: featured ? ctx.primaryInk : text,
                      borderColor: featured ? ctx.schema.theme.primaryColor : border,
                      borderWidth: ctx.treatment.cardBorderWidth,
                      borderStyle: 'solid',
                      borderRadius: ctx.radius,
                    }}
                    className="p-6 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 style={{ fontFamily: ctx.headingFont, fontWeight: ctx.treatment.headingWeight }} className="text-lg">
                          {item.title}
                        </h3>
                        {item.meta ? <span className="text-xs font-semibold uppercase tracking-wide opacity-80">{item.meta}</span> : null}
                      </div>
                      {item.price ? (
                        <p style={{ fontFamily: ctx.headingFont }} className="text-3xl font-bold tabular-nums">
                          {item.price}
                        </p>
                      ) : null}
                      <p className="text-sm leading-relaxed opacity-85">{item.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      );

    case 'faq':
      return (
        <section
          id={section.id}
          style={{
            backgroundColor: bg,
            color: text,
            borderColor: border,
            paddingTop: ctx.treatment.sectionPaddingY,
            paddingBottom: ctx.treatment.sectionPaddingY,
          }}
          className="w-full border-t px-6 sm:px-10"
        >
          <div className="mx-auto max-w-4xl space-y-8">
            <SectionHeading section={section} ctx={ctx} textColor={text} />
            <div style={{ borderColor: border }} className="divide-y border-y">
              {items.map((item, idx) => (
                <details key={\`\${section.id}-faq-\${idx}\`} className="group py-4" open={idx === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold">
                    <span>{item.title}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-70 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed opacity-80">{item.description}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      );

    case 'contact':
      return (
        <section
          id={section.id}
          style={{
            backgroundColor: bg,
            color: text,
            borderColor: border,
            paddingTop: ctx.treatment.sectionPaddingY,
            paddingBottom: ctx.treatment.sectionPaddingY,
          }}
          className="w-full border-t px-6 sm:px-10"
        >
          <div className="mx-auto max-w-6xl grid gap-10 grid-cols-1 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <SectionHeading section={{ ...section, alignment: 'left' }} ctx={ctx} textColor={text} />
              {items.length > 0 ? (
                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div key={\`\${section.id}-contact-\${idx}\`} className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0" style={{ color: ctx.schema.theme.primaryColor }} aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{item.title}</p>
                        <p className="text-sm">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            <form
              onSubmit={(e) => e.preventDefault()}
              style={{
                backgroundColor: surface,
                borderColor: border,
                borderWidth: ctx.treatment.cardBorderWidth,
                borderStyle: 'solid',
                borderRadius: ctx.radius,
              }}
              className="p-6 space-y-4 lg:col-span-7"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Your name"
                  style={{ borderColor: border, borderRadius: ctx.radius, backgroundColor: bg }}
                  className="w-full border px-3 py-2 text-sm outline-none"
                />
                <input
                  type="email"
                  placeholder="Email address"
                  style={{ borderColor: border, borderRadius: ctx.radius, backgroundColor: bg }}
                  className="w-full border px-3 py-2 text-sm outline-none"
                />
              </div>
              <textarea
                rows={4}
                placeholder="Tell us about your project or inquiry..."
                style={{ borderColor: border, borderRadius: ctx.radius, backgroundColor: bg }}
                className="w-full border px-3 py-2 text-sm outline-none"
              />
              <button
                type="submit"
                style={{
                  backgroundColor: ctx.schema.theme.primaryColor,
                  color: ctx.primaryInk,
                  borderRadius: ctx.radius,
                  fontWeight: ctx.treatment.buttonWeight,
                }}
                className="inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-sm transition-opacity hover:opacity-85"
              >
                {section.content.button?.label || 'Send Message'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      );

    case 'cta': {
      const ctaBg = section.background || ctx.schema.theme.primaryColor;
      const ctaText = getContrastTextColor(ctaBg);
      return (
        <section
          id={section.id}
          style={{ backgroundColor: ctaBg, color: ctaText }}
          className="w-full px-6 sm:px-10 py-16 text-center"
        >
          <div className="mx-auto max-w-3xl space-y-5">
            {section.content.heading ? (
              <h2
                style={{
                  fontFamily: ctx.headingFont,
                  fontWeight: ctx.treatment.headingWeight,
                  letterSpacing: ctx.treatment.headingTracking,
                }}
                className="text-3xl sm:text-4xl leading-tight"
              >
                {section.content.heading}
              </h2>
            ) : null}
            {section.content.description ? (
              <p className="mx-auto max-w-xl text-base leading-relaxed opacity-85">{section.content.description}</p>
            ) : null}
            {section.content.button ? (
              <div className="pt-2">
                <a
                  href={sanitizeWebsiteHref(section.content.button.href)}
                  style={{
                    backgroundColor: ctaText,
                    color: ctaBg,
                    borderRadius: ctx.radius,
                    fontWeight: ctx.treatment.buttonWeight,
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm transition-opacity hover:opacity-90"
                >
                  {section.content.button.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    case 'footer':
    default:
      return (
        <footer
          id={section.id}
          style={{ backgroundColor: bg, color: text, borderColor: border }}
          className="w-full border-t px-6 sm:px-10 py-12"
        >
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
              <div className="max-w-sm space-y-2">
                <p style={{ fontFamily: ctx.headingFont, fontWeight: ctx.treatment.headingWeight }} className="text-base">
                  {section.content.heading || ctx.schema.site.name}
                </p>
                {section.content.description || ctx.schema.site.tagline ? (
                  <p className="text-sm opacity-75">{section.content.description || ctx.schema.site.tagline}</p>
                ) : null}
              </div>
              {items.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                  {items.map((item, idx) => (
                    <div key={\`\${section.id}-foot-\${idx}\`} className="space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{item.title}</p>
                      <p className="text-xs opacity-65 leading-relaxed">{item.description}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="border-t pt-6 text-xs opacity-60 flex flex-wrap justify-between gap-2" style={{ borderColor: border }}>
              <span>© {new Date().getFullYear()} {ctx.schema.site.name}</span>
              <span>{ctx.schema.site.type}</span>
            </div>
          </div>
        </footer>
      );
  }
}

export function WebsitePage({ schema }: { schema: WebsiteSchema }) {
  const ctx: RenderContext = {
    schema,
    radius: getRadiusValue(schema.theme.borderRadius),
    headingFont: resolveFontFamily(schema.theme.fontHeading, 'system-ui, sans-serif'),
    bodyFont: resolveFontFamily(schema.theme.fontBody, 'system-ui, sans-serif'),
    treatment: getStyleTreatment(schema.theme.style),
    primaryInk: getContrastTextColor(schema.theme.primaryColor),
  };

  return (
    <div
      style={{
        backgroundColor: schema.theme.backgroundColor,
        color: schema.theme.textColor,
        fontFamily: ctx.bodyFont,
      }}
      className="min-h-screen w-full overflow-x-clip"
    >
      {schema.sections.map((section) => (
        <div key={section.id}>{renderSection(section, ctx)}</div>
      ))}
    </div>
  );
}
`;

const APP_TSX = `import siteSchema from './data/site-schema.json';
import { WebsitePage } from './components/WebsiteSections';
import type { WebsiteSchema } from './types/website';

export default function App() {
  return <WebsitePage schema={siteSchema as WebsiteSchema} />;
}
`;

function buildReadme(schema: WebsiteSchema): string {
  return `# ${schema.site.name}

${schema.site.description}

## Local Development

\`\`\`bash
npm install
npm run dev
\`\`\`

## Production Build

\`\`\`bash
npm run build
npm run preview
\`\`\`

## Editing Content & Theme

All site content, section ordering, and theme settings live in \`src/data/site-schema.json\`.
Update the JSON directly or customize section layouts in \`src/components/WebsiteSections.tsx\`.

Generated with Blocksy.
`;
}

/**
 * Generates a map of safe, static relative file paths to file contents
 * representing a standalone runnable React + Vite + Tailwind CSS v4 project.
 */
export function generateExportFiles(schema: WebsiteSchema): Record<string, string> {
  const slug = buildExportSlug(schema.site.name);
  return {
    'package.json': buildPackageJson(slug),
    'index.html': buildIndexHtml(schema),
    'vite.config.ts': VITE_CONFIG_TS,
    'tsconfig.json': TS_CONFIG_JSON,
    '.gitignore': GITIGNORE,
    'README.md': buildReadme(schema),
    'src/index.css': INDEX_CSS,
    'src/vite-env.d.ts': '/// <reference types="vite/client" />\n',
    'src/main.tsx': MAIN_TSX,
    'src/App.tsx': APP_TSX,
    'src/types/website.ts': TYPES_WEBSITE_TS,
    'src/lib/utils.ts': UTILS_TS,
    'src/components/WebsiteSections.tsx': WEBSITE_SECTIONS_TSX,
    'src/data/site-schema.json': JSON.stringify(schema, null, 2),
  };
}
