import type { WebsiteThemeStyle } from '@/src/types/website';

/**
 * Pure JSON Schema and prompt builders for Blocksy's structured website generator.
 * Zero server SDK imports so these utilities can be unit-tested cleanly with node:test.
 */

export interface WebsiteStylePreset {
  id: WebsiteThemeStyle;
  label: string;
  description: string;
}

export const WEBSITE_STYLE_PRESETS: readonly WebsiteStylePreset[] = [
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Generous whitespace, crisp grid lines, restrained palette.',
  },
  {
    id: 'editorial',
    label: 'Editorial',
    description: 'Magazine hierarchy, strong serif/sans pairing, calm tones.',
  },
  {
    id: 'bold',
    label: 'Bold',
    description: 'High-contrast color blocks, punchy headlines, sharp edges.',
  },
  {
    id: 'corporate',
    label: 'Corporate',
    description: 'Structured trust signals, clean cards, balanced spacing.',
  },
  {
    id: 'playful',
    label: 'Playful',
    description: 'Friendly rounded shapes, energetic accents, warm copy.',
  },
  {
    id: 'luxury',
    label: 'Luxury',
    description: 'Refined dark or ivory canvas, spacious rhythm, understated tone.',
  },
] as const;

export const STARTER_GENERATION_PROMPTS: readonly { label: string; style: WebsiteThemeStyle; prompt: string }[] = [
  {
    label: 'Coffee Roastery',
    style: 'editorial',
    prompt:
      'Create a warm editorial website for Northwind Roasters, a small-batch specialty coffee roastery in Seattle. Include navigation, hero with subscription CTA, origin story, featured single-origin beans, tasting room hours, customer reviews, FAQ, and footer.',
  },
  {
    label: 'Architecture Studio',
    style: 'minimal',
    prompt:
      'Build a minimalist portfolio site for Kova Architects specializing in sustainable timber homes and civic spaces. Include navbar, bold hero, studio philosophy, selected projects gallery, services, client testimonials, contact section, and footer.',
  },
  {
    label: 'SaaS Product',
    style: 'bold',
    prompt:
      'Design a bold marketing landing page for Ledgerly, a financial planning tool for independent creative studios. Include navbar, hero, core features, 3-tier pricing table, testimonials, FAQ, final CTA banner, and footer.',
  },
  {
    label: 'Boutique Yoga',
    style: 'playful',
    prompt:
      'Create a calm yet vibrant website for Solis Movement, a neighborhood yoga and pilates studio. Include navbar, welcoming hero, class schedule offerings, membership pricing, studio story, instructor quotes, contact info, and footer.',
  },
];

/**
 * JSON Schema passed to Gemini Interactions API (`response_format.schema`).
 * Uses standard lowercase JSON Schema types per @google/genai guidance.
 */
export const WEBSITE_RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    schemaVersion: { type: 'string' },
    site: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        type: { type: 'string' },
        description: { type: 'string' },
        tagline: { type: 'string' },
      },
      required: ['name', 'type', 'description'],
    },
    theme: {
      type: 'object',
      properties: {
        style: { type: 'string' },
        fontHeading: { type: 'string' },
        fontBody: { type: 'string' },
        primaryColor: { type: 'string' },
        backgroundColor: { type: 'string' },
        textColor: { type: 'string' },
        borderRadius: { type: 'string' },
      },
      required: [
        'style',
        'fontHeading',
        'fontBody',
        'primaryColor',
        'backgroundColor',
        'textColor',
        'borderRadius',
      ],
    },
    sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string' },
          layout: { type: 'string' },
          background: { type: 'string' },
          alignment: { type: 'string' },
          content: {
            type: 'object',
            properties: {
              heading: { type: 'string' },
              subheading: { type: 'string' },
              description: { type: 'string' },
              button: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  href: { type: 'string' },
                  variant: { type: 'string' },
                },
                required: ['label', 'href'],
              },
              secondaryButton: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  href: { type: 'string' },
                  variant: { type: 'string' },
                },
                required: ['label', 'href'],
              },
              imageAlt: { type: 'string' },
              items: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    description: { type: 'string' },
                    price: { type: 'string' },
                    meta: { type: 'string' },
                  },
                  required: ['title', 'description'],
                },
              },
            },
          },
        },
        required: ['id', 'type', 'layout', 'content'],
      },
    },
  },
  required: ['schemaVersion', 'site', 'theme', 'sections'],
} as const;

