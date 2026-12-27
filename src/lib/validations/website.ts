import { z } from 'zod';

/**
 * Zod validation schemas for SiteForge structured website generation.
 * Every AI-generated response MUST pass safeParse before rendering.
 */

const safeHrefSchema = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .refine(
    (value) =>
      value.startsWith('#') ||
      value.startsWith('/') ||
      value.startsWith('https://') ||
      value.startsWith('http://') ||
      value.startsWith('mailto:'),
    { message: 'Links must use relative paths, anchors, http(s), or mailto.' }
  );

const hexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Expected a valid hex color (e.g. #2451F5).');

export const sectionTypeSchema = z.enum([
  'navbar',
  'hero',
  'about',
  'features',
  'services',
  'gallery',
  'testimonials',
  'pricing',
  'faq',
  'contact',
  'cta',
  'footer',
]);

export const websiteThemeStyleSchema = z.enum([
  'minimal',
  'editorial',
  'bold',
  'corporate',
  'playful',
  'luxury',
]);

export const websiteBorderRadiusSchema = z.enum(['none', 'small', 'medium', 'large']);

export const websiteButtonSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: safeHrefSchema,
  variant: z.enum(['primary', 'secondary', 'outline']).optional(),
});

export const websiteSectionItemSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(500),
  price: z.string().trim().max(40).optional(),
  meta: z.string().trim().max(80).optional(),
  imageUrl: safeHrefSchema.optional(),
});

export const websiteSectionContentSchema = z
  .object({
    heading: z.string().trim().min(1).max(160).optional(),
    subheading: z.string().trim().max(220).optional(),
    description: z.string().trim().max(1200).optional(),
    button: websiteButtonSchema.optional(),
    secondaryButton: websiteButtonSchema.optional(),
    imageUrl: safeHrefSchema.optional(),
    imageAlt: z.string().trim().max(200).optional(),
    items: z.array(websiteSectionItemSchema).max(24).optional(),
  })
  .strict();

export const websiteSectionSchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(2)
      .max(64)
      .regex(/^[a-z0-9-]+$/, 'Section id must be lowercase alphanumeric with hyphens.'),
    type: sectionTypeSchema,
    layout: z.string().trim().min(1).max(40),
    background: hexColorSchema.optional(),
    alignment: z.enum(['left', 'center', 'right']).optional(),
    content: websiteSectionContentSchema,
  })
  .strict();

export const websiteSchema = z
  .object({
    schemaVersion: z.literal('1.0'),
    site: z
      .object({
        name: z.string().trim().min(1).max(80),
        type: z.string().trim().min(1).max(60),
        description: z.string().trim().min(1).max(300),
        tagline: z.string().trim().max(140).optional(),
      })
      .strict(),
    theme: z
      .object({
        style: websiteThemeStyleSchema,
        fontHeading: z.string().trim().min(1).max(60),
        fontBody: z.string().trim().min(1).max(60),
        primaryColor: hexColorSchema,
        backgroundColor: hexColorSchema,
        textColor: hexColorSchema,
        borderRadius: websiteBorderRadiusSchema,
      })
      .strict(),
    sections: z
      .array(websiteSectionSchema)
      .min(1, 'Website must include at least one section.')
      .max(20, 'Website cannot exceed 20 sections.'),
  })
  .strict();

export const emailInputSchema = z
  .string()
  .trim()
  .min(1, 'Email address is required.')
  .email('Enter a valid email address.');

export const promptInputSchema = z
  .string()
  .trim()
  .min(10, 'Describe your website in at least 10 characters.')
  .max(2000, 'Prompt must stay under 2,000 characters.');

export type ValidatedWebsiteSchema = z.infer<typeof websiteSchema>;

export function validateWebsitePayload(raw: string):
  | { ok: true; data: ValidatedWebsiteSchema }
  | { ok: false; errors: string[] } {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Malformed JSON payload.';
    return { ok: false, errors: [`JSON parse error: ${message}`] };
  }

  const result = websiteSchema.safeParse(parsedJson);
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) => {
        const path = issue.path.length > 0 ? issue.path.join('.') : 'root';
        return `${path}: ${issue.message}`;
      }),
    };
  }

  return { ok: true, data: result.data };
}
