import { z } from 'zod';
import { promptInputSchema, websiteSchema, websiteThemeStyleSchema } from './website';

export const generateWebsiteRequestSchema = z.object({
  prompt: promptInputSchema,
  preferredStyle: websiteThemeStyleSchema.optional(),
});

export type GenerateWebsiteRequestInput = z.infer<typeof generateWebsiteRequestSchema>;

export const editWebsiteRequestSchema = z.object({
  instruction: z
    .string()
    .trim()
    .min(4, 'Describe the edit you want to apply.')
    .max(1500, 'Edit instruction must be 1,500 characters or fewer.'),
  currentSchema: websiteSchema,
  targetSectionId: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{1,64}$/, 'Invalid target section identifier.')
    .optional(),
});

export type EditWebsiteRequestInput = z.infer<typeof editWebsiteRequestSchema>;