export function getStylePreset(style?: string): WebsiteStylePreset | undefined {
  if (!style) return undefined;
  return WEBSITE_STYLE_PRESETS.find((preset) => preset.id === style);
}

export function buildWebsiteGenerationSystemPrompt(): string {
  return [
    'You are Blocksy, an expert web designer and copywriter.',
    'Generate a complete, cohesive, production-quality website specification as STRICT JSON matching the provided schema.',
    'Rules:',
    '1. Return ONLY valid JSON matching the exact schema keys. Do not include extra undeclared properties.',
    '2. Set "schemaVersion" to "1.0".',
    '3. Allowed theme.style values: "minimal", "editorial", "bold", "corporate", "playful", "luxury".',
    '4. Allowed theme.borderRadius values: "none", "small", "medium", "large".',
    '5. Allowed section.type values: "navbar", "hero", "about", "features", "services", "gallery", "testimonials", "pricing", "faq", "contact", "cta", "footer".',
    '6. Allowed section.alignment values: "left", "center", "right". Allowed button.variant values: "primary", "secondary", "outline".',
    '7. Design a distinct, realistic visual palette tailored to the user\'s brand (high contrast between textColor and backgroundColor). Use 6-digit hex colors (#RRGGBB).',
    '8. Never default to generic purple/indigo SaaS gradients unless explicitly requested.',
    '9. Always start with a "navbar" section (put 3–5 concise nav links in items with title and meta as anchor like "#about", "#pricing", "#contact") and end with a "footer" section (put footer links or copyright notes in items).',
    '10. Include 6 to 9 purposeful, varied sections with unique lowercase hyphenated "id" values (e.g., "main-nav", "hero-intro", "pricing-plans").',
    '11. Keep all href values strictly as internal anchors (#section-id), relative paths (/page), https:// URLs, or mailto: links. Never use javascript: or data: URLs.',
    '12. Write realistic, domain-specific copy — no lorem ipsum or placeholder brackets. Omit imageUrl and provide descriptive imageAlt text when imagery fits.',
  ].join('\n');
}

export function buildWebsiteGenerationUserPrompt(prompt: string, preferredStyle?: string): string {
  const preset = getStylePreset(preferredStyle);
  const styleLine = preset
    ? `\nPreferred visual style: ${preset.label} (${preset.id}) — ${preset.description}`
    : '';
  return `Build a complete website for the following brief:${styleLine}\n\nBrief:\n${prompt.trim()}`;
}

export function buildWebsiteRepairPrompt(
  originalPrompt: string,
  previousOutput: string,
  validationErrors: string[]
): string {
  const trimmedOutput = previousOutput.slice(0, 6000);
  const errorList = validationErrors.slice(0, 12).map((err) => `- ${err}`).join('\n');
  return [
    'Your previous JSON output did not pass strict schema validation.',
    'Return a corrected, complete JSON object that fixes every error below while preserving the original website brief.',
    '',
    'Validation errors:',
    errorList,
    '',
    `Original brief: ${originalPrompt.trim()}`,
    '',
    'Previous output:',
    trimmedOutput,
  ].join('\n');
}

export function buildWebsiteEditSystemPrompt(): string {
  return [
    'You are Blocksy, an expert web designer performing a targeted edit on an existing website JSON specification.',
    'Preserve every section, theme setting, and piece of copy that the instruction does not ask to change.',
    'Return ONLY valid JSON matching the exact schema with "schemaVersion": "1.0" and zero undeclared keys.',
    'Keep section IDs stable, keep href values safe (#anchor, /, https://, mailto:), and omit fabricated imageUrl values.',
  ].join('\n');
}

/**
 * Strips accidental markdown code fences around a JSON object response.
 */
export function extractJsonPayload(rawText: string): string {
  const trimmed = rawText.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

/**
 * Summarizes a validated website schema into a concise human-readable line.
 */
export function summarizeWebsiteResult(siteName: string, sectionCount: number, style: string): string {
  return `Generated ${siteName} (${style}) with ${sectionCount} sections.`;
}
